// ========================================
// THEME-DEPENDENT TECHNOLOGY PRESENTATION
// ========================================

// MongoDB-compatible fallback for legacy
// theme-dependent technology icons.

export const THEME_TEXT_FALLBACK = '#64748B'

// ========================================
// RESOLVE DISPLAY COLOR
// ========================================

export function resolveTechnologyColor(
  skill,
  legacy
) {

  const useThemeText =

    legacy?.color === 'var(--color-text)' &&

    skill.slug === legacy.id &&

    skill.iconKey === legacy.icon &&

    skill.color?.toUpperCase() ===
      THEME_TEXT_FALLBACK

  if (useThemeText) {

    return legacy.color

  }

  return /^#[0-9a-f]{6}$/i.test(skill.color)

    ? skill.color

    : legacy?.color || 'var(--color-text)'
}