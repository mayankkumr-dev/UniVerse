import { Home, Search, Bell, MessageCircle, User } from 'lucide-react';
import { User as UserType } from '../App';

interface HeaderProps {
  currentUser: UserType;
}

export function Header({ currentUser }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <h1 className="text-indigo-600">SocialHub</h1>
            
            <div className="hidden md:flex items-center bg-gray-100 rounded-full px-4 py-2 w-64">
              <Search className="w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border-none outline-none ml-2 w-full"
              />
            </div>
          </div>
          
          <nav className="flex items-center gap-6">
            <button className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full transition-colors">
              <Home className="w-6 h-6" />
            </button>
            <button className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors relative">
              <Bell className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors relative">
              <MessageCircle className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="flex items-center gap-2 hover:bg-gray-100 p-2 rounded-full transition-colors">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover"
              />
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
