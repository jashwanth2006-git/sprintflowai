/**
 * SprintFlow AI: Smart Account Avatar Resolver
 * 
 * STRICT POLICY:
 * 1. ONLY displays the image uploaded to the Supabase Storage bucket ('avatars')
 *    and saved in the `public.profiles.avatar_url` database column!
 * 2. ZERO images from the `/team/` folder are ever used for profile avatars.
 * 3. If the user has not uploaded an image to the bucket yet, displays their
 *    OWN distinct initial avatar (name/email based) with dark Mission Control aesthetic.
 * 4. Generates deterministic inline SVG data URLs that work 100% offline and never fail to load.
 */

export function getAccountAvatar(email?: string, name?: string, customAvatar?: string): string {
  // 1. If user uploaded an avatar to the Supabase Storage bucket (or custom upload)
  if (
    customAvatar &&
    !customAvatar.includes('/team/') &&
    !customAvatar.includes('images.unsplash.com') &&
    customAvatar.trim() !== ''
  ) {
    return customAvatar;
  }

  // 2. Fallback: Clean, account-specific inline SVG avatar that NEVER fails to load
  const cleanEmail = (email || '').toLowerCase().trim();
  const cleanName = (name || '').trim();
  const displayName = cleanName || (cleanEmail ? cleanEmail.split('@')[0] : 'User');

  // Compute initials (up to 2 characters)
  const parts = displayName.split(/\s+/).filter(Boolean);
  let initials = 'U';
  if (parts.length >= 2) {
    initials = `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  } else if (parts.length === 1 && parts[0].length > 0) {
    initials = parts[0].slice(0, 2).toUpperCase();
  }

  // Deterministic aesthetic palette based on username so each user gets their OWN unique stylish theme
  const palettes = [
    { bg: '#0A0D14', border: '#D2FF00', fg: '#D2FF00' }, // Lime / Mission Control
    { bg: '#0B1120', border: '#38BDF8', fg: '#38BDF8' }, // Cyan
    { bg: '#180B20', border: '#C084FC', fg: '#C084FC' }, // Purple
    { bg: '#061C14', border: '#34D399', fg: '#34D399' }, // Emerald
    { bg: '#1E1405', border: '#FBBF24', fg: '#FBBF24' }, // Amber
    { bg: '#1F0B13', border: '#F472B6', fg: '#F472B6' }, // Rose
  ];

  let hash = 0;
  for (let i = 0; i < displayName.length; i++) {
    hash = (hash << 5) - hash + displayName.charCodeAt(i);
    hash |= 0;
  }
  const theme = palettes[Math.abs(hash) % palettes.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <rect width="128" height="128" rx="64" fill="${theme.bg}"/>
    <circle cx="64" cy="64" r="58" fill="none" stroke="${theme.border}" stroke-width="3" stroke-opacity="0.35"/>
    <text x="64" y="74" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="44" font-weight="700" fill="${theme.fg}" text-anchor="middle">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
