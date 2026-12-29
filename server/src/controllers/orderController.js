import mongoose from 'mongoose'
import { z } from 'zod'
import Cart from '../models/Cart.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import asyncHandler from '../utils/asyncHandler.js'
const addressSchema = z.object({ name: z.string().trim().min(2).max(100), street: z.string().trim().min(3).max(200), city: z.string().trim().min(2).max(100), state: z.string().trim().min(2).max(100), postalCode: z.string().trim().min(2).max(20), country: z.string().trim().min(2).max(100) })
export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress } = z.object({ shippingAddress: addressSchema }).parse(req.body)
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart?.items.length) return res.status(400).json({ success: false, message: 'Your cart is empty.' })
  const session = await mongoose.startSession()
  let order
  let transactionUnsupported = false
  try {
    try { await session.withTransaction(async () => {
      const items = []
      let totalAmount = 0
      for (const line of cart.items) {
        const product = await Product.findOneAndUpdate({ _id: line.product, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity } }, { new: true, session })
        if (!product) { const error = new Error('An item in your cart is no longer available in that quantity. Please review your cart.'); error.status = 409; throw error }
        items.push({ product: product._id, name: product.name, image: product.images[0] || '', price: product.price, quantity: line.quantity })
        totalAmount += product.price * line.quantity
      }
      ;[order] = await Order.create([{ user: req.user._id, items, shippingAddress, totalAmount: Math.round(totalAmount * 100) / 100 }], { session })
      await Cart.updateOne({ _id: cart._id }, { $set: { items: [] } }, { session })
    }) } catch (error) {
      const unsupported = /replica set|transaction numbers are only allowed|does not support transactions/i.test(error.message)
      if (!unsupported) throw error
      transactionUnsupported = true
    }
  } finally { await session.endSession() }
  if (transactionUnsupported) {
    const reserved = []
    try {
      const items = []
      let totalAmount = 0
      for (const line of cart.items) {
        const product = await Product.findOneAndUpdate({ _id: line.product, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity } }, { new: true })
        if (!product) { const error = new Error('An item in your cart is no longer available in that quantity. Please review your cart.'); error.status = 409; throw error }
        reserved.push({ id: product._id, quantity: line.quantity })
        items.push({ product: product._id, name: product.name, image: product.images[0] || '', price: product.price, quantity: line.quantity })
        totalAmount += product.price * line.quantity
      }
      order = await Order.create({ user: req.user._id, items, shippingAddress, totalAmount: Math.round(totalAmount * 100) / 100 })
      await Cart.updateOne({ _id: cart._id }, { $set: { items: [] } })
    } catch (error) {
      if (order) await Order.deleteOne({ _id: order._id })
      await Promise.all(reserved.map(item => Product.updateOne({ _id: item.id }, { $inc: { stock: item.quantity } })))
      throw error
    }
  }
  res.status(201).json({ success: true, data: order })
})
export const myOrders = asyncHandler(async (req, res) => res.json({ success: true, data: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) }))
export const getOrder = asyncHandler(async (req, res) => { const filter = { _id: req.params.id }; if (req.user.role !== 'admin') filter.user = req.user._id; const order = await Order.findOne(filter).populate('user', 'name email'); if (!order) return res.status(404).json({ success: false, message: 'Order not found.' }); res.json({ success: true, data: order }) })
