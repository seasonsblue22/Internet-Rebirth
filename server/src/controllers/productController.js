import { z } from 'zod'
import Product from '../models/Product.js'
import Category from '../models/Category.js'
import asyncHandler from '../utils/asyncHandler.js'
import slugify from '../utils/slug.js'
const productInput = z.object({ name: z.string().trim().min(2).max(160), description: z.string().trim().min(8).max(3000), price: z.coerce.number().min(0), category: z.string().min(1), images: z.array(z.string().url()).max(8).default([]), stock: z.coerce.number().int().min(0), featured: z.boolean().default(false) })
export const listProducts = asyncHandler(async (req, res) => {
  const { search = '', category, sort = 'newest', featured, limit = '100' } = req.query
  const filter = {}
  if (category) { const match = await Category.findOne({ $or: [{ _id: category.match(/^[0-9a-f]{24}$/i) ? category : null }, { slug: category }] }); if (!match) return res.json({ success: true, data: [] }); filter.category = match._id }
  if (search.trim()) filter.name = { $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' }
  if (featured === 'true') filter.featured = true
  const sorts = { newest: { createdAt: -1 }, 'price-asc': { price: 1 }, 'price-desc': { price: -1 }, name: { name: 1 } }
  const products = await Product.find(filter).populate('category', 'name slug').sort(sorts[sort] || sorts.newest).limit(Math.min(200, Math.max(1, Number(limit) || 100)))
  res.json({ success: true, data: products })
})
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug')
  if (!product) return res.status(404).json({ success: false, message: 'Product not found.' })
  const related = await Product.find({ category: product.category._id, _id: { $ne: product._id } }).populate('category', 'name slug').limit(4)
  res.json({ success: true, data: { product, related } })
})
export const listCategories = asyncHandler(async (req, res) => res.json({ success: true, data: await Category.find().sort({ name: 1 }) }))
export const createProduct = asyncHandler(async (req, res) => { const data = productInput.parse(req.body); const category = await Category.findById(data.category); if (!category) return res.status(400).json({ success: false, message: 'Choose a valid category.' }); const product = await Product.create({ ...data, slug: `${slugify(data.name)}-${Date.now().toString(36)}` }); res.status(201).json({ success: true, data: await product.populate('category', 'name slug') }) })
export const updateProduct = asyncHandler(async (req, res) => { const data = productInput.partial().parse(req.body); if (data.category && !(await Category.exists({ _id: data.category }))) return res.status(400).json({ success: false, message: 'Choose a valid category.' }); const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }).populate('category', 'name slug'); if (!product) return res.status(404).json({ success: false, message: 'Product not found.' }); res.json({ success: true, data: product }) })
export const deleteProduct = asyncHandler(async (req, res) => { const product = await Product.findByIdAndDelete(req.params.id); if (!product) return res.status(404).json({ success: false, message: 'Product not found.' }); res.json({ success: true, message: 'Product deleted.' }) })
