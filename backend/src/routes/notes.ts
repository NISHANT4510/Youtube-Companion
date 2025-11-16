import express, { Router, Request, Response } from 'express';
import { Note } from '../models/Note';
import { Logger } from '../services/Logger';

const router = Router();

/**
 * GET /api/notes/video/:videoId
 * Get all notes for a video
 */
router.get('/video/:videoId', async (req: Request, res: Response) => {
  try {
    const { videoId } = req.params;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    const notes = await Note.find({ videoId, userId }).sort({ createdAt: -1 });

    await Logger.logEvent(userId, 'VIEW', 'NOTE', `Viewed notes for video ${videoId}`);

    return res.json(notes);
  } catch (error) {
    console.error('Error fetching notes:', error);
    return res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

/**
 * POST /api/notes
 * Create a new note for a video
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { videoId, content } = req.body;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    if (!videoId || !content) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const note = await Note.create({
      videoId,
      userId,
      content,
    });

    await Logger.logEvent(userId, 'CREATE', 'NOTE', `Created note for video ${videoId}`, {
      videoId,
      noteId: note._id,
    });

    return res.status(201).json(note);
  } catch (error) {
    console.error('Error creating note:', error);
    return res.status(500).json({ error: 'Failed to create note' });
  }
});

/**
 * PUT /api/notes/:noteId
 * Update a note
 */
router.put('/:noteId', async (req: Request, res: Response) => {
  try {
    const { noteId } = req.params;
    const { content } = req.body;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const note = await Note.findByIdAndUpdate(
      noteId,
      { content },
      { new: true }
    );

    await Logger.logEvent(userId, 'UPDATE', 'NOTE', `Updated note ${noteId}`, { noteId });

    return res.json(note);
  } catch (error) {
    console.error('Error updating note:', error);
    return res.status(500).json({ error: 'Failed to update note' });
  }
});

/**
 * DELETE /api/notes/:noteId
 * Delete a note
 */
router.delete('/:noteId', async (req: Request, res: Response) => {
  try {
    const { noteId } = req.params;
    const userId = req.headers['x-user-id'] as string || 'anonymous';

    const note = await Note.findByIdAndDelete(noteId);

    await Logger.logEvent(userId, 'DELETE', 'NOTE', `Deleted note ${noteId}`);

    return res.json({ message: 'Note deleted', note });
  } catch (error) {
    console.error('Error deleting note:', error);
    return res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
