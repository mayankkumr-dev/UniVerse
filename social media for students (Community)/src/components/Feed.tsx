import { PostCard } from './PostCard';
import { Post } from '../App';

type FeedProps = {
  posts: Post[];
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
};

export function Feed({ posts, onLike, onComment }: FeedProps) {
  return (
    <div className="space-y-6">
      {posts.length > 0 ? (
        posts.map((post) => (
          <PostCard 
            key={post.id} 
            post={post}
            onLike={onLike}
            onComment={onComment}
          />
        ))
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <p className="text-gray-500">No posts in your feed</p>
          <p className="text-sm text-gray-400 mt-2">Follow more students to see their posts</p>
        </div>
      )}
    </div>
  );
}