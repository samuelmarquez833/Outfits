// En desarrollo, el back vive en otro puerto (localhost:4000).
// En producción (npm run build), front y back los sirve el MISMO Express,
// en el mismo dominio — ahí basta con rutas relativas ('').
// `process.env.NODE_ENV` lo pone Next solo (development en `next dev`,
// production en `next build`), no hay que configurarlo a mano.
export const API_URL = process.env.NODE_ENV === 'production' ? '' : 'http://localhost:4000'

/**
 * Wrapper de fetch: siempre manda la cookie de sesión (credentials: 'include'),
 * y si el backend responde 401, manda a /login en vez de dejar que el caller
 * tenga que manejarlo cada vez.
 */
export async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}/api${path}`, {
    credentials: 'include',
    ...options,
  })

  if (res.status === 401) {
    window.location.href = '/login'
    throw new Error('unauthorized')
  }

  return res
}
