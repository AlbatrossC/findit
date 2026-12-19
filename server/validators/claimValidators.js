import { body, param } from 'express-validator';
export const createClaimRules = [
  param('id').isMongoId().withMessage('Invalid item identifier'),
  body('message').trim().isLength({ min: 10, max: 1000 }).withMessage('Explain the possible match in 10–1000 characters'),
  body('additionalDetails').optional().isLength({ max: 500 }).withMessage('Additional details must be 500 characters or fewer'),
];
export const claimIdRule = [param('id').isMongoId().withMessage('Invalid claim identifier')];
export const updateClaimRules = [
  ...claimIdRule,
  body('status').isIn(['ACCEPTED', 'DECLINED']).withMessage('Choose Accept or Decline'),
];
