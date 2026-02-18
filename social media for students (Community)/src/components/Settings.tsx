import { useState } from 'react';
import { Bell, Lock, User as UserIcon, Globe, Moon, Shield, HelpCircle, LogOut } from 'lucide-react';
import { User } from '../App';

type SettingsProps = {
  currentUser: User;
};

export function Settings({ currentUser }: SettingsProps) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [commentNotifications, setCommentNotifications] = useState(true);
  const [likeNotifications, setLikeNotifications] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [privateAccount, setPrivateAccount] = useState(false);

  const settingsSections = [
    {
      title: 'Account Settings',
      icon: UserIcon,
      items: [
        {
          label: 'Edit Profile',
          description: 'Update your name, bio, and profile picture',
          action: () => console.log('Edit profile'),
        },
        {
          label: 'Change Password',
          description: 'Update your password to keep your account secure',
          action: () => console.log('Change password'),
        },
      ],
    },
    {
      title: 'Privacy & Security',
      icon: Shield,
      items: [
        {
          label: 'Private Account',
          description: 'Only approved followers can see your posts',
          toggle: privateAccount,
          onToggle: setPrivateAccount,
        },
        {
          label: 'Blocked Users',
          description: 'Manage users you have blocked',
          action: () => console.log('Blocked users'),
        },
      ],
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        {
          label: 'Enable Notifications',
          description: 'Receive all notifications',
          toggle: notificationsEnabled,
          onToggle: setNotificationsEnabled,
        },
        {
          label: 'Message Notifications',
          description: 'Get notified when you receive messages',
          toggle: messageNotifications,
          onToggle: setMessageNotifications,
          disabled: !notificationsEnabled,
        },
        {
          label: 'Comment Notifications',
          description: 'Get notified when someone comments on your posts',
          toggle: commentNotifications,
          onToggle: setCommentNotifications,
          disabled: !notificationsEnabled,
        },
        {
          label: 'Like Notifications',
          description: 'Get notified when someone likes your posts',
          toggle: likeNotifications,
          onToggle: setLikeNotifications,
          disabled: !notificationsEnabled,
        },
      ],
    },
    {
      title: 'Preferences',
      icon: Globe,
      items: [
        {
          label: 'Dark Mode',
          description: 'Use dark theme (coming soon)',
          toggle: darkMode,
          onToggle: setDarkMode,
        },
        {
          label: 'Language',
          description: 'Choose your preferred language',
          value: 'English',
          action: () => console.log('Change language'),
        },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Profile Overview */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4 mb-6">
          <img 
            src={currentUser.avatar} 
            alt={currentUser.name}
            className="w-20 h-20 rounded-full object-cover"
          />
          <div className="flex-1">
            <h2 className="text-xl mb-1">{currentUser.name}</h2>
            <p className="text-gray-500 mb-2">{currentUser.username}</p>
            <div className="flex gap-4 text-sm">
              <span className="text-gray-600">{currentUser.class}</span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-600">{currentUser.examTarget}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      {settingsSections.map((section) => (
        <div key={section.title} className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <section.icon className="w-5 h-5 text-gray-600" />
              <h3>{section.title}</h3>
            </div>
          </div>
          
          <div className="divide-y divide-gray-100">
            {section.items.map((item, index) => (
              <div key={index} className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="mb-1">{item.label}</p>
                    <p className="text-sm text-gray-500">{item.description}</p>
                    {item.value && (
                      <p className="text-sm text-blue-600 mt-2">{item.value}</p>
                    )}
                  </div>
                  
                  {item.toggle !== undefined && item.onToggle && (
                    <button
                      onClick={() => !item.disabled && item.onToggle(!item.toggle)}
                      disabled={item.disabled}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        item.toggle && !item.disabled ? 'bg-blue-600' : 'bg-gray-200'
                      } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          item.toggle ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  )}
                  
                  {item.action && (
                    <button
                      onClick={item.action}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Additional Options */}
      <div className="bg-white rounded-xl shadow-sm divide-y divide-gray-100">
        <button className="w-full p-6 flex items-center gap-3 hover:bg-gray-50 transition-colors">
          <HelpCircle className="w-5 h-5 text-gray-600" />
          <span>Help & Support</span>
        </button>
        <button className="w-full p-6 flex items-center gap-3 hover:bg-gray-50 transition-colors">
          <Lock className="w-5 h-5 text-gray-600" />
          <span>Terms & Privacy Policy</span>
        </button>
        <button className="w-full p-6 flex items-center gap-3 text-red-600 hover:bg-red-50 transition-colors">
          <LogOut className="w-5 h-5" />
          <span>Log Out</span>
        </button>
      </div>

      {/* App Info */}
      <div className="text-center text-sm text-gray-500 py-4">
        <p>StudyConnect v1.0.0</p>
        <p className="mt-1">Made with ❤️ for students worldwide</p>
      </div>
    </div>
  );
}
