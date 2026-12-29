import { Navigate, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
export default function RouteGuard({ admin = false, children }) { const { user, loading } = useStore(); const location = useLocation(); if (loading) return <div className="page-loader">Loading your store…</div>; if (!user) return <Navigate to="/login" state={{ from: location }} replace/>; if (admin && user.role !== 'admin') return <Navigate to="/" replace/>; return children }
