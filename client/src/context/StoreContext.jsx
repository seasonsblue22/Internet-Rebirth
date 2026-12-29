import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'
const StoreContext = createContext(null)
export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('nexa-user')) } catch { return null } })
  const [cart, setCart] = useState({ items: [] })
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('nexa-token')))
  const [error, setError] = useState('')
  const refreshCart = async () => { if (!localStorage.getItem('nexa-token')) { setCart({ items: [] }); return }; try { const { data } = await api.get('/cart'); setCart(data.data) } catch { setCart({ items: [] }) } }
  useEffect(() => { const token = localStorage.getItem('nexa-token'); if (!token) return; api.get('/auth/me').then(({ data }) => { setUser(data.data.user); localStorage.setItem('nexa-user', JSON.stringify(data.data.user)) }).catch(() => { localStorage.removeItem('nexa-token'); localStorage.removeItem('nexa-user'); setUser(null) }).finally(() => setLoading(false)) }, [])
  useEffect(() => { refreshCart() }, [user])
  const login = async credentials => { const { data } = await api.post('/auth/login', credentials); localStorage.setItem('nexa-token', data.data.token); localStorage.setItem('nexa-user', JSON.stringify(data.data.user)); setUser(data.data.user); return data.data.user }
  const register = async details => { const { data } = await api.post('/auth/register', details); localStorage.setItem('nexa-token', data.data.token); localStorage.setItem('nexa-user', JSON.stringify(data.data.user)); setUser(data.data.user); return data.data.user }
  const logout = () => { localStorage.removeItem('nexa-token'); localStorage.removeItem('nexa-user'); setUser(null); setCart({ items: [] }) }
  const addToCart = async (productId, quantity = 1) => { const { data } = await api.post('/cart/items', { productId, quantity }); setCart(data.data); return data.data }
  const updateCart = async (productId, quantity) => { const { data } = await api.put(`/cart/items/${productId}`, { quantity }); setCart(data.data) }
  const removeFromCart = async productId => { const { data } = await api.delete(`/cart/items/${productId}`); setCart(data.data) }
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cart.items.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0)
  const value = useMemo(() => ({ user, loading, error, setError, cart, count, subtotal, login, register, logout, addToCart, updateCart, removeFromCart, refreshCart }), [user, loading, error, cart, count, subtotal])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
export const useStore = () => useContext(StoreContext)
