import Pulse from '../models/Pulse.js';
import redisClient from '../config/redis.js'; // Import your Redis client

export const getMyHistory = async (req, res, next) => {
  try {
    const pulses = await Pulse.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(7)
      .lean();
    res.json(pulses);
  } catch (err) {
    next(err);
  }
};

export const submitPulse = async (req, res, next) => {
  try {
    const { teamId, mood, blockers, note, dayKey } = req.body;
    const userId = req.user._id;

    if (!teamId || !mood) {
      res.status(400);
      throw new Error('teamId and mood are required');
    }

    const pulse = await Pulse.create({
      userId,
      teamId,
      mood,
      blockers: blockers ?? '',
      note: note ?? '',
      dayKey: dayKey ?? new Date().toISOString().split('T')[0],
    });

    // --- GOOGLE SDE FEATURE: CACHE INVALIDATION ---
    // Whenever a new pulse is added, the cached team health and stats are no longer accurate.
    // We "evict" the cache so the admin gets fresh data on their next request.
    try {
      const cacheKeys = [`health:${teamId}`, `stats:${teamId}`];
      await Promise.all(cacheKeys.map(key => redisClient.del(key)));
      console.log(`Cache evicted for team: ${teamId}`);
    } catch (redisErr) {
      // We log the error but don't fail the request; the user's pulse is still saved.
      console.error('Redis Invalidation Error:', redisErr);
    }

    res.status(201).json(pulse);
  } catch (err) {
    if (err.code === 11000) {
      res.status(400);
      err.message = 'You have already submitted your pulse for today';
    }
    next(err);
  }
};