import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import { ApiError } from '../utils/ApiError.js';
import { getItemById, getOwnedItem, listItems } from '../services/itemService.js';
import { removeImage, uploadImage } from '../services/imageService.js';
export async function getItems(req, res, next) {
  try { res.json({ success: true, data: await listItems(req.query) }); } catch (error) { next(error); }
}
export async function getItem(req, res, next) {
  try { res.json({ success: true, data: { item: await getItemById(req.params.id) } }); } catch (error) { next(error); }
}
export async function getMyListings(req, res, next) {
  try { res.json({ success: true, data: { items: await Item.find({ createdBy: req.user._id }).sort({ createdAt: -1 }) } }); } catch (error) { next(error); }
}
export async function createItem(req, res, next) {
  let uploaded;
  try {
    if (req.file) uploaded = await uploadImage(req.file.buffer, req.file.mimetype, req);
    const item = await Item.create({ ...req.body, ...uploaded, date: new Date(req.body.date), createdBy: req.user._id });
    await item.populate('createdBy', 'name');
    res.status(201).json({ success: true, message: 'Listing created successfully', data: { item } });
  } catch (error) { if (uploaded?.imageFilename) await removeImage(uploaded.imageFilename).catch(() => {}); next(error); }
}
export async function updateItem(req, res, next) {
  let uploaded;
  try {
    const item = await getOwnedItem(req.params.id, req.user._id);
    if (item.status === 'RESOLVED') throw new ApiError(400, 'Resolved listings cannot be edited');
    const previousImageFilename = item.imageFilename;
    if (req.file) uploaded = await uploadImage(req.file.buffer, req.file.mimetype, req);
    for (const field of ['title', 'type', 'category', 'description', 'additionalDetails']) {
      if (req.body[field] !== undefined) item[field] = req.body[field];
    }
    if (req.body.date !== undefined) item.date = new Date(req.body.date);
    if (req.body.location) {
      item.location = {
        city: req.body.location.city ?? item.location.city,
        area: req.body.location.area ?? item.location.area,
      };
    }
    if (uploaded) {
      Object.assign(item, uploaded);
    } else if (req.body.removeImage === true || req.body.removeImage === 'true') {
      item.imageUrl = '';
      item.imageFilename = '';
    }
    await item.save(); await item.populate('createdBy', 'name');
    if ((uploaded || item.imageFilename === '') && previousImageFilename) {
      await removeImage(previousImageFilename).catch(() => {});
    }
    res.json({ success: true, message: 'Listing updated successfully', data: { item } });
  } catch (error) { if (uploaded?.imageFilename) await removeImage(uploaded.imageFilename).catch(() => {}); next(error); }
}
export async function deleteItem(req, res, next) {
  try {
    const item = await getOwnedItem(req.params.id, req.user._id);
    await item.deleteOne();
    await Claim.deleteMany({ item: item._id });
    await removeImage(item.imageFilename).catch(() => {});
    res.json({ success: true, message: 'Listing deleted successfully', data: {} });
  }
  catch (error) { next(error); }
}
export async function resolveItem(req, res, next) {
  try {
    const item = await getOwnedItem(req.params.id, req.user._id);
    item.status = 'RESOLVED';
    await item.save();
    await item.populate('createdBy', 'name');
    await Claim.updateMany({ item: item._id, status: 'PENDING' }, { $set: { status: 'DECLINED' } });
    res.json({ success: true, message: 'Listing marked as resolved', data: { item } });
  } catch (error) { next(error); }
}
