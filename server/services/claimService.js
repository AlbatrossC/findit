import mongoose from 'mongoose';
import Claim from '../models/Claim.js';
import Item from '../models/Item.js';
import { ApiError } from '../utils/ApiError.js';

export async function createClaim(itemId, userId, values) {
  const item = await Item.findById(itemId);
  if (!item) throw new ApiError(404, 'Listing not found');
  if (item.status !== 'OPEN') throw new ApiError(409, 'This listing is no longer accepting possible matches');
  if (item.createdBy.toString() === userId.toString()) throw new ApiError(403, 'You cannot submit a possible match on your own listing');
  return Claim.create({ item: item._id, claimant: userId, message: values.message, additionalDetails: values.additionalDetails || '' });
}

export async function listReceivedClaims(userId) {
  const itemIds = await Item.find({ createdBy: userId }).distinct('_id');
  return Claim.find({ item: mongoose.trusted({ $in: itemIds }) }).sort({ createdAt: -1 })
    .populate('claimant', 'name').populate('item', 'title type category imageUrl status createdBy');
}

export async function listItemClaims(itemId, ownerId) {
  const item = await Item.findById(itemId);
  if (!item) throw new ApiError(404, 'Listing not found');
  if (item.createdBy.toString() !== ownerId.toString()) throw new ApiError(403, 'Only the listing owner can view possible matches');
  return Claim.find({ item: item._id }).sort({ createdAt: -1 }).populate('claimant', 'name');
}

export async function listSentClaims(userId) {
  return Claim.find({ claimant: userId }).sort({ createdAt: -1 })
    .populate('item', 'title type category imageUrl status location date');
}

export async function updateClaimStatus(claimId, ownerId, status) {
  const claim = await Claim.findById(claimId).populate('item');
  if (!claim) throw new ApiError(404, 'Possible match not found');
  if (!claim.item) throw new ApiError(404, 'Listing not found');
  if (claim.item.createdBy.toString() !== ownerId.toString()) throw new ApiError(403, 'Only the listing owner can manage this possible match');
  if (claim.status !== 'PENDING') throw new ApiError(409, 'This possible match has already been reviewed');
  if (status === 'ACCEPTED') {
    if (claim.item.status !== 'OPEN') throw new ApiError(409, 'Resolved listings cannot accept a possible match');
    const item = await Item.findOneAndUpdate(
      { _id: claim.item._id, status: 'OPEN', acceptedClaim: null },
      { $set: { acceptedClaim: claim._id } },
      { new: true },
    );
    if (!item) throw new ApiError(409, 'Another possible match has already been accepted');
  }
  claim.status = status;
  await claim.save();
  return claim;
}
