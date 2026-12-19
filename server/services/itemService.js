import Item from '../models/Item.js';
import { ApiError } from '../utils/ApiError.js';
function escapeRegex(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
export async function listItems(params) {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(40, Math.max(1, Number(params.limit) || 12));
  const filter = {};
  if (params.type) filter.type = params.type;
  if (params.category) filter.category = params.category;
  if (params.status) filter.status = params.status;
  if (params.city) filter['location.city'] = new RegExp(escapeRegex(params.city.trim()), 'i');
  if (params.area) filter['location.area'] = new RegExp(escapeRegex(params.area.trim()), 'i');
  if (params.search?.trim()) { const term = new RegExp(escapeRegex(params.search.trim()), 'i'); filter.$or = [{ title: term }, { description: term }]; }
  const sort = { createdAt: params.sort === 'oldest' ? 1 : -1 };
  const [items, total] = await Promise.all([
    Item.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate('createdBy', 'name'), Item.countDocuments(filter),
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}
export async function getItemById(id) {
  const item = await Item.findById(id).populate('createdBy', 'name');
  if (!item) throw new ApiError(404, 'Listing not found');
  return item;
}
export async function getOwnedItem(id, userId) {
  const item = await Item.findById(id);
  if (!item) throw new ApiError(404, 'Listing not found');
  if (item.createdBy.toString() !== userId.toString()) throw new ApiError(403, 'You can only manage your own listings');
  return item;
}
