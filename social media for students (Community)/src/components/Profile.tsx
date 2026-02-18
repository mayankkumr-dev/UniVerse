import { MapPin, Award, Calendar, BookOpen } from 'lucide-react';
import { User, Post } from '../App';
import { PostCard } from './PostCard';
import { useState } from 'react';
import { FollowersModal } from './FollowersModal';
import { EditProfileModal } from './EditProfileModal';

type ProfileProps = {
  user: User;
  posts: Post[];
  followers: User[];
  following: User[];
  onLike: (postId: string) => void;
  onComment: (postId: string, content: string) => void;
  onUpdateProfile: (updatedData: Partial<User>) => void;
};

export function Profile({ user, posts, followers, following, onLike, onComment, onUpdateProfile }: ProfileProps) {
  const [isFollowersModalOpen, setFollowersModalOpen] = useState(false);
  const [isFollowingModalOpen, setFollowingModalOpen] = useState(false);
  const [isEditProfileModalOpen, setEditProfileModalOpen] = useState(false);

  return (
    <div className="pb-20 lg:pb-0">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
        {/* Cover Photo */}
        <div className="h-32 lg:h-48 bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500" />
        
        {/* Profile Info */}
        <div className="px-4 lg:px-8 pb-6 lg:pb-8">
          <div className="flex items-end justify-between -mt-12 lg:-mt-16 mb-4 lg:mb-6">
            <img 
              src={user.avatar} 
              alt={user.name}
              className="w-20 h-20 lg:w-32 lg:h-32 rounded-full object-cover border-4 border-white shadow-lg"
            />
            <button 
              onClick={() => setEditProfileModalOpen(true)}
              className="px-4 lg:px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 text-sm lg:text-base"
            >
              Edit Profile
            </button>
          </div>

          <div className="mb-3 lg:mb-4">
            <h1 className="text-xl lg:text-2xl mb-1">{user.name}</h1>
            <p className="text-gray-500 text-sm lg:text-base">{user.username}</p>
          </div>

          <p className="mb-3 lg:mb-4 text-sm lg:text-base">{user.bio}</p>

          <div className="grid grid-cols-2 gap-3 lg:gap-4 mb-3 lg:mb-4">
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-600">
              <Award className="w-3 h-3 lg:w-4 lg:h-4 text-blue-600" />
              <span>{user.class}</span>
            </div>
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-600">
              <BookOpen className="w-3 h-3 lg:w-4 lg:h-4 text-purple-600" />
              <span>{user.examTarget}</span>
            </div>
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-600">
              <MapPin className="w-3 h-3 lg:w-4 lg:h-4 text-green-600" />
              <span>{user.location}</span>
            </div>
            <div className="flex items-center gap-2 text-xs lg:text-sm text-gray-600">
              <Calendar className="w-3 h-3 lg:w-4 lg:h-4 text-orange-600" />
              <span>Joined March 2024</span>
            </div>
          </div>

          <div className="flex gap-2 mb-3 lg:mb-4 flex-wrap">
            {user.subjects.map((subject) => (
              <span key={subject} className="px-2 lg:px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs lg:text-sm">
                {subject}
              </span>
            ))}
          </div>

          <div className="flex gap-4 lg:gap-6">
            <button 
              onClick={() => setFollowingModalOpen(true)}
              className="hover:underline cursor-pointer text-sm lg:text-base"
            >
              <span className="mr-1">{user.following}</span>
              <span className="text-gray-500">Following</span>
            </button>
            <button 
              onClick={() => setFollowersModalOpen(true)}
              className="hover:underline cursor-pointer text-sm lg:text-base"
            >
              <span className="mr-1">{user.followers}</span>
              <span className="text-gray-500">Followers</span>
            </button>
          </div>
        </div>
      </div>

      {/* Profile Tabs */}
      <div className="bg-white rounded-xl shadow-sm mb-6">
        <div className="flex border-b border-gray-200">
          <button className="flex-1 px-3 lg:px-6 py-3 lg:py-4 border-b-2 border-blue-600 text-blue-600 text-sm lg:text-base">
            Posts
          </button>
          <button className="flex-1 px-3 lg:px-6 py-3 lg:py-4 text-gray-500 hover:bg-gray-50 text-sm lg:text-base">
            Doubts Solved
          </button>
          <button className="flex-1 px-3 lg:px-6 py-3 lg:py-4 text-gray-500 hover:bg-gray-50 text-sm lg:text-base">
            Resources
          </button>
        </div>
      </div>

      {/* User Posts */}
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
            <p className="text-gray-500">No posts yet</p>
            <p className="text-sm text-gray-400 mt-2">Share your first doubt, resource, or study tip!</p>
          </div>
        )}
      </div>

      {/* Modals */}
      <FollowersModal 
        isOpen={isFollowersModalOpen} 
        onClose={() => setFollowersModalOpen(false)} 
        title="Followers"
        users={followers}
        currentUserId={user.id}
      />
      <FollowersModal 
        isOpen={isFollowingModalOpen} 
        onClose={() => setFollowingModalOpen(false)} 
        title="Following"
        users={following}
        currentUserId={user.id}
      />
      <EditProfileModal 
        isOpen={isEditProfileModalOpen} 
        onClose={() => setEditProfileModalOpen(false)} 
        user={user} 
        onSave={onUpdateProfile} 
      />
    </div>
  );
}