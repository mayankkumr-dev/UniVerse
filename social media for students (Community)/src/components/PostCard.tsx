import { useState } from 'react';
import { Heart, MessageCircle, Share2, Bookmark, HelpCircle, BookOpen, Lightbulb } from 'lucide-react';
import { Post } from '../App';

type PostCardProps = {
  post: Post;
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
};

export function PostCard({ post, onLike, onComment }: PostCardProps) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleCommentSubmit = () => {
    if (commentText.trim()) {
      onComment(post.id, commentText);
      setCommentText('');
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes}m ago`;
    }
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getCategoryBadge = () => {
    switch (post.category) {
      case 'doubt':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
            <HelpCircle className="w-4 h-4" />
            Doubt
          </span>
        );
      case 'resource':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
            <BookOpen className="w-4 h-4" />
            Resource
          </span>
        );
      case 'tip':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">
            <Lightbulb className="w-4 h-4" />
            Study Tip
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Post Header */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3 mb-4">
          <img 
            src={post.user.avatar} 
            alt={post.user.name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div className="flex-1">
            <p>{post.user.name}</p>
            <p className="text-sm text-gray-500">
              {post.user.class} • {post.user.examTarget} • {formatTimestamp(post.timestamp)}
            </p>
          </div>
        </div>

        {/* Category Badge */}
        {getCategoryBadge() && (
          <div className="mb-3">
            {getCategoryBadge()}
          </div>
        )}

        {/* Post Content */}
        <p className="mb-4">{post.content}</p>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag) => (
              <span key={tag} className="text-sm text-blue-600 hover:underline cursor-pointer">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Post Image */}
      {post.image && (
        <img 
          src={post.image} 
          alt="Post content"
          className="w-full object-cover max-h-[500px]"
        />
      )}

      {/* Post Actions */}
      <div className="p-6 pt-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-6">
            <button
              onClick={() => onLike(post.id)}
              className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
            >
              <Heart 
                className={`w-6 h-6 ${post.likedByCurrentUser ? 'fill-red-600 text-red-600' : ''}`}
              />
              <span className="text-sm">{post.likes}</span>
            </button>
            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <MessageCircle className="w-6 h-6" />
              <span className="text-sm">{post.comments.length}</span>
            </button>
            <button className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors">
              <Share2 className="w-6 h-6" />
            </button>
          </div>
          <button className="text-gray-600 hover:text-blue-600 transition-colors">
            <Bookmark className="w-6 h-6" />
          </button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            {/* Comment Input */}
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCommentSubmit()}
                placeholder="Write your answer or comment..."
                className="flex-1 px-4 py-2 border border-gray-200 rounded-full outline-none focus:border-blue-500"
              />
              <button
                onClick={handleCommentSubmit}
                disabled={!commentText.trim()}
                className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Post
              </button>
            </div>

            {/* Comments List */}
            <div className="space-y-4">
              {post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <img 
                    src={comment.user.avatar} 
                    alt={comment.user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div className="flex-1 bg-gray-50 rounded-lg px-4 py-2">
                    <p className="text-sm">{comment.user.name}</p>
                    <p className="text-sm mt-1">{comment.content}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatTimestamp(comment.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}