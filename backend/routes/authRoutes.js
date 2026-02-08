// routes/authRoutes.js
import express from 'express';
import { register, login, getMe, logout } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout); // keep logout protected if using refresh tokens
router.get('/me', protect, getMe);

export default router;
