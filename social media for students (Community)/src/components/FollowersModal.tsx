import { X } from 'lucide-react';
import { User } from '../App';

type FollowersModalProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  users: User[];
  currentUserId: string;
  onFollowToggle?: (userId: string) => void;
};

export function FollowersModal({ isOpen, onClose, title, users, currentUserId, onFollowToggle }: FollowersModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg lg:text-xl">{title}</h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto">
          {users.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {users.map((user) => (
                <div key={user.id} className="p-3 lg:p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 lg:gap-3 flex-1 min-w-0">
                      <img 
                        src={user.avatar} 
                        alt={user.name}
                        className="w-10 h-10 lg:w-12 lg:h-12 rounded-full object-cover flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm lg:text-base mb-0.5 truncate">{user.name}</p>
                        <p className="text-xs lg:text-sm text-gray-500 truncate">{user.username}</p>
                        <p className="text-xs text-gray-400 truncate">{user.class} • {user.examTarget}</p>
                      </div>
                    </div>
                    {user.id !== currentUserId && onFollowToggle && (
                      <button 
                        onClick={() => onFollowToggle(user.id)}
                        className="px-3 lg:px-4 py-1.5 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 text-xs lg:text-sm flex-shrink-0 ml-2"
                      >
                        Follow
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 lg:p-12 text-center text-gray-500">
              No {title.toLowerCase()} yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}