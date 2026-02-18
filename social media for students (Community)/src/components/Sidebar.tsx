import { Home, User, Bell, Mail, Settings as SettingsIcon, Users, BookOpen } from 'lucide-react';
import { User as UserType } from '../App';

type SidebarProps = {
  currentUser: UserType;
  currentView: 'feed' | 'profile' | 'messages' | 'notifications' | 'settings' | 'groups';
  onViewChange: (view: 'feed' | 'profile' | 'messages' | 'notifications' | 'settings' | 'groups') => void;
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
};

export function Sidebar({ currentUser, currentView, onViewChange, unreadMessagesCount, unreadNotificationsCount }: SidebarProps) {
  const menuItems = [
    { icon: Home, label: 'Feed', view: 'feed' as const, badge: 0 },
    { icon: Users, label: 'Study Groups', view: 'groups' as const, badge: 0 },
    { icon: Bell, label: 'Notifications', view: 'notifications' as const, badge: unreadNotificationsCount },
    { icon: Mail, label: 'Messages', view: 'messages' as const, badge: unreadMessagesCount },
    { icon: User, label: 'Profile', view: 'profile' as const, badge: 0 },
    { icon: SettingsIcon, label: 'Settings', view: 'settings' as const, badge: 0 },
  ];

  return (
    <div className="sticky top-6">
      <div className="bg-white rounded-xl p-6 shadow-sm">
        {/* Logo/Brand */}
        <div className="flex items-center gap-2 mb-8 pb-6 border-b border-gray-100">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg">StudyConnect</h2>
            <p className="text-xs text-gray-500">Learn Together</p>
          </div>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name}
            className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-200"
          />
          <div className="flex-1 min-w-0">
            <p className="truncate">{currentUser.name}</p>
            <p className="text-xs text-gray-500 truncate">{currentUser.class}</p>
          </div>
        </div>
        
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.label}
              onClick={() => onViewChange(item.view)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-colors relative ${
                currentView === item.view 
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                  : 'hover:bg-gray-50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className={`ml-auto text-xs px-2 py-1 rounded-full ${
                  currentView === item.view 
                    ? 'bg-white text-blue-600' 
                    : 'bg-red-600 text-white'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Exam Target Badge */}
        <div className="mt-6 pt-6 border-t border-gray-100">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Target Exam</p>
            <p className="text-sm">{currentUser.examTarget}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
