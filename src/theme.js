// All colours, spacing and text sizes live here so the look stays consistent.
// Change a value once and every screen updates.

export const colors = {
  background: '#FFF9F2', // warm off-white
  card: '#FFFFFF',
  primary: '#E8833A', // lantern orange
  primaryDark: '#B85F1F',
  primaryLight: '#FDEBD8',
  text: '#2B2420',
  textMuted: '#6E625A',
  border: '#EADFD3',
  urgent: '#C0392B',
  urgentLight: '#FBE4E1',
  success: '#2E7D5B',
  successLight: '#DFF2E9',
  white: '#FFFFFF',
  // Design accents built from the same palette
  night: '#2B2420', // the dark around the lantern (same as text)
  nightSoft: '#3A302A',
  glow: 'rgba(232, 131, 58, 0.16)', // lantern light, used in rings
  glowStrong: 'rgba(232, 131, 58, 0.32)',
};

// Soft shadow used by cards (works on web and on new React Native).
export const shadow = '0px 2px 12px rgba(43, 36, 32, 0.07)';

// Widest the content gets on a big screen, so it still reads like a phone app.
export const maxWidth = 560;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { sm: 10, md: 18, lg: 24, pill: 999 };

export const font = { small: 13, body: 16, title: 22, hero: 30 };
