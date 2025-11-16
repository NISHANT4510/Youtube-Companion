import express, { Router, Request, Response } from 'express';
import { Video } from '../models/Video';
import { YouTubeService } from '../services/YouTubeService';
import { Logger } from '../services/Logger';

const router = Router();

/**
 * GET /api/videos/:videoId
 * Fetch video details from YouTube and return stored data
 */
router.get('/:videoId', async (req: Request, res: Response) => {
  try {
    const { videoId } = req.params;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    // Try to get from our database first
    let video = await Video.findOne({ videoId });

    // If not in DB or data might be stale, fetch from YouTube
    if (!video) {
      const youtubeData = await YouTubeService.getVideoDetails(videoId);
      if (!youtubeData) {
        return res.status(404).json({ error: 'Video not found' });
      }

      video = await Video.create({
        userId,
        ...youtubeData,
      });
    }

    await Logger.logEvent(userId, 'VIEW', 'VIDEO', `Viewed video ${videoId}`, { videoId });

    return res.json(video);
  } catch (error) {
    console.error('Error fetching video:', error);
    return res.status(500).json({ error: 'Failed to fetch video' });
  }
});

/**
 * PUT /api/videos/:videoId
 * Update video title and description
 */
router.put('/:videoId', async (req: Request, res: Response) => {
  try {
    const { videoId } = req.params;
    const { title, description } = req.body;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    // In a real app, you'd need OAuth token here
    // const oauthClient = req.session?.oauthClient;
    // await YouTubeService.updateVideoMetadata(videoId, title, description, oauthClient);

    // If the user has authorized the app, try to update metadata on YouTube
    try {
      const oauthClient = await YouTubeService.getOAuthClientForUser(userId);
      if (oauthClient) {
        await YouTubeService.updateVideoMetadata(videoId, title, description, oauthClient);
      }
    } catch (err) {
      console.warn('Could not update metadata on YouTube, continuing to update DB only', err);
    }

    const video = await Video.findOneAndUpdate(
      { videoId },
      { title, description },
      { new: true }
    );

    await Logger.logEvent(userId, 'UPDATE', 'VIDEO', `Updated video ${videoId}`, {
      videoId,
      title,
      description,
    });

    return res.json(video);
  } catch (error) {
    console.error('Error updating video:', error);
    return res.status(500).json({ error: 'Failed to update video' });
  }
});

export default router;
