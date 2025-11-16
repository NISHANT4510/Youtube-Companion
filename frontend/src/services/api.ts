import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    // x-user-id is set dynamically from localStorage via interceptor
  },
});

// Attach user id header dynamically so it can change after OAuth
api.interceptors.request.use((config) => {
  try {
    const userId = localStorage.getItem('userId');
    if (userId) {
      config.headers = config.headers || {};
      (config.headers as any)['x-user-id'] = userId;
    }
  } catch (e) {
    // ignore
  }
  return config;
});

// Video endpoints
export const videoAPI = {
  getVideoDetails: (videoId: string) => api.get(`/videos/${videoId}`),
  updateVideoMetadata: (videoId: string, data: any) => api.put(`/videos/${videoId}`, data),
};

// Comment endpoints
export const commentAPI = {
  getComments: (videoId: string) => api.get(`/comments/video/${videoId}`),
  createComment: (data: any) => api.post('/comments', data),
  replyToComment: (commentId: string, data: any) => api.post(`/comments/${commentId}/reply`, data),
  deleteComment: (commentId: string) => api.delete(`/comments/${commentId}`),
  deleteReply: (commentId: string, replyId: string) => api.delete(`/comments/${commentId}/reply/${replyId}`),
};

// Note endpoints
export const noteAPI = {
  getNotes: (videoId: string) => api.get(`/notes/video/${videoId}`),
  createNote: (data: any) => api.post('/notes', data),
  updateNote: (noteId: string, data: any) => api.put(`/notes/${noteId}`, data),
  deleteNote: (noteId: string) => api.delete(`/notes/${noteId}`),
};

// Event log endpoints
export const eventAPI = {
  getEvents: (limit?: number) => api.get('/events', { params: { limit } }),
};
