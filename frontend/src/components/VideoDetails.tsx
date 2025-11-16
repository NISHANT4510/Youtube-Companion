import React from 'react';

interface VideoDetailsProps {
  videoId: string;
  video: any;
  onEdit: (title: string, description: string) => void;
}

const VideoDetails: React.FC<VideoDetailsProps> = ({ videoId, video, onEdit }) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [title, setTitle] = React.useState(video?.title || '');
  const [description, setDescription] = React.useState(video?.description || '');

  const handleSave = () => {
    onEdit(title, description);
    setIsEditing(false);
  };

  if (!video) {
    return <div className="loading">Loading video details...</div>;
  }

  return (
    <div className="video-details">
      <img
        src={video.thumbnail}
        alt={video.title}
        className="video-thumbnail"
      />
      
      {isEditing ? (
        <div className="edit-form">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Video title"
            className="input-field"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Video description"
            className="textarea-field"
            rows={4}
          />
          <div className="button-group">
            <button onClick={handleSave} className="btn btn-primary">
              Save
            </button>
            <button onClick={() => setIsEditing(false)} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="video-info">
          <h1>{title}</h1>
          <p>{description}</p>
          <div className="stats">
            <span>👁️ Views: {video.viewCount?.toLocaleString()}</span>
            <span>👍 Likes: {video.likeCount?.toLocaleString()}</span>
            <span>💬 Comments: {video.commentCount?.toLocaleString()}</span>
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="btn btn-primary"
          >
            Edit Video Info
          </button>
        </div>
      )}
    </div>
  );
};

export default VideoDetails;
