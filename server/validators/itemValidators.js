import { body, param, query } from 'express-validator';
import { ITEM_CATEGORIES, ITEM_TYPES } from '../models/Item.js';
export const itemIdRule = [param('id').isMongoId().withMessage('Invalid item identifier')];
export const createItemRules = [
  body('title').trim().isLength({ min: 2, max: 100 }).withMessage('Title must be 2–100 characters'),
  body('type').isIn(ITEM_TYPES).withMessage('Choose Lost or Found'),
  body('category').isIn(ITEM_CATEGORIES).withMessage('Choose a valid category'),
  body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be 10–2000 characters'),
  body('location.city').trim().isLength({ min: 2, max: 100 }).withMessage('City is required'),
  body('location.area').trim().isLength({ min: 2, max: 150 }).withMessage('Area is required'),
  body('date').isISO8601().withMessage('Enter a valid date').custom((value) => new Date(value) <= new Date()).withMessage('Date cannot be in the future'),
  body('additionalDetails').optional({ values: 'falsy' }).isLength({ max: 500 }).withMessage('Additional details must be 500 characters or fewer'),
];
export const updateItemRules = [
  ...itemIdRule,
  body('title').optional().trim().isLength({ min: 2, max: 100 }), body('type').optional().isIn(ITEM_TYPES),
  body('category').optional().isIn(ITEM_CATEGORIES), body('description').optional().trim().isLength({ min: 10, max: 2000 }),
  body('location.city').optional().trim().isLength({ min: 2, max: 100 }), body('location.area').optional().trim().isLength({ min: 2, max: 150 }),
  body('date').optional().isISO8601().custom((value) => new Date(value) <= new Date()), body('additionalDetails').optional().isLength({ max: 500 }),
];
export const listItemRules = [
  query('type').optional().isIn(ITEM_TYPES), query('category').optional().isIn(ITEM_CATEGORIES),
  query('status').optional().isIn(['OPEN', 'RESOLVED']), query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 40 }), query('sort').optional().isIn(['newest', 'oldest']),
];
