import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'
import Category from '../models/Category.js'
import Product from '../models/Product.js'
import slugify from '../utils/slug.js'
const categories = [
  ['Audio', 'Sound for every moment.'], ['Computing', 'Tools for work and play.'], ['Mobile', 'Thoughtful tech for life on the move.'], ['Wearables', 'A little more insight, every day.'], ['Accessories', 'The finishing touches.']
]
const products = [
  ['Studio Headphones Pro', 'Audio', 349, 18, 'Rich, detailed sound meets plush memory foam and a lightweight aluminium frame. Enjoy up to 40 hours of listening with adaptive noise cancellation.', 'photo-1505740420928-5e560c06d30e', true],
  ['Wireless Earbuds Air', 'Audio', 179, 42, 'Compact true wireless earbuds with clear calls, balanced audio, and a pocket-sized charging case.', 'photo-1606220945770-b5b6c2c55bf1', true],
  ['Portable Bluetooth Speaker', 'Audio', 129, 27, 'Take room-filling sound outdoors with a durable, water-resistant design and a 16-hour battery.', 'photo-1608043152269-423dbba4e7e1', false],
  ['Desktop Monitor 27” 4K', 'Computing', 599, 11, 'A crisp 4K IPS display with accurate colour, USB-C connectivity, and a clean, adjustable stand.', 'photo-1527443224154-c4a3942d3acf', true],
  ['UltraBook 14', 'Computing', 1299, 9, 'A slim everyday laptop with a vivid 14-inch display, all-day battery life, and quiet performance.', 'photo-1496181133206-80ce9b88a853', true],
  ['Mechanical Keyboard', 'Computing', 149, 31, 'A satisfying, tactile typing experience in a compact wireless keyboard with warm backlighting.', 'photo-1587829741301-dc798b83add3', false],
  ['Precision Wireless Mouse', 'Computing', 89, 54, 'Ergonomic shape, precise tracking, and smooth multi-device switching for your desk.', 'photo-1527814050087-3793815479db', false],
  ['Smartphone X Pro', 'Mobile', 999, 15, 'Capture more detail with a versatile camera system, brilliant OLED screen, and a fast, durable design.', 'photo-1511707171634-5f897ff02aa9', true],
  ['Tablet 11', 'Mobile', 649, 20, 'A bright 11-inch tablet for reading, sketching, and streaming, with powerful stereo speakers.', 'photo-1544244015-0df4b3ffc6b0', false],
  ['Magnetic Wireless Charger', 'Mobile', 59, 65, 'A compact magnetic charging stand that keeps your phone visible and ready on your desk.', 'photo-1586953208448-b95a79798f07', false],
  ['Smartwatch Series 5', 'Wearables', 429, 14, 'Stay connected and keep an eye on your daily activity with a bright display and dependable battery.', 'photo-1523275335684-37898b6baf30', true],
  ['Fitness Band', 'Wearables', 99, 38, 'A lightweight fitness companion with clear activity insights, sleep tracking, and a week-long battery.', 'photo-1576243345690-4e4b79b63288', false],
  ['USB-C Hub 8-in-1', 'Accessories', 79, 47, 'Connect your everyday essentials with HDMI, card readers, USB-A, and pass-through USB-C power.', 'photo-1625842268584-8f3296236761', false],
  ['Power Bank 20K', 'Accessories', 69, 33, 'Keep your devices charged on the go with a high-capacity battery and fast USB-C output.', 'photo-1609091839311-d5365f9ff1c5', false],
  ['Laptop Sleeve 14”', 'Accessories', 49, 29, 'A soft-lined, water-resistant sleeve with a streamlined profile for your daily commute.', 'photo-1544816155-12df9643f363', false]
]
try {
  await connectDB()
  const saved = await Category.bulkWrite(categories.map(([name, description]) => ({ updateOne: { filter: { name }, update: { $set: { name, description, slug: slugify(name) } }, upsert: true } })))
  void saved
  const categoryDocs = await Category.find({ name: { $in: categories.map(([name]) => name) } })
  const byName = new Map(categoryDocs.map(category => [category.name, category._id]))
  await Product.deleteMany({})
  await Product.insertMany(products.map(([name, category, price, stock, description, photo, featured]) => ({ name, slug: slugify(name), category: byName.get(category), price, stock, description, featured, images: [`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1200&q=85`] })))
  console.log(`Seeded ${categoryDocs.length} categories and ${products.length} products.`)
} catch (error) { console.error(error); process.exitCode = 1 } finally { await mongoose.disconnect() }
