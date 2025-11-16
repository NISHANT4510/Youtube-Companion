import React, { useState } from 'react';

interface Comment {
  _id: string;
  text: string;
  authorName: string;
  replies: any[];
  createdAt: string;
}

interface CommentsProps {
  videoId: string;
  comments: Comment[];
  onAddComment: (text: string, authorName: string) => void;
  onReplyToComment: (commentId: string, text: string, authorName: string) => void;
  onDeleteComment: (commentId: string) => void;
  onDeleteReply: (commentId: string, replyId: string) => void;
}

const Comments: React.FC<CommentsProps> = ({
  videoId,
  comments,
  onAddComment,
  onReplyToComment,
  onDeleteComment,
  onDeleteReply,
}) => {
  const [newComment, setNewComment] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handlePostComment = () => {
    if (newComment.trim() && authorName.trim()) {
      onAddComment(newComment, authorName);
      setNewComment('');
      setAuthorName('');
    }
  };

  const handlePostReply = (commentId: string) => {
    if (replyText.trim() && authorName.trim()) {
      onReplyToComment(commentId, replyText, authorName);
      setReplyText('');
      setReplyingTo(null);
    }
  };

  return (
    <div className="comments-section">
      <h2>Comments</h2>

      <div className="add-comment">
        <input
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Your name"
          className="input-field"
        />
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          className="textarea-field"
          rows={3}
        />
        <button onClick={handlePostComment} className="btn btn-primary">
          Post Comment
        </button>
      </div>

      <div className="comments-list">
        {comments.length === 0 ? (
          <p>No comments yet</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="comment">
              <div className="comment-header">
                <strong>{comment.authorName}</strong>
                <span className="timestamp">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="comment-text">{comment.text}</p>

              <div className="comment-actions">
                <button
                  onClick={() => setReplyingTo(comment._id)}
                  className="btn btn-small"
                >
                  Reply
                </button>
                <button
                  onClick={() => onDeleteComment(comment._id)}
                  className="btn btn-small btn-danger"
                >
                  Delete
                </button>
              </div>

              {replyingTo === comment._id && (
                <div className="reply-form">
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name"
                    className="input-field"
                  />
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="textarea-field"
                    rows={2}
                  />
                  <button
                    onClick={() => handlePostReply(comment._id)}
                    className="btn btn-primary"
                  >
                    Post Reply
                  </button>
                  <button
                    onClick={() => setReplyingTo(null)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {comment.replies && comment.replies.length > 0 && (
                <div className="replies">
                  {comment.replies.map((reply, index) => (
                    <div key={index} className="reply">
                      <div className="reply-header">
                        <strong>{reply.authorName}</strong>
                      </div>
                      <p className="reply-text">{reply.text}</p>
                      <button
                        onClick={() => onDeleteReply(comment._id, reply._id)}
                        className="btn btn-small btn-danger"
                      >
                        Delete Reply
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Comments;
