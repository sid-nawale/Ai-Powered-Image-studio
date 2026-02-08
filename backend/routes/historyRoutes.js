// routes/historyRoutes.js
import express from 'express';
import { getHistory, deleteHistoryItem } from '../controllers/historyController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getHistory);
router.delete('/:id', deleteHistoryItem);

export default router;
