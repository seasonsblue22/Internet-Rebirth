import { z } from 'zod'
import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import asyncHandler from '../utils/asyncHandler.js'
const response = cart => ({ items: cart?.items || [] })
export const getCart = asyncHandler(async (req, res) => { let cart = await Cart.findOne({ user: req.user._id }).populate({ path: 'items.product', populate: { path: 'category', select: 'name slug' } }); if (cart) cart.items = cart.items.filter(item => item.product); res.json({ success: true, data: response(cart) }) })
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = z.object({ productId: z.string().min(1), quantity: z.coerce.number().int().min(1).max(99) }).parse(req.body)
  const product = await Product.findById(productId)
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' })
  let cart = await Cart.findOne({ user: req.user._id })
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] })
  const item = cart.items.find(i => i.product.toString() === productId)
  if ((item?.quantity || 0) + quantity > product.stock) return res.status(400).json({ success: false, message: `Only ${product.stock} available.` })
  if (item) item.quantity += quantity; else cart.items.push({ product: product._id, quantity })
  await cart.save(); await cart.populate('items.product')
  res.json({ success: true, data: response(cart) })
})
export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = z.object({ quantity: z.coerce.number().int().min(1).max(99) }).parse(req.body)
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found.' })
  const item = cart.items.find(i => i.product.toString() === req.params.productId)
  if (!item) return res.status(404).json({ success: false, message: 'Cart item not found.' })
  const product = await Product.findById(item.product)
  if (!product || quantity > product.stock) return res.status(400).json({ success: false, message: `Only ${product?.stock || 0} available.` })
  item.quantity = quantity; await cart.save(); await cart.populate('items.product')
  res.json({ success: true, data: response(cart) })
})
export const removeCartItem = asyncHandler(async (req, res) => { const cart = await Cart.findOne({ user: req.user._id }); if (!cart) return res.json({ success: true, data: { items: [] } }); cart.items = cart.items.filter(i => i.product.toString() !== req.params.productId); await cart.save(); await cart.populate('items.product'); res.json({ success: true, data: response(cart) }) })
