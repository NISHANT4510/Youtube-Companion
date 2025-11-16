import express, { Router, Request, Response } from 'express';
import { Comment } from '../models/Comment';
import { Logger } from '../services/Logger';

const router = Router();

/**
 * GET /api/comments/video/:videoId
 * Get all comments for a video
 */
router.get('/video/:videoId', async (req: Request, res: Response) => {
  try {
    const { videoId } = req.params;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    const comments = await Comment.find({ videoId }).sort({ createdAt: -1 });

    await Logger.logEvent(userId, 'VIEW', 'COMMENT', `Viewed comments for video ${videoId}`);

    return res.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    return res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

/**
 * POST /api/comments
 * Create a new comment on a video
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { videoId, authorName, text } = req.body;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    if (!videoId || !authorName || !text) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // If user authorized, post comment to YouTube as well
    let youtubeId: string | undefined;
    try {
      const oauthClient = await (await import('../services/YouTubeService')).YouTubeService.getOAuthClientForUser(userId);
      if (oauthClient) {
        youtubeId = await (await import('../services/YouTubeService')).YouTubeService.postComment(videoId, text, oauthClient);
      }
    } catch (err) {
      console.warn('Failed to post comment to YouTube, continuing with DB-only comment', err);
    }

    const comment = await Comment.create({
      videoId,
      userId,
      authorName,
      text,
      youtubeId,
    });

    await Logger.logEvent(userId, 'COMMENT', 'COMMENT', `Posted comment on video ${videoId}`, {
      videoId,
      commentId: comment._id,
      youtubeId,
    });

    return res.status(201).json(comment);
  } catch (error) {
    console.error('Error creating comment:', error);
    return res.status(500).json({ error: 'Failed to create comment' });
  }
});

/**
 * POST /api/comments/:commentId/reply
 * Reply to a comment
 */
router.post('/:commentId/reply', async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const { authorName, text } = req.body;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    if (!authorName || !text) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Try to reply on YouTube if authorized
    let youtubeReplyId: string | undefined;
    try {
      const oauthClient = await (await import('../services/YouTubeService')).YouTubeService.getOAuthClientForUser(userId);
      if (oauthClient) {
        // If the parent comment has youtubeId, reply to it on YouTube
        const parent = await Comment.findById(commentId).exec();
        const parentYoutubeId = parent?.youtubeId;
        if (parentYoutubeId) {
          youtubeReplyId = await (await import('../services/YouTubeService')).YouTubeService.replyToComment(parentYoutubeId, text, oauthClient);
        }
      }
    } catch (err) {
      console.warn('Failed to post reply to YouTube, continuing with DB-only reply', err);
    }

    const comment = await Comment.findByIdAndUpdate(
      commentId,
      {
        $push: {
          replies: {
            userId,
            authorName,
            text,
            youtubeId: youtubeReplyId,
          },
        },
      },
      { new: true }
    );

    await Logger.logEvent(userId, 'REPLY', 'COMMENT', `Replied to comment ${commentId}`, {
      commentId,
      youtubeReplyId,
    });

    return res.status(201).json(comment);
  } catch (error) {
    console.error('Error adding reply:', error);
    return res.status(500).json({ error: 'Failed to add reply' });
  }
});

/**
 * DELETE /api/comments/:commentId
 * Delete a comment
 */
router.delete('/:commentId', async (req: Request, res: Response) => {
  try {
    const { commentId } = req.params;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    const comment = await Comment.findById(commentId).exec();
    if (!comment) return res.status(404).json({ error: 'Comment not found' });

    // If available, delete from YouTube as well
    try {
      const oauthClient = await (await import('../services/YouTubeService')).YouTubeService.getOAuthClientForUser(userId);
      if (oauthClient && comment.youtubeId) {
        await (await import('../services/YouTubeService')).YouTubeService.deleteComment(comment.youtubeId, oauthClient);
      }
    } catch (err) {
      console.warn('Failed to delete comment on YouTube, continuing with DB deletion', err);
    }

    const deleted = await Comment.findByIdAndDelete(commentId);

    await Logger.logEvent(userId, 'DELETE', 'COMMENT', `Deleted comment ${commentId}`, { commentId });

    return res.json({ message: 'Comment deleted', comment: deleted });
  } catch (error) {
    console.error('Error deleting comment:', error);
    return res.status(500).json({ error: 'Failed to delete comment' });
  }
});

/**
 * DELETE /api/comments/:commentId/reply/:replyId
 * Delete a reply from a comment
 */
router.delete('/:commentId/reply/:replyId', async (req: Request, res: Response) => {
  try {
    const { commentId, replyId } = req.params;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    const comment = await Comment.findByIdAndUpdate(
      commentId,
      {
        $pull: {
          replies: { _id: replyId },
        },
      },
      { new: true }
    );

    await Logger.logEvent(userId, 'DELETE', 'COMMENT', `Deleted reply ${replyId}`);

    return res.json({ message: 'Reply deleted', comment });
  } catch (error) {
    console.error('Error deleting reply:', error);
    return res.status(500).json({ error: 'Failed to delete reply' });
  }
});

export default router;
