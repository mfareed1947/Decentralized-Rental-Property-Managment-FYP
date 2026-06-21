import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { multerUpload } from '../middleware/uploadMiddleware.js';
import {
  createProperty,
  getProperties,
  getPropertyById,
  getMyProperties,
  getMyStats,
  updateProperty,
  deleteProperty,
  approveProperty,
  rejectProperty,
} from '../controllers/propertyController.js';

const router = Router();

router.get('/mine/stats',    protect, authorize('landlord'), getMyStats);
router.get('/mine',          protect, getMyProperties);
router.get('/',              getProperties);
router.get('/:id',           getPropertyById);
router.post('/',             protect, authorize('landlord'), multerUpload.array('images', 10), createProperty);
router.put('/:id',           protect, authorize('landlord'), multerUpload.array('images', 10), updateProperty);
router.delete('/:id',        protect, authorize('landlord'), deleteProperty);
router.patch('/:id/approve', protect, authorize('admin'), approveProperty);
router.patch('/:id/reject',  protect, authorize('admin'), rejectProperty);

export default router;
