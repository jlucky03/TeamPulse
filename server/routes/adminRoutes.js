import express from 'express';
import { getTeamHealth, getStats } from '../controllers/adminController.js'; // Added getStats
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Existing route for AI Insights
router.get('/team-health', protect, adminOnly, getTeamHealth);

// New route for the Mood Trends Chart
router.get('/stats', protect, adminOnly, getStats); 

export default router;