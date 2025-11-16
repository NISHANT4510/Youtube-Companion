import React, { useState, useEffect } from 'react';
import './App.css';
import VideoDetails from './components/VideoDetails';
import AuthButton from './components/AuthButton';
import Comments from './components/Comments';
import { videoAPI, commentAPI, noteAPI, eventAPI } from './services/api';

const App: React.FC = () => {
  const [videoId] = useState('dQw4w9WgXcQ'); // Example video ID
  const [video, setVideo] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'video' | 'comments' | 'notes' | 'events'>('video');
  const [loading, setLoading] = useState(true);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    // If redirected from OAuth callback with a userId, persist it
    try {
      const params = new URLSearchParams(window.location.search);
      const auth = params.get('auth');
      const userId = params.get('userId');
      if (auth === 'success' && userId) {
        localStorage.setItem('userId', userId);
        // remove params from URL
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (e) {}

    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [videoRes, commentsRes, notesRes, eventsRes] = await Promise.all([
        videoAPI.getVideoDetails(videoId),
        commentAPI.getComments(videoId),
        noteAPI.getNotes(videoId),
        eventAPI.getEvents(50),
      ]);
      
      setVideo(videoRes.data);
      setComments(commentsRes.data);
      setNotes(notesRes.data);
      setEvents(eventsRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditVideo = async (title: string, description: string) => {
    try {
      const res = await videoAPI.updateVideoMetadata(videoId, { title, description });
      setVideo(res.data);
      alert('Video updated successfully!');
    } catch (error) {
      console.error('Error updating video:', error);
      alert('Failed to update video');
    }
  };

  const handleAddComment = async (text: string, authorName: string) => {
    try {
      const res = await commentAPI.createComment({ videoId, text, authorName });
      setComments([res.data, ...comments]);
      alert('Comment posted!');
    } catch (error) {
      console.error('Error posting comment:', error);
      alert('Failed to post comment');
    }
  };

  const handleReplyToComment = async (commentId: string, text: string, authorName: string) => {
    try {
      const res = await commentAPI.replyToComment(commentId, { text, authorName });
      setComments(comments.map(c => c._id === commentId ? res.data : c));
      alert('Reply posted!');
    } catch (error) {
      console.error('Error posting reply:', error);
      alert('Failed to post reply');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await commentAPI.deleteComment(commentId);
        setComments(comments.filter(c => c._id !== commentId));
        alert('Comment deleted!');
      } catch (error) {
        console.error('Error deleting comment:', error);
        alert('Failed to delete comment');
      }
    }
  };

  const handleDeleteReply = async (commentId: string, replyId: string) => {
    if (window.confirm('Are you sure you want to delete this reply?')) {
      try {
        await commentAPI.deleteReply(commentId, replyId);
        setComments(comments.map(c => 
          c._id === commentId 
            ? { ...c, replies: c.replies.filter((r: any) => r._id !== replyId) }
            : c
        ));
        alert('Reply deleted!');
      } catch (error) {
        console.error('Error deleting reply:', error);
        alert('Failed to delete reply');
      }
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) return;
    
    try {
      const res = await noteAPI.createNote({ videoId, content: newNote });
      setNotes([res.data, ...notes]);
      setNewNote('');
      alert('Note added!');
    } catch (error) {
      console.error('Error adding note:', error);
      alert('Failed to add note');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await noteAPI.deleteNote(noteId);
        setNotes(notes.filter(n => n._id !== noteId));
        alert('Note deleted!');
      } catch (error) {
        console.error('Error deleting note:', error);
        alert('Failed to delete note');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1>🎬 YouTube Companion Dashboard</h1>
          <AuthButton />
        </div>
      </header>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'video' ? 'active' : ''}`}
          onClick={() => setActiveTab('video')}
        >
          Video Info
        </button>
        <button
          className={`tab ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => setActiveTab('comments')}
        >
          Comments
        </button>
        <button
          className={`tab ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notes
        </button>
        <button
          className={`tab ${activeTab === 'events' ? 'active' : ''}`}
          onClick={() => setActiveTab('events')}
        >
          Event Log
        </button>
      </div>

      <div className="content">
        {activeTab === 'video' && (
          <VideoDetails
            videoId={videoId}
            video={video}
            onEdit={handleEditVideo}
          />
        )}

        {activeTab === 'comments' && (
          <Comments
            videoId={videoId}
            comments={comments}
            onAddComment={handleAddComment}
            onReplyToComment={handleReplyToComment}
            onDeleteComment={handleDeleteComment}
            onDeleteReply={handleDeleteReply}
          />
        )}

        {activeTab === 'notes' && (
          <div className="notes-section">
            <h2>Video Notes</h2>
            <div className="add-note">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a note for improving the video..."
                className="textarea-field"
                rows={4}
              />
              <button onClick={handleAddNote} className="btn btn-primary">
                Add Note
              </button>
            </div>

            <div className="notes-list">
              {notes.length === 0 ? (
                <p>No notes yet</p>
              ) : (
                notes.map((note) => (
                  <div key={note._id} className="note">
                    <p>{note.content}</p>
                    <small>
                      {new Date(note.createdAt).toLocaleDateString()} {new Date(note.createdAt).toLocaleTimeString()}
                    </small>
                    <button
                      onClick={() => handleDeleteNote(note._id)}
                      className="btn btn-small btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'events' && (
          <div className="events-section">
            <h2>Event Log</h2>
            <div className="events-list">
              {events.length === 0 ? (
                <p>No events logged</p>
              ) : (
                events.map((event, index) => (
                  <div key={index} className="event">
                    <div className="event-header">
                      <strong>{event.eventType}</strong>
                      <span className="event-resource">{event.resource}</span>
                    </div>
                    <p>{event.action}</p>
                    <small>{new Date(event.createdAt).toLocaleString()}</small>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
