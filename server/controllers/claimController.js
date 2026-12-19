import { createClaim, listItemClaims, listReceivedClaims, listSentClaims, updateClaimStatus } from '../services/claimService.js';

export async function submitClaim(req, res, next) {
  try {
    const claim = await createClaim(req.params.id, req.user._id, req.body);
    res.status(201).json({ success: true, message: 'Possible match sent privately to the listing owner', data: { claim } });
  } catch (error) { next(error); }
}
export async function getItemClaims(req, res, next) {
  try { res.json({ success: true, data: { claims: await listItemClaims(req.params.id, req.user._id) } }); } catch (error) { next(error); }
}
export async function receivedClaims(req, res, next) {
  try { res.json({ success: true, data: { claims: await listReceivedClaims(req.user._id) } }); } catch (error) { next(error); }
}
export async function sentClaims(req, res, next) {
  try { res.json({ success: true, data: { claims: await listSentClaims(req.user._id) } }); } catch (error) { next(error); }
}
export async function changeClaimStatus(req, res, next) {
  try {
    const claim = await updateClaimStatus(req.params.id, req.user._id, req.body.status);
    res.json({ success: true, message: `Possible match ${claim.status.toLowerCase()}`, data: { claim } });
  } catch (error) { next(error); }
}
