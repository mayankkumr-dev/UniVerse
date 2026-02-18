import { Heart, MessageCircle, UserPlus, Mail, Users } from 'lucide-react';
import { Notification } from '../App';

type NotificationsProps = {
  notifications: Notification[];
  onMarkAsRead: (notificationId: string) => void;
};

export function Notifications({ notifications, onMarkAsRead }: NotificationsProps) {
  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes} minutes ago`;
    }
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  };

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'like':
        return <Heart className="w-5 h-5 text-red-600" />;
      case 'comment':
        return <MessageCircle className="w-5 h-5 text-blue-600" />;
      case 'follow':
        return <UserPlus className="w-5 h-5 text-green-600" />;
      case 'message':
        return <Mail className="w-5 h-5 text-purple-600" />;
      case 'group':
        return <Users className="w-5 h-5 text-orange-600" />;
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read);
  const readNotifications = notifications.filter(n => n.read);

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl">Notifications</h2>
        {unreadNotifications.length > 0 && (
          <p className="text-sm text-gray-500 mt-1">
            {unreadNotifications.length} new notification{unreadNotifications.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      <div className="divide-y divide-gray-100">
        {/* Unread Notifications */}
        {unreadNotifications.length > 0 && (
          <div>
            <div className="px-6 py-3 bg-blue-50">
              <p className="text-sm text-blue-600">New</p>
            </div>
            {unreadNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => onMarkAsRead(notification.id)}
                className="p-6 hover:bg-gray-50 transition-colors cursor-pointer bg-blue-50/30"
              >
                <div className="flex gap-4">
                  <img 
                    src={notification.user.avatar} 
                    alt={notification.user.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getIcon(notification.type)}
                        <p>
                          <span className="font-medium">{notification.user.name}</span>{' '}
                          <span className="text-gray-600">{notification.content}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">{formatTimestamp(notification.timestamp)}</p>
                      <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Read Notifications */}
        {readNotifications.length > 0 && (
          <div>
            {unreadNotifications.length > 0 && (
              <div className="px-6 py-3 bg-gray-50">
                <p className="text-sm text-gray-600">Earlier</p>
              </div>
            )}
            {readNotifications.map((notification) => (
              <div
                key={notification.id}
                className="p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex gap-4">
                  <img 
                    src={notification.user.avatar} 
                    alt={notification.user.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-start gap-2 mb-2">
                      {getIcon(notification.type)}
                      <p>
                        <span className="font-medium">{notification.user.name}</span>{' '}
                        <span className="text-gray-600">{notification.content}</span>
                      </p>
                    </div>
                    <p className="text-sm text-gray-500">{formatTimestamp(notification.timestamp)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {notifications.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-gray-500">No notifications yet</p>
            <p className="text-sm text-gray-400 mt-2">When you get notifications, they'll appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
