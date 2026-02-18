import { useEffect, useState } from 'react';
import { X, MessageCircle, Heart, UserPlus, Users } from 'lucide-react';

export type ToastNotification = {
  id: string;
  type: 'message' | 'like' | 'comment' | 'follow' | 'group';
  title: string;
  message: string;
  avatar?: string;
  timestamp: Date;
};

type NotificationToastProps = {
  notifications: ToastNotification[];
  onDismiss: (id: string) => void;
};

export function NotificationToast({ notifications, onDismiss }: NotificationToastProps) {
  const [visible, setVisible] = useState<string[]>([]);

  useEffect(() => {
    notifications.forEach((notif) => {
      if (!visible.includes(notif.id)) {
        setVisible((prev) => [...prev, notif.id]);
        
        // Auto-dismiss after 5 seconds
        setTimeout(() => {
          handleDismiss(notif.id);
        }, 5000);
      }
    });
  }, [notifications]);

  const handleDismiss = (id: string) => {
    setVisible((prev) => prev.filter((nId) => nId !== id));
    setTimeout(() => {
      onDismiss(id);
    }, 300);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'message':
        return <MessageCircle className="w-5 h-5 text-blue-600" />;
      case 'like':
        return <Heart className="w-5 h-5 text-red-500" />;
      case 'comment':
        return <MessageCircle className="w-5 h-5 text-green-600" />;
      case 'follow':
        return <UserPlus className="w-5 h-5 text-purple-600" />;
      case 'group':
        return <Users className="w-5 h-5 text-orange-600" />;
      default:
        return <MessageCircle className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-3 max-w-sm w-full px-4">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`bg-white rounded-xl shadow-lg border border-gray-200 p-4 transform transition-all duration-300 ${
            visible.includes(notif.id)
              ? 'translate-x-0 opacity-100'
              : 'translate-x-full opacity-0'
          }`}
        >
          <div className="flex items-start gap-3">
            {notif.avatar ? (
              <img
                src={notif.avatar}
                alt=""
                className="w-12 h-12 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                {getIcon(notif.type)}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm mb-1">{notif.title}</p>
              <p className="text-xs text-gray-500 truncate">{notif.message}</p>
            </div>
            <button
              onClick={() => handleDismiss(notif.id)}
              className="p-1 hover:bg-gray-100 rounded-full flex-shrink-0"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
