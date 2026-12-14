import express from 'express';
import {
  becomeOwner,
  createListing,
  updateListing,
  deleteListing,
  publishListing,
  hideListing,
  myListings,
  addPhoto,
  removePhoto,
} from '../controllers/listingController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { requireAuth } from '../middlewares/JWT.js';
import requireOwner from '../middlewares/requireOwner.js';
import roomUpload from '../middlewares/roomUpload.js';

const router = express.Router();

// Any logged-in user can switch on owner features (needs a phone on the account).
router.post('/become-owner', requireAuth, asyncHandler(becomeOwner));

// Owner only.
router.get('/my-listings', requireAuth, requireOwner, asyncHandler(myListings));
router.post('/listings', requireAuth, requireOwner, asyncHandler(createListing));
router.patch('/listings/:id', requireAuth, requireOwner, asyncHandler(updateListing));
router.delete('/listings/:id', requireAuth, requireOwner, asyncHandler(deleteListing));
router.post('/listings/:id/publish', requireAuth, requireOwner, asyncHandler(publishListing));
router.post('/listings/:id/hide', requireAuth, requireOwner, asyncHandler(hideListing));

// Photos: form-data with one image in the field "file".
router.post(
  '/listings/:id/photos',
  requireAuth,
  requireOwner,
  roomUpload.single('file'),
  asyncHandler(addPhoto)
);
router.delete(
  '/listings/:id/photos/:photoId',
  requireAuth,
  requireOwner,
  asyncHandler(removePhoto)
);

export default router;
