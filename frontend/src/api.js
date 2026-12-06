// api.js : ONE helper that every page uses to talk to the PHP backend.
// Example: api('vans.php')  or  api('vans.php?id=2', { method: 'PUT', body: { route: 'X' } })
export async function api(path, options = {}) {
  const res = await fetch('/api/' + path, {
    credentials: 'same-origin',                       // send the login cookie
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined, // object -> JSON text
  })

  let data = null
  try { data = await res.json() } catch { /* empty body */ }

  // 401, 403, 404, 409, 422 ... are NOT ok -> throw the PHP error message
  if (!res.ok) {
    const err = new Error(data?.error || 'Request failed')
    err.status = res.status
    throw err
  }
  return data
}
