import { z } from 'zod'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import asyncHandler from '../utils/asyncHandler.js'
const statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled']
export const dashboard = asyncHandler(async (req, res) => { const [products, users, orders, revenue] = await Promise.all([Product.countDocuments(), User.countDocuments(), Order.countDocuments(), Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }])]); res.json({ success: true, data: { products, users, orders, revenue: revenue[0]?.total || 0 } }) })
export const allOrders = asyncHandler(async (req, res) => res.json({ success: true, data: await Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(300) }))
export const setOrderStatus = asyncHandler(async (req, res) => { const { status } = z.object({ status: z.enum(statuses) }).parse(req.body); const order = await Order.findById(req.params.id); if (!order) return res.status(404).json({ success: false, message: 'Order not found.' }); if (order.status === 'Cancelled' && status !== 'Cancelled') return res.status(400).json({ success: false, message: 'Cancelled orders cannot be reopened.' }); if (status === 'Cancelled' && order.status !== 'Cancelled') { for (const item of order.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }) } order.status = status; await order.save(); res.json({ success: true, data: order }) })
