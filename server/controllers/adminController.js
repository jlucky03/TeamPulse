import mongoose from 'mongoose';
import Pulse from '../models/Pulse.js';
import Team from '../models/Team.js';
import { summarizePulses } from '../services/aiService.js';
import redisClient from '../config/redis.js'; // Import our new client

export const getTeamHealth = async (req, res, next) => {
  try {
    const { teamId } = req.query;
    if (!teamId) {
      return res.status(400).json({ message: 'teamId query parameter is required' });
    }

    // Check if the team exists
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    const cacheKey = `health:${teamId}`;

    // 1. Check Redis Cache
    const cachedHealth = await redisClient.get(cacheKey);
    if (cachedHealth) {
      return res.json(JSON.parse(cachedHealth));
    }

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const pulses = await Pulse.find({
      teamId,
      createdAt: { $gte: sevenDaysAgo },
    })
      .populate('userId', 'name')
      .sort({ createdAt: 1 })
      .lean();

    // 2. Heavy AI Operation
    const { mainBlockers, burnoutRiskScore } = await summarizePulses(pulses);

    const responseData = {
      mainBlockers: mainBlockers || [],
      burnoutRiskScore: burnoutRiskScore || 0,
      pulseCount: pulses.length,
      period: 'last 7 days',
    };

    // 3. Store in Redis for 1 hour (3600 seconds)
    await redisClient.setEx(cacheKey, 3600, JSON.stringify(responseData));

    res.json(responseData);
  } catch (err) {
    next(err);
  }
};

export const getStats = async (req, res) => {
  try {
    const { teamId } = req.query;
    if (!teamId) return res.status(400).json({ message: "teamId required" });

    const cacheKey = `stats:${teamId}`;

    // 1. Check Redis Cache
    const cachedStats = await redisClient.get(cacheKey);
    if (cachedStats) {
      return res.json(JSON.parse(cachedStats));
    }

    // 2. Database Aggregation
    const stats = await Pulse.aggregate([
      { $match: { teamId: new mongoose.Types.ObjectId(teamId) } },
      { $group: { _id: "$mood", count: { $sum: 1 } } },
      { $project: { mood: "$_id", count: 1, _id: 0 } }
    ]);

    // 3. Store in Redis for 30 minutes (1800 seconds)
    await redisClient.setEx(cacheKey, 1800, JSON.stringify(stats));

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};