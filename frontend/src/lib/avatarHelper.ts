/**
 * SprintFlow AI: Smart Account Avatar Resolver
 * 
 * STRICT POLICY:
 * 1. ONLY displays the image uploaded to the Supabase Storage bucket ('avatars')
 *    and saved in the `public.profiles.avatar_url` database column!
 * 2. ZERO images from the `/team/` folder are ever used for profile avatars.
 * 3. If the user has not uploaded an image to the bucket yet, displays their
 *    OWN distinct initial avatar (name/email based) with dark Mission Control aesthetic.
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

  // 2. Fallback: Clean, account-specific initial SVG avatar
  const cleanEmail = (email || '').toLowerCase().trim();
  const cleanName = (name || '').trim();

  const displayName = cleanName || (cleanEmail ? cleanEmail.split('@')[0] : 'User');
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0A0D14&color=D2FF00&bold=true&size=256&format=svg`;
}
