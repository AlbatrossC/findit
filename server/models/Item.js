import mongoose from 'mongoose';
export const ITEM_TYPES = ['LOST', 'FOUND'];
export const ITEM_STATUSES = ['OPEN', 'RESOLVED'];
export const ITEM_CATEGORIES = ['Electronics', 'Accessories', 'Documents', 'Bags', 'Clothing', 'Keys', 'Other'];
const itemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  type: { type: String, required: true, enum: ITEM_TYPES, index: true },
  category: { type: String, required: true, enum: ITEM_CATEGORIES, index: true },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  imageUrl: { type: String, default: '' }, imageFilename: { type: String, default: '' },
  location: { city: { type: String, required: true, trim: true, maxlength: 100 }, area: { type: String, required: true, trim: true, maxlength: 150 } },
  date: { type: Date, required: true, validate: { validator: (value) => value <= new Date(), message: 'Date cannot be in the future' } },
  additionalDetails: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: ITEM_STATUSES, default: 'OPEN', index: true },
  acceptedClaim: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true });
itemSchema.index({ title: 'text', description: 'text' });
itemSchema.index({ 'location.city': 1, createdAt: -1 });
itemSchema.index({ type: 1, category: 1, status: 1, createdAt: -1 });
export default mongoose.model('Item', itemSchema);
