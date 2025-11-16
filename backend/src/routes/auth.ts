import express, { Router, Request, Response } from 'express';
import { google } from 'googleapis';
import { User } from '../models/User';
import crypto from 'crypto';

const router = Router();

const clientId = process.env.YOUTUBE_CLIENT_ID;
const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
const redirectUri = process.env.YOUTUBE_REDIRECT_URI || `${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/youtube/callback`;

function createOAuth2Client() {
  return new google.auth.OAuth2(clientId, clientSecret, process.env.YOUTUBE_REDIRECT_URI);
}

/**
 * Start OAuth2 flow: create a userId state and redirect to Google's consent screen
 */
router.get('/youtube', async (req: Request, res: Response) => {
  try {
    if (!clientId || !clientSecret || !process.env.YOUTUBE_REDIRECT_URI) {
      return res.status(500).send('OAuth client not configured on server');
    }

    // Create a lightweight user id to track auth state
    const userId = crypto.randomBytes(12).toString('hex');
    await User.create({ userId });

    const oauth2Client = createOAuth2Client();
    const scopes = [
      'https://www.googleapis.com/auth/youtube.force-ssl',
      'https://www.googleapis.com/auth/youtube'
    ];

    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: scopes,
      state: userId,
    });

    return res.redirect(authUrl);
  } catch (error) {
    console.error('Error starting OAuth flow:', error);
    return res.status(500).send('Failed to start OAuth flow');
  }
});

/**
 * OAuth2 callback: exchange code for tokens and save them to the User record
 */
router.get('/youtube/callback', async (req: Request, res: Response) => {
  try {
    const { code, state } = req.query as any;
    const userId = state;

    if (!code || !userId) {
      return res.status(400).send('Missing code or state');
    }

    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    // Save tokens to user
    await User.findOneAndUpdate({ userId }, { google: tokens }, { new: true, upsert: true });

    // Redirect back to frontend with the generated userId so client can store it
    const frontend = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontend}?auth=success&userId=${userId}`);
  } catch (error) {
    console.error('OAuth callback error:', error);
    return res.status(500).send('OAuth callback failed');
  }
});

export default router;
