import express, { Router, Request, Response } from 'express';
import { Logger } from '../services/Logger';

const router = Router();

/**
 * GET /api/events
 * Get event logs for a user
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string || 'anonymous';
    const limit = parseInt(req.query.limit as string) || 50;

    const logs = await Logger.getEventLogs(userId, limit);

    res.json(logs);
  } catch (error) {
    console.error('Error fetching event logs:', error);
    res.status(500).json({ error: 'Failed to fetch event logs' });
  }
});

export default router;
