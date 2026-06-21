import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { getAdminStats, getLandlords, updateLandlordStatus } from '../controllers/adminController.js';

const router = Router();

router.get('/stats', protect, authorize('admin'), getAdminStats);
router.get('/landlords', protect, authorize('admin'), getLandlords);
router.patch('/landlords/:id/status', protect, authorize('admin'), updateLandlordStatus);

export default router;
