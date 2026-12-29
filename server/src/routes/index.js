import { Router } from 'express'
import { register, login, me } from '../controllers/authController.js'
import { listProducts, getProduct, listCategories, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js'
import { getCart, addToCart, updateCartItem, removeCartItem } from '../controllers/cartController.js'
import { createOrder, myOrders, getOrder } from '../controllers/orderController.js'
import { dashboard, allOrders, setOrderStatus } from '../controllers/adminController.js'
import { protect, adminOnly } from '../middleware/auth.js'
const router = Router()
router.post('/auth/register', register); router.post('/auth/login', login); router.get('/auth/me', protect, me)
router.get('/categories', listCategories)
router.get('/products', listProducts); router.get('/products/:id', getProduct)
router.post('/admin/products', protect, adminOnly, createProduct); router.put('/admin/products/:id', protect, adminOnly, updateProduct); router.delete('/admin/products/:id', protect, adminOnly, deleteProduct)
router.get('/cart', protect, getCart); router.post('/cart/items', protect, addToCart); router.put('/cart/items/:productId', protect, updateCartItem); router.delete('/cart/items/:productId', protect, removeCartItem)
router.post('/orders', protect, createOrder); router.get('/orders', protect, myOrders); router.get('/orders/:id', protect, getOrder)
router.get('/admin/dashboard', protect, adminOnly, dashboard); router.get('/admin/orders', protect, adminOnly, allOrders); router.patch('/admin/orders/:id/status', protect, adminOnly, setOrderStatus)
export default router
