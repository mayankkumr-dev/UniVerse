import { Plus } from 'lucide-react';
import { User } from '../App';

export type Story = {
  id: string;
  user: User;
  image: string;
  timestamp: string;
  viewed: boolean;
};

type StoriesProps = {
  stories: Story[];
  currentUser: User;
  onViewStory: (story: Story) => void;
  onCreateStory: () => void;
};

export function Stories({ stories, currentUser, onViewStory, onCreateStory }: StoriesProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4 mb-6 overflow-hidden">
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {/* Create Story */}
        <button 
          onClick={onCreateStory}
          className="flex flex-col items-center gap-2 flex-shrink-0"
        >
          <div className="relative">
            <img 
              src={currentUser.avatar} 
              alt="Your story"
              className="w-16 h-16 lg:w-20 lg:h-20 rounded-full object-cover border-2 border-gray-300"
            />
            <div className="absolute bottom-0 right-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center border-2 border-white">
              <Plus className="w-4 h-4 text-white" />
            </div>
          </div>
          <span className="text-xs text-gray-600 max-w-[80px] truncate">Your Story</span>
        </button>

        {/* Other Stories */}
        {stories.map((story) => (
          <button 
            key={story.id}
            onClick={() => onViewStory(story)}
            className="flex flex-col items-center gap-2 flex-shrink-0"
          >
            <div className={`p-0.5 rounded-full ${story.viewed ? 'bg-gray-300' : 'bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600'}`}>
              <div className="bg-white p-0.5 rounded-full">
                <img 
                  src={story.user.avatar} 
                  alt={story.user.name}
                  className="w-16 h-16 lg:w-20 lg:h-20 rounded-full object-cover"
                />
              </div>
            </div>
            <span className="text-xs text-gray-600 max-w-[80px] truncate">{story.user.name.split(' ')[0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
