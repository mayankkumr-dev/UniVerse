import { User } from '../App';

interface RightSidebarProps {
  users: User[];
}

export function RightSidebar({ users }: RightSidebarProps) {
  const trendingTopics = [
    { tag: '#WebDevelopment', posts: '12.5K posts' },
    { tag: '#AI', posts: '45.2K posts' },
    { tag: '#Photography', posts: '8.9K posts' },
    { tag: '#TravelTuesday', posts: '22.1K posts' },
  ];

  return (
    <div className="space-y-4 sticky top-20">
      <div className="bg-white rounded-lg p-4">
        <div className="mb-4">Trending Topics</div>
        <div className="space-y-3">
          {trendingTopics.map((topic, index) => (
            <div key={index} className="hover:bg-gray-50 p-2 rounded-lg cursor-pointer transition-colors">
              <div className="text-indigo-600">{topic.tag}</div>
              <div className="text-gray-500">{topic.posts}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg p-4">
        <div className="mb-4">Suggested Friends</div>
        <div className="space-y-3">
          {users.map(user => (
            <div key={user.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img 
                  src={user.avatar} 
                  alt={user.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div>{user.name}</div>
                  <div className="text-gray-500">@{user.username}</div>
                </div>
              </div>
              <button className="px-4 py-1 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
