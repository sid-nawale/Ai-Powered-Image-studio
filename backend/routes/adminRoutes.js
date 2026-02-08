// routes/adminRoutes.js
import express from 'express';
import {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  addCredits,
  getStats
} from '../controllers/adminController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, restrictTo('admin'));

router.get('/users', getUsers);           // GET /api/admin/users
router.get('/users/:id', getUserById);   // GET /api/admin/users/:id
router.patch('/users/:id', updateUser);  // PATCH /api/admin/users/:id
router.delete('/users/:id', deleteUser); // DELETE /api/admin/users/:id

router.post('/users/:id/credits', addCredits); // POST /api/admin/users/:id/credits { credits: 50 }
router.get('/stats', getStats); // GET /api/admin/stats

export default router;
