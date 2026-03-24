import express from 'express';
import { getMyHistory, submitPulse } from '../controllers/pulseController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/my-history', protect, getMyHistory);
router.post('/', protect, submitPulse);

export default router;
