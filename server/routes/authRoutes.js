import { Router } from 'express';
import { register, walletLogin, adminLogin, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRegister, validateWalletLogin, validateAdminLogin } from '../middleware/validateMiddleware.js';

const router = Router();

router.post('/register', validateRegister, register);           // guest/landlord — wallet-based
router.post('/wallet-login', validateWalletLogin, walletLogin); // guest/landlord login
router.post('/admin-login', validateAdminLogin, adminLogin);    // admin only
router.get('/me', protect, getMe);

export default router;
