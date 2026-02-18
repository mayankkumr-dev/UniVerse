import { useState } from 'react';
import { ArrowLeft, Users, Send, Image as ImageIcon, Pin, TrendingUp, UserPlus, Check, X } from 'lucide-react';
import { StudyGroup, User, JoinRequest } from '../App';

type GroupDetailProps = {
  group: StudyGroup;
  currentUser: User;
  joinRequests: JoinRequest[];
  isAdmin: boolean;
  onBack: () => void;
  onToggleJoin: (groupId: string) => void;
  onApproveRequest: (requestId: string) => void;
  onRejectRequest: (requestId: string) => void;
  onRequestJoin: (groupId: string) => void;
};

type GroupPost = {
  id: string;
  user: User;
  content: string;
  image?: string;
  timestamp: Date;
  pinned?: boolean;
  likes: number;
};

export function GroupDetail({ group, currentUser, joinRequests, isAdmin, onBack, onToggleJoin, onApproveRequest, onRejectRequest, onRequestJoin }: GroupDetailProps) {
  const [activeTab, setActiveTab] = useState<'discussion' | 'resources' | 'members'>('discussion');
  const [newPostContent, setNewPostContent] = useState('');

  const [groupPosts] = useState<GroupPost[]>([
    {
      id: 'gp1',
      user: {
        id: '4',
        name: 'Amit Singh',
        username: '@amits',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
        bio: 'Class 12 | NEET Aspirant',
        class: 'Class 12',
        examTarget: 'NEET 2026',
        subjects: ['Physics', 'Chemistry', 'Biology'],
        location: 'Bangalore, India',
        followers: 412,
        following: 203,
      },
      content: '📌 Group Rules: Be respectful, help each other, share quality resources only. Let\'s make this a great learning community!',
      timestamp: new Date('2025-12-10T09:00:00'),
      pinned: true,
      likes: 156,
    },
    {
      id: 'gp2',
      user: {
        id: '3',
        name: 'Sneha Patel',
        username: '@snehap',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop',
        bio: 'Class 11 | Physics enthusiast',
        class: 'Class 11',
        examTarget: 'JEE 2027',
        subjects: ['Physics', 'Chemistry', 'Math'],
        location: 'Ahmedabad, India',
        followers: 289,
        following: 156,
      },
      content: 'Can someone explain the difference between Mitosis and Meiosis? I keep getting confused with the phases! 🧬',
      timestamp: new Date('2025-12-12T10:30:00'),
      likes: 23,
    },
    {
      id: 'gp3',
      user: {
        id: '2',
        name: 'Rahul Kumar',
        username: '@rahulk',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
        bio: 'Class 12 | JEE Aspirant',
        class: 'Class 12',
        examTarget: 'JEE 2026',
        subjects: ['Physics', 'Chemistry', 'Math'],
        location: 'Delhi, India',
        followers: 523,
        following: 234,
      },
      content: 'Sharing my handwritten notes on Cell Biology! Hope this helps everyone. Download link: bit.ly/cellbio-notes',
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&h=600&fit=crop',
      timestamp: new Date('2025-12-12T08:15:00'),
      likes: 89,
    },
  ]);

  const [groupMembers] = useState<User[]>([
    {
      id: '4',
      name: 'Amit Singh',
      username: '@amits',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
      bio: 'Class 12 | NEET Aspirant',
      class: 'Class 12',
      examTarget: 'NEET 2026',
      subjects: ['Physics', 'Chemistry', 'Biology'],
      location: 'Bangalore, India',
      followers: 412,
      following: 203,
    },
    {
      id: '3',
      name: 'Sneha Patel',
      username: '@snehap',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop',
      bio: 'Class 11 | Physics enthusiast',
      class: 'Class 11',
      examTarget: 'JEE 2027',
      subjects: ['Physics', 'Chemistry', 'Math'],
      location: 'Ahmedabad, India',
      followers: 289,
      following: 156,
    },
    {
      id: '2',
      name: 'Rahul Kumar',
      username: '@rahulk',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
      bio: 'Class 12 | JEE Aspirant',
      class: 'Class 12',
      examTarget: 'JEE 2026',
      subjects: ['Physics', 'Chemistry', 'Math'],
      location: 'Delhi, India',
      followers: 523,
      following: 234,
    },
    {
      id: '6',
      name: 'Meera Nair',
      username: '@meeran',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
      bio: 'Class 12 | NEET Aspirant',
      class: 'Class 12',
      examTarget: 'NEET 2026',
      subjects: ['Physics', 'Chemistry', 'Biology'],
      location: 'Kochi, India',
      followers: 234,
      following: 178,
    },
  ]);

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

  const handlePostMessage = () => {
    if (newPostContent.trim()) {
      // In a real app, this would post to the group
      console.log('Posting to group:', newPostContent);
      setNewPostContent('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-500 via-purple-600 to-pink-500" />
        
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-12 mb-4">
            <img 
              src={group.avatar} 
              alt={group.name}
              className="w-24 h-24 rounded-xl object-cover border-4 border-white shadow-lg"
            />
            <div className="flex gap-3">
              <button
                onClick={onBack}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              {group.joined ? (
                <button
                  onClick={() => onToggleJoin(group.id)}
                  className="px-6 py-2 rounded-lg border border-red-600 text-red-600 hover:bg-red-50"
                >
                  Leave Group
                </button>
              ) : group.requestStatus === 'pending' ? (
                <button
                  disabled
                  className="px-6 py-2 rounded-lg border border-yellow-600 text-yellow-600 bg-yellow-50 cursor-not-allowed"
                >
                  Request Pending
                </button>
              ) : group.requestStatus === 'rejected' ? (
                <button
                  disabled
                  className="px-6 py-2 rounded-lg border border-red-600 text-red-600 bg-red-50 cursor-not-allowed"
                >
                  Request Rejected
                </button>
              ) : (
                <button
                  onClick={() => onRequestJoin(group.id)}
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                >
                  Request to Join
                </button>
              )}
            </div>
          </div>

          <div className="mb-3">
            <h1 className="text-2xl mb-2">{group.name}</h1>
            <p className="text-gray-600 mb-3">{group.description}</p>
            <div className="flex gap-3">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                {group.subject}
              </span>
              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                {group.class}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{group.members.toLocaleString()} members</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              <span>Very Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('discussion')}
            className={`flex-1 px-6 py-4 ${
              activeTab === 'discussion'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            Discussion
          </button>
          <button
            onClick={() => setActiveTab('resources')}
            className={`flex-1 px-6 py-4 ${
              activeTab === 'resources'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            Resources
          </button>
          <button
            onClick={() => setActiveTab('members')}
            className={`flex-1 px-6 py-4 ${
              activeTab === 'members'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            Members
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'discussion' && (
        <div className="space-y-6">
          {/* Join Requests for Admins */}
          {isAdmin && joinRequests.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <UserPlus className="w-5 h-5 text-blue-600" />
                <h3>Join Requests ({joinRequests.length})</h3>
              </div>
              <div className="space-y-4">
                {joinRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <img 
                        src={request.user.avatar} 
                        alt={request.user.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div>
                        <p>{request.user.name}</p>
                        <p className="text-sm text-gray-600">
                          {request.user.class} • {request.user.examTarget}
                        </p>
                        <p className="text-xs text-gray-500">Requested {formatTimestamp(request.timestamp)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => onApproveRequest(request.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Approve
                      </button>
                      <button 
                        onClick={() => onRejectRequest(request.id)}
                        className="px-4 py-2 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 flex items-center gap-2"
                      >
                        <X className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Post Input */}
          {group.joined && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex gap-3">
                <img 
                  src={currentUser.avatar} 
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1">
                  <textarea
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Share with the group..."
                    className="w-full resize-none border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-blue-500"
                    rows={3}
                  />
                  <div className="flex items-center justify-between mt-3">
                    <button className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-50 text-gray-600">
                      <ImageIcon className="w-5 h-5" />
                      <span className="text-sm">Image</span>
                    </button>
                    <button
                      onClick={handlePostMessage}
                      disabled={!newPostContent.trim()}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Posts */}
          <div className="space-y-6">
            {groupPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                {post.pinned && (
                  <div className="px-6 py-2 bg-yellow-50 border-b border-yellow-100 flex items-center gap-2 text-sm text-yellow-800">
                    <Pin className="w-4 h-4" />
                    <span>Pinned Post</span>
                  </div>
                )}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <img 
                      src={post.user.avatar} 
                      alt={post.user.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <p>{post.user.name}</p>
                      <p className="text-sm text-gray-500">
                        {post.user.class} • {formatTimestamp(post.timestamp)}
                      </p>
                    </div>
                  </div>

                  <p className="mb-4">{post.content}</p>

                  {post.image && (
                    <img 
                      src={post.image} 
                      alt="Post content"
                      className="w-full rounded-lg object-cover max-h-[400px] mb-4"
                    />
                  )}

                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <button className="hover:text-blue-600">
                      👍 {post.likes}
                    </button>
                    <button className="hover:text-blue-600">
                      💬 Reply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="text-center py-12">
            <p className="text-gray-500 mb-2">Resource library coming soon!</p>
            <p className="text-sm text-gray-400">Shared PDFs, notes, and study materials will appear here</p>
          </div>
        </div>
      )}

      {activeTab === 'members' && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <p className="text-sm text-gray-600">
              {group.members.toLocaleString()} members in this group
            </p>
          </div>
          <div className="divide-y divide-gray-100">
            {groupMembers.map((member) => (
              <div key={member.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <img 
                      src={member.avatar} 
                      alt={member.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="mb-1">{member.name}</p>
                      <p className="text-sm text-gray-600">{member.class} • {member.examTarget}</p>
                      <p className="text-sm text-gray-500">{member.location}</p>
                    </div>
                  </div>
                  <button className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50">
                    Message
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}