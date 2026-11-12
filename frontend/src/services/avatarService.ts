import { supabase } from '@/lib/supabase';

export const avatarService = {
  /**
   * Uploads an avatar image (File or Blob) to Supabase Storage bucket 'avatars'
   * and updates the user's profile and local session.
   * Gracefully falls back to data URL if bucket is not created or permissions block creation.
   */
  async uploadAvatar(fileOrBlob: File | Blob, userId?: string, email?: string, name?: string): Promise<string> {
    try {
      // 1. Convert Blob to File if necessary
      const fileExt = fileOrBlob.type?.includes('png')
        ? 'png'
        : fileOrBlob.type?.includes('webp')
        ? 'webp'
        : 'jpg';

      const fileName = `${(userId || email?.replace(/[^a-zA-Z0-9]/g, '_') || 'user').slice(0, 36)}-${Date.now()}.${fileExt}`;
      // Upload directly into bucket root directory so it is instantly visible in Supabase dashboard
      const filePath = fileName;

      const mimeType = fileOrBlob.type || 'image/jpeg';
      const uploadPayload =
        fileOrBlob instanceof File
          ? fileOrBlob
          : new File([fileOrBlob], fileName, { type: mimeType });

      let publicUrl = '';

      // 2. Try uploading to Supabase Storage bucket 'avatars'
      try {
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, uploadPayload, {
            cacheControl: '3600',
            upsert: true,
            contentType: mimeType,
          });

        if (!uploadError) {
          const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
          if (urlData?.publicUrl) {
            publicUrl = urlData.publicUrl;
            console.log('[avatarService] Successfully uploaded avatar to Supabase bucket:', publicUrl);
          }
        } else {
          console.error('[avatarService] Supabase storage upload error:', uploadError);
          // If bucket doesn't exist, try auto-creating bucket
          if (
            uploadError.message?.toLowerCase().includes('not found') ||
            uploadError.message?.toLowerCase().includes('bucket') ||
            (uploadError as any).statusCode === 404
          ) {
            try {
              const { error: createErr } = await supabase.storage.createBucket('avatars', {
                public: true,
                fileSizeLimit: 10485760, // 10MB
                allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
              });

              if (!createErr) {
                // Retry upload to newly created bucket
                const { error: retryErr } = await supabase.storage
                  .from('avatars')
                  .upload(filePath, uploadPayload, {
                    cacheControl: '3600',
                    upsert: true,
                    contentType: mimeType,
                  });

                if (!retryErr) {
                  const { data: retryUrlData } = supabase.storage
                    .from('avatars')
                    .getPublicUrl(filePath);
                  if (retryUrlData?.publicUrl) {
                    publicUrl = retryUrlData.publicUrl;
                  }
                }
              }
            } catch (createEx) {
              console.warn('[avatarService] Automatic bucket creation notice:', createEx);
            }
          }
        }
      } catch (storageErr) {
        console.warn('[avatarService] Storage upload exception:', storageErr);
      }

      // 3. Fallback: If Supabase Storage bucket was not created or blocked by permissions,
      // generate optimized Data URL so avatar update never fails for the user!
      if (!publicUrl) {
        publicUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(uploadPayload);
        });
      }

      // 4. Persist avatar URL into Supabase public.profiles table
      try {
        const cleanEmail = (email || '').trim().toLowerCase();
        const cleanId = userId || '';
        const cleanName = (name || '').trim() || (cleanEmail ? cleanEmail.split('@')[0] : 'User');

        if (cleanId || cleanEmail) {
          // Attempt update first to respect existing profile row
          const updateBuilder = cleanId
            ? supabase.from('profiles').update({ avatar_url: publicUrl, updated_at: new Date().toISOString() }).eq('id', cleanId)
            : supabase.from('profiles').update({ avatar_url: publicUrl, updated_at: new Date().toISOString() }).eq('email', cleanEmail);

          const { error: updateErr } = await updateBuilder;

          if (updateErr) {
            console.warn('[avatarService] Profile update notice, attempting upsert:', updateErr.message);
            await supabase
              .from('profiles')
              .upsert({
                ...(cleanId ? { id: cleanId } : {}),
                email: cleanEmail,
                full_name: cleanName,
                avatar_url: publicUrl,
                updated_at: new Date().toISOString(),
              }, { onConflict: cleanId ? 'id' : 'email' });
          } else {
            console.log('[avatarService] Successfully saved avatar_url to public.profiles table:', publicUrl);
          }
        }
      } catch (profErr) {
        console.warn('[avatarService] Profile avatar_url update notice:', profErr);
      }

      // 5. Update localStorage session
      try {
        const stored = localStorage.getItem('sprintflow_user');
        if (stored) {
          const u = JSON.parse(stored);
          u.avatar = publicUrl;
          localStorage.setItem('sprintflow_user', JSON.stringify(u));
        }
      } catch (lsErr) {
        console.warn('[avatarService] localStorage notice:', lsErr);
      }

      // 6. Broadcast event across tabs and active components (Navbar, ProfileMenu, Dashboard)
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('sprintflow-avatar-changed', { detail: publicUrl }));
      }

      return publicUrl;
    } catch (err: any) {
      console.error('[avatarService] Failed to upload avatar:', err);
      throw new Error(err.message || 'Failed to upload profile photo');
    }
  },

  /**
   * Resets/removes custom avatar back to default initials
   */
  async removeAvatar(userId?: string, email?: string): Promise<void> {
    try {
      if (userId) {
        await supabase
          .from('profiles')
          .update({ avatar_url: null })
          .eq('id', userId);
      } else if (email) {
        await supabase
          .from('profiles')
          .update({ avatar_url: null })
          .eq('email', email.trim().toLowerCase());
      }
    } catch {}

    try {
      const stored = localStorage.getItem('sprintflow_user');
      if (stored) {
        const u = JSON.parse(stored);
        delete u.avatar;
        localStorage.setItem('sprintflow_user', JSON.stringify(u));
      }
    } catch {}

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sprintflow-avatar-changed', { detail: '' }));
    }
  },
};
