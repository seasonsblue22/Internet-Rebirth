import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, select: false, minlength: 8 },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  address: { street: String, city: String, state: String, postalCode: String, country: String }
}, { timestamps: true })
userSchema.pre('save', async function () { if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12) })
userSchema.methods.comparePassword = function (candidate) { return bcrypt.compare(candidate, this.password) }
export default mongoose.model('User', userSchema)
