import mongoose from 'mongoose'
const schema = new mongoose.Schema({ name: { type: String, required: true, trim: true, maxlength: 160 }, slug: { type: String, required: true, unique: true, lowercase: true }, description: { type: String, required: true, maxlength: 3000 }, price: { type: Number, required: true, min: 0 }, category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true }, images: { type: [String], default: [] }, stock: { type: Number, required: true, min: 0, validate: Number.isInteger }, featured: { type: Boolean, default: false }, rating: { type: Number, min: 0, max: 5, default: 4.7 } }, { timestamps: true })
schema.index({ name: 'text', description: 'text' })
export default mongoose.model('Product', schema)
