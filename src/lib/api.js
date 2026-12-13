// Thin wrapper around the PHP API in /api. Throws ApiError with the server's message.

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

async function request(path, { method = 'GET', json, form } = {}) {
  const headers = { 'X-Requested-With': 'kashano-admin' }
  let body
  if (json) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  } else if (form) {
    body = form
  }

  const res = await fetch(`/api/${path}`, { method, headers, body, credentials: 'same-origin' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.error || `Request failed (${res.status})`, res.status, data)
  return data
}

export const api = {
  catalogue: () => request('products.php'),
  placeOrder: (order) => request('orders.php', { method: 'POST', json: order }),
  reviews: (product) => request(`reviews.php?product=${encodeURIComponent(product)}`),
  addReview: (review) => request('reviews.php', { method: 'POST', json: review }),

  adminReviews: (status = '') => request(`admin/reviews.php${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  setReviewStatus: (id, status) => request(`admin/reviews.php?id=${encodeURIComponent(id)}`, { method: 'POST', json: { status } }),
  deleteReview: (id) => request(`admin/reviews.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  orders: (status = '') => request(`admin/orders.php${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  setOrderStatus: (id, status) => request(`admin/orders.php?id=${encodeURIComponent(id)}`, { method: 'POST', json: { status } }),

  me: () => request('auth.php'),
  login: (email, password) => request('auth.php?action=login', { method: 'POST', json: { email, password } }),
  logout: () => request('auth.php?action=logout', { method: 'POST' }),

  adminProducts: () => request('admin/products.php'),
  saveProduct: (form) => request('admin/products.php', { method: 'POST', form }),
  deleteProduct: (id) => request(`admin/products.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),

  stats: (days) => request(`admin/stats.php?days=${days}`),
  changePassword: (current, password) => request('auth.php?action=password', { method: 'POST', json: { current, password } }),

  users: () => request('admin/users.php'),
  createUser: (user) => request('admin/users.php', { method: 'POST', json: user }),
  updateUser: (id, changes) => request(`admin/users.php?id=${encodeURIComponent(id)}`, { method: 'POST', json: changes }),
  deleteUser: (id) => request(`admin/users.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
