import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema({
  item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true, index: true },
  claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 1000 },
  additionalDetails: { type: String, trim: true, maxlength: 500, default: '' },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'DECLINED'], default: 'PENDING', index: true },
}, { timestamps: true });

claimSchema.index({ item: 1, claimant: 1 }, { unique: true });
claimSchema.index({ claimant: 1, createdAt: -1 });
export default mongoose.model('Claim', claimSchema);
