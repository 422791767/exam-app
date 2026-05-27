export const storage = {
  get(key) {
    const val = localStorage.getItem(key)
    try { return JSON.parse(val) } catch { return val }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
  },
  remove(key) {
    localStorage.removeItem(key)
  }
}