'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Move,
  Check,
  X,
  UploadCloud,
  Loader2,
  Sparkles,
  RefreshCw,
  Crop as CropIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AvatarCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string | null;
  onSave: (croppedBlob: Blob, dataUrl: string) => Promise<void>;
}

export function AvatarCropModal({
  isOpen,
  onClose,
  imageSrc,
  onSave,
}: AvatarCropModalProps) {
  // Crop state
  const [zoom, setZoom] = React.useState<number>(1);
  const [rotation, setRotation] = React.useState<number>(0);
  const [offset, setOffset] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);
  const dragStartRef = React.useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const startOffsetRef = React.useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Viewport & Image references
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const imageRef = React.useRef<HTMLImageElement | null>(null);

  // Modal lifecycle states: 'crop' | 'uploading' | 'success' | 'error'
  const [status, setStatus] = React.useState<'crop' | 'uploading' | 'success' | 'error'>('crop');
  const [errorMessage, setErrorMessage] = React.useState<string>('');
  const [livePreviewUrl, setLivePreviewUrl] = React.useState<string>('');

  // Reset parameters when opened with a new image
  React.useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
      setStatus('crop');
      setErrorMessage('');
    }
  }, [isOpen, imageSrc]);

  // Handle Drag / Pan
  const handlePointerDown = (e: React.PointerEvent) => {
    if (status !== 'crop') return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    startOffsetRef.current = { ...offset };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || status !== 'crop') return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset({
      x: startOffsetRef.current.x + dx,
      y: startOffsetRef.current.y + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  // Keyboard shortcut (Escape to close)
  React.useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && status === 'crop') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, status]);

  // Generate cropped Blob & DataUrl from canvas
  const generateCroppedBlob = async (): Promise<{ blob: Blob; dataUrl: string }> => {
    return new Promise((resolve, reject) => {
      if (!imageRef.current) {
        return reject(new Error('Image is not loaded'));
      }

      const img = imageRef.current;
      const canvas = document.createElement('canvas');
      const size = 1024; // Ultra-HD 1024px avatar canvas for retina clarity
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        return reject(new Error('Canvas context unavailable'));
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Dimensions of the circular crop viewport (fixed 220px in DOM)
      const viewportSize = 220;

      // Draw background circle or transparency
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.clip();

      // Clear
      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(0, 0, size, size);

      // Translate to center of canvas
      ctx.translate(size / 2, size / 2);

      // Scale factor from DOM viewport to 512px canvas
      const scaleToCanvas = size / viewportSize;

      // Apply User Offset (scaled up)
      ctx.translate(offset.x * scaleToCanvas, offset.y * scaleToCanvas);

      // Apply Rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply Zoom
      ctx.scale(zoom, zoom);

      // Draw original image centered
      const imgWidth = img.naturalWidth || img.width;
      const imgHeight = img.naturalHeight || img.height;

      // Fit image into initial viewport bounds
      const fitRatio = Math.max(viewportSize / imgWidth, viewportSize / imgHeight);
      const drawWidth = imgWidth * fitRatio * scaleToCanvas;
      const drawHeight = imgHeight * fitRatio * scaleToCanvas;

      ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

      ctx.restore();

      const dataUrl = canvas.toDataURL('image/jpeg', 0.98);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve({ blob, dataUrl });
          } else {
            reject(new Error('Canvas export failed'));
          }
        },
        'image/jpeg',
        0.98
      );
    });
  };

  // Perform save & upload
  const handleSave = async () => {
    try {
      setStatus('uploading');
      setErrorMessage('');

      // Generate cropped image
      const { blob, dataUrl } = await generateCroppedBlob();

      // Trigger upload via avatarService in parent
      await onSave(blob, dataUrl);

      // Transition to Success state with animated tick
      setStatus('success');

      // Auto close after 1.25s so user admires the done animation
      setTimeout(() => {
        onClose();
      }, 1250);
    } catch (err: any) {
      console.error('[AvatarCropModal] Save error:', err);
      setStatus('error');
      setErrorMessage(err.message || 'Failed to upload cropped photo. Please try again.');
    }
  };

  if (!isOpen || !imageSrc) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-ink/85 backdrop-blur-md"
        onClick={() => {
          if (status === 'crop') onClose();
        }}
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-7 shadow-2xl ring-1 ring-white/10"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-line mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-signal/10 border border-signal/30 flex items-center justify-center text-signal">
              <CropIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-lg text-text tracking-tight">
                Adjust & Crop Profile Photo
              </h2>
              <p className="text-xs text-muted">
                Drag to reposition, adjust zoom slider, and save to Supabase Storage.
              </p>
            </div>
          </div>

          {status === 'crop' && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-muted hover:text-text hover:bg-surface-2 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Dynamic Body States */}
        {status === 'crop' && (
          <div className="flex flex-col items-center">
            {/* Viewport Box */}
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative w-[280px] h-[280px] sm:w-[300px] sm:h-[300px] rounded-2xl bg-ink/90 overflow-hidden border border-line cursor-grab active:cursor-grabbing select-none flex items-center justify-center shadow-inner"
            >
              {/* Image Underlay */}
              <div
                className="absolute flex items-center justify-center pointer-events-none"
                style={{
                  transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                  transformOrigin: 'center center',
                  transition: isDragging ? 'none' : 'transform 0.15s ease-out',
                }}
              >
                <img
                  ref={imageRef}
                  src={imageSrc}
                  alt="Avatar Crop Target"
                  className="max-w-none pointer-events-none select-none object-contain"
                  style={{ width: 260, height: 260 }}
                  draggable={false}
                />
              </div>

              {/* Shading Mask with Clear Circle */}
              <div className="absolute inset-0 pointer-events-none">
                <svg className="w-full h-full">
                  <defs>
                    <mask id="avatar-hole">
                      <rect width="100%" height="100%" fill="white" />
                      <circle cx="50%" cy="50%" r="110" fill="black" />
                    </mask>
                  </defs>
                  {/* Dark backdrop outside circular crop */}
                  <rect
                    width="100%"
                    height="100%"
                    fill="rgba(0, 0, 0, 0.72)"
                    mask="url(#avatar-hole)"
                  />
                  {/* Electric Signal Circular Guideline */}
                  <circle
                    cx="50%"
                    cy="50%"
                    r="110"
                    fill="none"
                    stroke="#D2FF00"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    className="opacity-80"
                  />
                </svg>
              </div>

              {/* Pan Hint Overlay */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 bg-ink/80 border border-line px-2.5 py-1 rounded-full text-[10px] font-mono text-muted flex items-center gap-1.5 pointer-events-none backdrop-blur-sm">
                <Move className="w-3 h-3 text-signal" />
                <span>Drag to pan position</span>
              </div>
            </div>

            {/* Controls Bar */}
            <div className="w-full mt-5 space-y-3">
              {/* Zoom Slider */}
              <div className="flex items-center gap-3 bg-surface-2 p-2.5 rounded-2xl border border-line">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.1).toFixed(2))))}
                  className="p-1 rounded-lg text-muted hover:text-signal hover:bg-surface transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="flex-1 accent-signal cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                  className="p-1 rounded-lg text-muted hover:text-signal hover:bg-surface transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs text-signal min-w-[36px] text-right font-medium">
                  {Math.round(zoom * 100)}%
                </span>
              </div>

              {/* Additional Adjustment Actions */}
              <div className="flex items-center justify-between text-xs font-mono text-muted">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-2 border border-line hover:text-text hover:border-signal/50 transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-signal" />
                  <span>Rotate 90°</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setRotation(0);
                    setOffset({ x: 0, y: 0 });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-2 border border-line hover:text-text hover:border-signal/50 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset View</span>
                </button>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="w-full flex items-center justify-end gap-3 mt-6 pt-4 border-t border-line">
              <Button
                variant="ghost"
                onClick={onClose}
                className="text-muted hover:text-text border border-line hover:border-text/20"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="bg-signal text-signal-ink hover:bg-signal/90 font-semibold px-5 shadow-lg shadow-signal/20 cursor-pointer"
              >
                Save & Upload
              </Button>
            </div>
          </div>
        )}

        {/* Uploading Loading State */}
        {status === 'uploading' && (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="relative mb-5">
              {/* Outer pulsing radar ring */}
              <div className="w-20 h-20 rounded-full border-2 border-signal/30 animate-ping absolute inset-0" />
              <div className="w-20 h-20 rounded-full bg-signal/10 border-2 border-signal flex items-center justify-center relative shadow-lg shadow-signal/20">
                <Loader2 className="w-9 h-9 text-signal animate-spin" />
              </div>
            </div>

            <h3 className="font-heading font-semibold text-lg text-text">
              Uploading to Supabase Storage...
            </h3>
            <p className="text-xs text-muted max-w-xs mt-1.5">
              Optimizing crop, writing to storage bucket <code className="text-signal font-mono">avatars</code>, and updating user profile.
            </p>

            <div className="mt-5 flex items-center gap-2 text-[11px] font-mono text-muted bg-surface-2 px-3 py-1.5 rounded-full border border-line">
              <Sparkles className="w-3.5 h-3.5 text-signal animate-pulse" />
              <span>Syncing with Supabase & Session...</span>
            </div>
          </div>
        )}

        {/* Done / Success Animation Tick State */}
        {status === 'success' && (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                stiffness: 260,
                damping: 20,
              }}
              className="relative mb-5"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center shadow-xl shadow-emerald-500/30">
                <motion.div
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ delay: 0.15, duration: 0.3 }}
                >
                  <Check className="w-10 h-10 text-emerald-400 stroke-[3]" />
                </motion.div>
              </div>
            </motion.div>

            <motion.h3
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-heading font-bold text-xl text-text"
            >
              Done! Profile Photo Updated
            </motion.h3>

            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xs text-muted max-w-xs mt-1.5"
            >
              Saved into Supabase Storage bucket and synced across SprintFlow AI.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-3 py-1 rounded-full"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Storage Synced • Closing...</span>
            </motion.div>
          </div>
        )}

        {/* Error State */}
        {status === 'error' && (
          <div className="py-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mb-4">
              <X className="w-8 h-8" />
            </div>
            <h3 className="font-heading font-semibold text-base text-text">
              Upload Notice
            </h3>
            <p className="text-xs text-red-400/90 max-w-sm mt-1 mb-5">
              {errorMessage}
            </p>

            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={() => setStatus('crop')}
                className="text-xs text-muted hover:text-text border border-line"
              >
                Back to Crop
              </Button>
              <Button
                onClick={handleSave}
                className="text-xs bg-signal text-signal-ink hover:bg-signal/90 font-semibold"
              >
                Retry Save
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

