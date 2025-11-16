import { google } from 'googleapis';
import { Logger } from './Logger';
import { User } from '../models/User';

let youtube: any;

// Initialize YouTube API client only if API key is configured
if (process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_API_KEY !== 'your_youtube_api_key_here') {
  youtube = google.youtube({
    version: 'v3',
    auth: process.env.YOUTUBE_API_KEY,
  });
}

export class YouTubeService {
  /**
   * Get video details from YouTube API
   */
  static async getVideoDetails(videoId: string): Promise<any> {
    try {
      // Check if YouTube API is configured
      if (!youtube) {
        console.warn('YouTube API key not configured. Returning mock data for videoId:', videoId);
        return {
          videoId,
          title: `Video ${videoId}`,
          description: 'Mock video description - YouTube API key not configured',
          thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
          viewCount: 1000,
          likeCount: 50,
          commentCount: 10,
          publishedAt: new Date().toISOString(),
          isMock: true,
        };
      }

      const response = await youtube.videos.list({
        part: ['snippet', 'statistics'],
        id: [videoId],
      });

      if (response.data.items && response.data.items.length > 0) {
        const video = response.data.items[0];
        return {
          videoId,
          title: video.snippet?.title,
          description: video.snippet?.description,
          thumbnail: video.snippet?.thumbnails?.high?.url,
          viewCount: parseInt(video.statistics?.viewCount || '0'),
          likeCount: parseInt(video.statistics?.likeCount || '0'),
          commentCount: parseInt(video.statistics?.commentCount || '0'),
          publishedAt: video.snippet?.publishedAt,
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching video details:', error);
      throw error;
    }
  }

  /**
   * Update video title and description
   * Note: Requires OAuth with proper scopes
   */
  static async updateVideoMetadata(
    videoId: string,
    title: string,
    description: string,
    oauthClient: any
  ): Promise<boolean> {
    try {
      const youtubeAuth = google.youtube({
        version: 'v3',
        auth: oauthClient,
      });

      await youtubeAuth.videos.update({
        part: ['snippet'],
        requestBody: {
          id: videoId,
          snippet: {
            title,
            description,
          },
        },
      });

      return true;
    } catch (error) {
      console.error('Error updating video metadata:', error);
      throw error;
    }
  }

  /**
   * Post a comment on a video
   * Note: Requires OAuth with proper scopes
   */
  static async postComment(
    videoId: string,
    text: string,
    oauthClient: any
  ): Promise<string> {
    try {
      const youtubeAuth = google.youtube({
        version: 'v3',
        auth: oauthClient,
      });

      const response = await youtubeAuth.commentThreads.insert({
        part: ['snippet'],
        requestBody: {
          snippet: {
            videoId,
            topLevelComment: {
              snippet: {
                textOriginal: text,
              },
            },
          },
        },
      });

      return response.data.id || '';
    } catch (error) {
      console.error('Error posting comment:', error);
      throw error;
    }
  }

  /**
   * Reply to a comment thread
   * Note: Requires OAuth with proper scopes
   */
  static async replyToComment(
    parentId: string,
    text: string,
    oauthClient: any
  ): Promise<string> {
    try {
      const youtubeAuth = google.youtube({
        version: 'v3',
        auth: oauthClient,
      });

      const response = await youtubeAuth.comments.insert({
        part: ['snippet'],
        requestBody: {
          snippet: {
            parentId,
            textOriginal: text,
          },
        },
      });

      return response.data.id || '';
    } catch (error) {
      console.error('Error replying to comment:', error);
      throw error;
    }
  }

  /**
   * Delete a comment
   * Note: Requires OAuth with proper scopes
   */
  static async deleteComment(
    commentId: string,
    oauthClient: any
  ): Promise<boolean> {
    try {
      const youtubeAuth = google.youtube({
        version: 'v3',
        auth: oauthClient,
      });

      await youtubeAuth.comments.delete({
        id: commentId,
      });

      return true;
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  }

  /**
   * Get comments for a video
   */
  static async getComments(videoId: string): Promise<any[]> {
    try {
      // Check if YouTube API is configured
      if (!youtube) {
        console.warn('YouTube API key not configured. Returning empty comments for videoId:', videoId);
        return [];
      }

      const response = await youtube.commentThreads.list({
        part: ['snippet'],
        videoId,
        maxResults: 100,
        textFormat: 'plainText',
      });

      return response.data.items || [];
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  }
  
  /**
   * Build an OAuth2 client for a given userId if tokens are available
   */
  static async getOAuthClientForUser(userId: string): Promise<any | null> {
    try {
      if (!userId) return null;
      const user = await User.findOne({ userId }).exec();
      if (!user || !user.google) return null;

      const clientId = process.env.YOUTUBE_CLIENT_ID;
      const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
      const redirectUri = process.env.YOUTUBE_REDIRECT_URI;
      if (!clientId || !clientSecret || !redirectUri) return null;

      const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
      oauth2Client.setCredentials(user.google as any);
      return oauth2Client;
    } catch (error) {
      console.error('Error creating OAuth client for user:', error);
      return null;
    }
  }
}
