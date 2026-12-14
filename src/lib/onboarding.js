/** TEMPORAL: en el paso 6 esto pasa a una columna del usuario, no a localStorage. */
export const ONBOARDING_KEY = 'outfits:onboarding-done'

export function hasSeenOnboarding() {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === '1'
  } catch {
    // Modo privado o storage bloqueado: se repite el onboarding, no es grave.
    return false
  }
}

export function markOnboardingSeen() {
  try {
    localStorage.setItem(ONBOARDING_KEY, '1')
  } catch {
    // Igual que arriba: seguir sin romper el flujo.
  }
}
