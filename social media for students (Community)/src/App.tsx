import { useState } from 'react';
import { Feed } from './components/Feed';
import { Sidebar } from './components/Sidebar';
import { CreatePost } from './components/CreatePost';
import { Profile } from './components/Profile';
import { Messages } from './components/Messages';
import { Notifications } from './components/Notifications';
import { Settings } from './components/Settings';
import { StudyGroups } from './components/StudyGroups';
import { Stories, Story } from './components/Stories';
import { StoryViewer } from './components/StoryViewer';
import { NotificationToast, ToastNotification } from './components/NotificationToast';

export type User = {
  id: string;
  name: string;
  username: string;
  avatar: string;
  bio: string;
  class: string;
  examTarget: string;
  subjects: string[];
  location: string;
  followers: number;
  following: number;
};

export type Post = {
  id: string;
  user: User;
  content: string;
  image?: string;
  tags: string[];
  category: 'doubt' | 'resource' | 'tip' | 'general';
  likes: number;
  comments: Comment[];
  timestamp: Date;
  likedByCurrentUser: boolean;
};

export type Comment = {
  id: string;
  user: User;
  content: string;
  timestamp: Date;
};

export type Message = {
  id: string;
  sender: User;
  content: string;
  timestamp: Date;
  read: boolean;
};

export type Conversation = {
  id: string;
  user: User;
  messages: Message[];
  lastMessage: Message;
  unreadCount: number;
};

export type Notification = {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'message' | 'group';
  user: User;
  content: string;
  timestamp: Date;
  read: boolean;
  postId?: string;
};

export type StudyGroup = {
  id: string;
  name: string;
  description: string;
  subject: string;
  class: string;
  members: number;
  avatar: string;
  joined: boolean;
  adminId: string;
  requestStatus?: 'pending' | 'approved' | 'rejected' | null;
};

export type JoinRequest = {
  id: string;
  groupId: string;
  user: User;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: Date;
};

export default function App() {
  const [currentView, setCurrentView] = useState<'feed' | 'profile' | 'messages' | 'notifications' | 'settings' | 'groups'>('feed');
  
  const [currentUser, setCurrentUser] = useState<User>({
    id: '1',
    name: 'Priya Sharma',
    username: '@priyasharma',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    bio: 'Class 12 | NEET Aspirant 2026 | PCB Student 📚',
    class: 'Class 12',
    examTarget: 'NEET 2026',
    subjects: ['Physics', 'Chemistry', 'Biology'],
    location: 'Mumbai, India',
    followers: 342,
    following: 189,
  });

  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 'n1',
      type: 'comment',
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
      content: 'commented on your doubt: "Great question! Here\'s how to solve it..."',
      timestamp: new Date('2025-12-12T11:30:00'),
      read: false,
    },
    {
      id: 'n2',
      type: 'like',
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
      content: 'liked your study tip',
      timestamp: new Date('2025-12-12T10:15:00'),
      read: false,
    },
    {
      id: 'n3',
      type: 'group',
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
      content: 'invited you to join "NEET Biology Master Group"',
      timestamp: new Date('2025-12-12T09:00:00'),
      read: true,
    },
  ]);

  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: 'conv1',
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
      messages: [
        {
          id: 'm1',
          sender: {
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
          content: 'Hey! Did you solve that thermodynamics problem?',
          timestamp: new Date('2025-12-12T11:00:00'),
          read: false,
        },
        {
          id: 'm2',
          sender: currentUser,
          content: 'Not yet, I\'m still working on it. Any hints?',
          timestamp: new Date('2025-12-12T11:05:00'),
          read: true,
        },
        {
          id: 'm3',
          sender: {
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
          content: 'Sure! Try using the first law of thermodynamics and consider it as an adiabatic process.',
          timestamp: new Date('2025-12-12T11:30:00'),
          read: false,
        },
      ],
      lastMessage: {
        id: 'm3',
        sender: {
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
        content: 'Sure! Try using the first law of thermodynamics and consider it as an adiabatic process.',
        timestamp: new Date('2025-12-12T11:30:00'),
        read: false,
      },
      unreadCount: 2,
    },
    {
      id: 'conv2',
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
      messages: [
        {
          id: 'm4',
          sender: {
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
          content: 'Thanks for sharing those organic chemistry notes!',
          timestamp: new Date('2025-12-12T09:00:00'),
          read: true,
        },
      ],
      lastMessage: {
        id: 'm4',
        sender: {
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
        content: 'Thanks for sharing those organic chemistry notes!',
        timestamp: new Date('2025-12-12T09:00:00'),
        read: true,
      },
      unreadCount: 0,
    },
  ]);

  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      user: {
        id: '2',
        name: 'Rahul Kumar',
        username: '@rahulk',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop',
        bio: 'Class 12 | JEE Aspirant 2026 | PCM Student 🎯',
        class: 'Class 12',
        examTarget: 'JEE 2026',
        subjects: ['Physics', 'Chemistry', 'Math'],
        location: 'Delhi, India',
        followers: 523,
        following: 234,
      },
      content: 'Doubt: Can someone explain the difference between heat and temperature? I keep getting confused during thermodynamics problems! 🤔',
      tags: ['Physics', 'Thermodynamics', 'Doubt'],
      category: 'doubt',
      likes: 23,
      comments: [
        {
          id: 'c1',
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
          content: 'Heat is energy transfer, temperature is a measure of average kinetic energy! Think of it this way - you can add heat to increase temperature.',
          timestamp: new Date('2025-12-12T10:30:00'),
        },
      ],
      timestamp: new Date('2025-12-12T09:15:00'),
      likedByCurrentUser: false,
    },
    {
      id: '2',
      user: {
        id: '4',
        name: 'Amit Singh',
        username: '@amits',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
        bio: 'Class 12 | NEET Aspirant 2026 | PCB Student 💉',
        class: 'Class 12',
        examTarget: 'NEET 2026',
        subjects: ['Physics', 'Chemistry', 'Biology'],
        location: 'Bangalore, India',
        followers: 412,
        following: 203,
      },
      content: '📚 Study Tip: For memorizing the Krebs cycle, I created a story connecting all the steps! Increased my retention by 80%. Anyone wants the technique?',
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&h=600&fit=crop',
      tags: ['Biology', 'Study Tips', 'NEET'],
      category: 'tip',
      likes: 156,
      comments: [],
      timestamp: new Date('2025-12-12T08:45:00'),
      likedByCurrentUser: true,
    },
    {
      id: '3',
      user: {
        id: '5',
        name: 'Aisha Khan',
        username: '@aishak',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
        bio: 'Class 10 | CBSE Board 2026',
        class: 'Class 10',
        examTarget: 'CBSE Board 2026',
        subjects: ['Math', 'Science', 'English'],
        location: 'Hyderabad, India',
        followers: 178,
        following: 145,
      },
      content: '📖 FREE Resource Alert! Sharing my handmade notes on Quadratic Equations with solved examples. Link in comments! Help others by sharing 🙏',
      tags: ['Math', 'Class 10', 'Notes'],
      category: 'resource',
      likes: 89,
      comments: [
        {
          id: 'c2',
          user: currentUser,
          content: 'This is really helpful! Thank you for sharing 🙏',
          timestamp: new Date('2025-12-12T07:20:00'),
        },
      ],
      timestamp: new Date('2025-12-12T07:00:00'),
      likedByCurrentUser: false,
    },
  ]);

  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([
    {
      id: 'g1',
      name: 'NEET 2026 Biology Masterclass',
      description: 'Daily discussions, doubt solving, and NCERT coverage for NEET Biology',
      subject: 'Biology',
      class: 'Class 12',
      members: 2847,
      avatar: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=150&h=150&fit=crop',
      joined: true,
      adminId: '4',
    },
    {
      id: 'g2',
      name: 'JEE Physics Problem Solvers',
      description: 'Tough physics problems discussion and concept clarity',
      subject: 'Physics',
      class: 'Class 11-12',
      members: 3421,
      avatar: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=150&h=150&fit=crop',
      joined: true,
      adminId: '2',
    },
    {
      id: 'g3',
      name: 'Organic Chemistry Simplified',
      description: 'Making organic chemistry easy for JEE & NEET students',
      subject: 'Chemistry',
      class: 'Class 12',
      members: 1923,
      avatar: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=150&h=150&fit=crop',
      joined: false,
      adminId: '3',
    },
    {
      id: 'g4',
      name: 'Class 10 Math Warriors',
      description: 'Board exam preparation and concept mastery',
      subject: 'Mathematics',
      class: 'Class 10',
      members: 1567,
      avatar: 'https://images.unsplash.com/photo-1509228627152-72ae9ae6848d?w=150&h=150&fit=crop',
      joined: false,
      adminId: '5',
    },
  ]);

  const [selectedGroup, setSelectedGroup] = useState<StudyGroup | null>(null);

  // Stories state
  const [stories] = useState<Story[]>([
    {
      id: 's1',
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
      image: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1080&h=1920&fit=crop',
      timestamp: '2025-12-15T10:30:00',
      viewed: false,
    },
    {
      id: 's2',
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
      image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1080&h=1920&fit=crop',
      timestamp: '2025-12-15T09:00:00',
      viewed: true,
    },
    {
      id: 's3',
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
      image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1080&h=1920&fit=crop',
      timestamp: '2025-12-15T08:00:00',
      viewed: false,
    },
  ]);

  const [viewingStory, setViewingStory] = useState<number | null>(null);
  const [toastNotifications, setToastNotifications] = useState<ToastNotification[]>([]);

  // Followers and Following data
  const [followers] = useState<User[]>([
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
  ]);

  const [following] = useState<User[]>([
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
      id: '5',
      name: 'Aisha Khan',
      username: '@aishak',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop',
      bio: 'Class 10 | CBSE Board 2026',
      class: 'Class 10',
      examTarget: 'CBSE Board 2026',
      subjects: ['Math', 'Science', 'English'],
      location: 'Hyderabad, India',
      followers: 178,
      following: 145,
    },
  ]);

  // Join requests state
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([
    {
      id: 'jr1',
      groupId: 'g1',
      user: {
        id: '6',
        name: 'Karan Mehta',
        username: '@karanm',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop',
        bio: 'Class 12 | NEET Aspirant',
        class: 'Class 12',
        examTarget: 'NEET 2026',
        subjects: ['Physics', 'Chemistry', 'Biology'],
        location: 'Pune, India',
        followers: 156,
        following: 98,
      },
      status: 'pending',
      timestamp: new Date('2025-12-12T10:00:00'),
    },
  ]);

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          likes: post.likedByCurrentUser ? post.likes - 1 : post.likes + 1,
          likedByCurrentUser: !post.likedByCurrentUser,
        };
      }
      return post;
    }));
  };

  const handleComment = (postId: string, content: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const newComment: Comment = {
          id: `c${Date.now()}`,
          user: currentUser,
          content,
          timestamp: new Date(),
        };
        return {
          ...post,
          comments: [...post.comments, newComment],
        };
      }
      return post;
    }));
  };

  const handleCreatePost = (content: string, category: 'doubt' | 'resource' | 'tip' | 'general', tags: string[], image?: string) => {
    const newPost: Post = {
      id: `p${Date.now()}`,
      user: currentUser,
      content,
      image,
      tags,
      category,
      likes: 0,
      comments: [],
      timestamp: new Date(),
      likedByCurrentUser: false,
    };
    setPosts([newPost, ...posts]);
  };

  const handleSendMessage = (conversationId: string, content: string) => {
    setConversations(conversations.map(conv => {
      if (conv.id === conversationId) {
        const newMessage: Message = {
          id: `m${Date.now()}`,
          sender: currentUser,
          content,
          timestamp: new Date(),
          read: true,
        };
        return {
          ...conv,
          messages: [...conv.messages, newMessage],
          lastMessage: newMessage,
        };
      }
      return conv;
    }));
  };

  const handleMarkAsRead = (conversationId: string) => {
    setConversations(conversations.map(conv => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          messages: conv.messages.map(msg => ({ ...msg, read: true })),
          unreadCount: 0,
        };
      }
      return conv;
    }));
  };

  const handleMarkNotificationRead = (notificationId: string) => {
    setNotifications(notifications.map(notif => 
      notif.id === notificationId ? { ...notif, read: true } : notif
    ));
  };

  const handleToggleJoinGroup = (groupId: string) => {
    setStudyGroups(studyGroups.map(group => {
      if (group.id === groupId) {
        return {
          ...group,
          joined: !group.joined,
        };
      }
      return group;
    }));
  };

  const handleRequestJoinGroup = (groupId: string) => {
    const group = studyGroups.find(g => g.id === groupId);
    if (!group) return;

    // Create a join request
    const newRequest: JoinRequest = {
      id: `jr${Date.now()}`,
      groupId,
      user: currentUser,
      status: 'pending',
      timestamp: new Date(),
    };

    setJoinRequests([...joinRequests, newRequest]);

    // Update group to show pending status
    setStudyGroups(studyGroups.map(g => 
      g.id === groupId ? { ...g, requestStatus: 'pending' } : g
    ));

    // Create notification for group admin
    const admin = group.adminId;
    const notification: Notification = {
      id: `n${Date.now()}`,
      type: 'group',
      user: currentUser,
      content: `requested to join "${group.name}"`,
      timestamp: new Date(),
      read: false,
    };

    setNotifications([notification, ...notifications]);
  };

  const handleApproveRequest = (requestId: string) => {
    const request = joinRequests.find(r => r.id === requestId);
    if (!request) return;

    // Update request status
    setJoinRequests(joinRequests.map(r =>
      r.id === requestId ? { ...r, status: 'approved' } : r
    ));

    // Update group status for the user
    setStudyGroups(studyGroups.map(g =>
      g.id === request.groupId ? { ...g, requestStatus: 'approved', joined: true, members: g.members + 1 } : g
    ));

    // Notify the user (in real app, this would notify the actual user who made the request)
    const group = studyGroups.find(g => g.id === request.groupId);
    if (group) {
      const notification: Notification = {
        id: `n${Date.now()}`,
        type: 'group',
        user: request.user,
        content: `approved your request to join "${group.name}"`,
        timestamp: new Date(),
        read: false,
      };
      setNotifications([notification, ...notifications]);
    }
  };

  const handleRejectRequest = (requestId: string) => {
    const request = joinRequests.find(r => r.id === requestId);
    if (!request) return;

    // Update request status
    setJoinRequests(joinRequests.map(r =>
      r.id === requestId ? { ...r, status: 'rejected' } : r
    ));

    // Update group status for the user
    setStudyGroups(studyGroups.map(g =>
      g.id === request.groupId ? { ...g, requestStatus: 'rejected' } : g
    ));
  };

  const handleViewGroup = (groupId: string) => {
    const group = studyGroups.find(g => g.id === groupId);
    if (group) {
      setSelectedGroup(group);
    }
  };

  const handleBackToGroups = () => {
    setSelectedGroup(null);
  };

  const handleUpdateProfile = (updatedData: Partial<User>) => {
    setCurrentUser({
      ...currentUser,
      ...updatedData,
    });
    
    // Also update the user in all posts
    setPosts(posts.map(post => {
      if (post.user.id === currentUser.id) {
        return {
          ...post,
          user: { ...currentUser, ...updatedData },
        };
      }
      return post;
    }));
  };

  const unreadMessagesCount = conversations.reduce((sum, conv) => sum + conv.unreadCount, 0);
  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  // Story handlers
  const handleViewStory = (story: Story) => {
    const index = stories.findIndex(s => s.id === story.id);
    setViewingStory(index);
  };

  const handleNextStory = () => {
    if (viewingStory !== null && viewingStory < stories.length - 1) {
      setViewingStory(viewingStory + 1);
    } else {
      setViewingStory(null);
    }
  };

  const handlePreviousStory = () => {
    if (viewingStory !== null && viewingStory > 0) {
      setViewingStory(viewingStory - 1);
    }
  };

  const handleCreateStory = () => {
    // Create toast notification
    const toast: ToastNotification = {
      id: `t${Date.now()}`,
      type: 'message',
      title: 'Story Creator',
      message: 'Story creation feature coming soon!',
      timestamp: new Date(),
    };
    setToastNotifications([...toastNotifications, toast]);
  };

  const handleDismissToast = (id: string) => {
    setToastNotifications(toastNotifications.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-6 px-4">
          {/* Sidebar - Hidden on mobile, shown on desktop */}
          <div className="hidden lg:block lg:col-span-3">
            <Sidebar 
              currentUser={currentUser} 
              currentView={currentView}
              onViewChange={setCurrentView}
              unreadMessagesCount={unreadMessagesCount}
              unreadNotificationsCount={unreadNotificationsCount}
            />
          </div>

          {/* Main Content */}
          <div className="col-span-1 lg:col-span-6">
            {currentView === 'feed' && (
              <>
                <Stories 
                  stories={stories}
                  currentUser={currentUser}
                  onViewStory={handleViewStory}
                  onCreateStory={handleCreateStory}
                />
                <CreatePost onCreatePost={handleCreatePost} />
                <Feed 
                  posts={posts} 
                  onLike={handleLike}
                  onComment={handleComment}
                />
              </>
            )}
            {currentView === 'profile' && (
              <Profile 
                user={currentUser}
                posts={posts.filter(p => p.user.id === currentUser.id)}
                followers={followers}
                following={following}
                onLike={handleLike}
                onComment={handleComment}
                onUpdateProfile={handleUpdateProfile}
              />
            )}
            {currentView === 'messages' && (
              <Messages 
                conversations={conversations}
                currentUser={currentUser}
                onSendMessage={handleSendMessage}
                onMarkAsRead={handleMarkAsRead}
              />
            )}
            {currentView === 'notifications' && (
              <Notifications 
                notifications={notifications}
                onMarkAsRead={handleMarkNotificationRead}
              />
            )}
            {currentView === 'settings' && (
              <Settings currentUser={currentUser} />
            )}
            {currentView === 'groups' && (
              <StudyGroups 
                groups={studyGroups}
                selectedGroup={selectedGroup}
                currentUser={currentUser}
                joinRequests={joinRequests}
                onToggleJoin={handleToggleJoinGroup}
                onRequestJoin={handleRequestJoinGroup}
                onApproveRequest={handleApproveRequest}
                onRejectRequest={handleRejectRequest}
                onViewGroup={handleViewGroup}
                onBackToGroups={handleBackToGroups}
              />
            )}
          </div>

          {/* Right Sidebar - Hidden on mobile, shown on desktop */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-6 space-y-6">
              {/* Quick Stats */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="mb-4">Your Study Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Doubts Solved</span>
                    <span className="text-green-600">23</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Notes Shared</span>
                    <span className="text-blue-600">12</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Study Groups</span>
                    <span className="text-purple-600">{studyGroups.filter(g => g.joined).length}</span>
                  </div>
                </div>
              </div>

              {/* Trending Topics */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="mb-4">Trending Topics</h3>
                <div className="space-y-3">
                  {[
                    { tag: '#NEETBiology', posts: '1.2k posts' },
                    { tag: '#JEEPhysics', posts: '892 posts' },
                    { tag: '#OrganicChemistry', posts: '756 posts' },
                    { tag: '#BoardExam2026', posts: '634 posts' },
                  ].map((topic) => (
                    <div key={topic.tag} className="cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                      <p className="text-blue-600">{topic.tag}</p>
                      <p className="text-xs text-gray-500">{topic.posts}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Students */}
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <h3 className="mb-4">Connect with Students</h3>
                <div className="space-y-4">
                  {[
                    {
                      name: 'Vikram Reddy',
                      username: 'JEE 2026',
                      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop',
                    },
                    {
                      name: 'Kavya Iyer',
                      username: 'NEET 2027',
                      avatar: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=150&h=150&fit=crop',
                    },
                  ].map((user) => (
                    <div key={user.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img 
                          src={user.avatar} 
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-sm">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.username}</p>
                        </div>
                      </div>
                      <button className="text-sm px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        Connect
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-40">
        <div className="flex justify-around items-center">
          <button 
            onClick={() => setCurrentView('feed')}
            className={`flex flex-col items-center gap-1 ${currentView === 'feed' ? 'text-blue-600' : 'text-gray-600'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-xs">Home</span>
          </button>

          <button 
            onClick={() => setCurrentView('groups')}
            className={`flex flex-col items-center gap-1 ${currentView === 'groups' ? 'text-blue-600' : 'text-gray-600'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span className="text-xs">Groups</span>
          </button>

          <button 
            onClick={() => setCurrentView('messages')}
            className={`flex flex-col items-center gap-1 relative ${currentView === 'messages' ? 'text-blue-600' : 'text-gray-600'}`}
          >
            {unreadMessagesCount > 0 && (
              <div className="absolute -top-1 right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs">
                {unreadMessagesCount}
              </div>
            )}
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span className="text-xs">Messages</span>
          </button>

          <button 
            onClick={() => setCurrentView('notifications')}
            className={`flex flex-col items-center gap-1 relative ${currentView === 'notifications' ? 'text-blue-600' : 'text-gray-600'}`}
          >
            {unreadNotificationsCount > 0 && (
              <div className="absolute -top-1 right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs">
                {unreadNotificationsCount}
              </div>
            )}
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <span className="text-xs">Alerts</span>
          </button>

          <button 
            onClick={() => setCurrentView('profile')}
            className={`flex flex-col items-center gap-1 ${currentView === 'profile' ? 'text-blue-600' : 'text-gray-600'}`}
          >
            <img 
              src={currentUser.avatar} 
              alt="Profile"
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </div>

      {/* Story Viewer */}
      {viewingStory !== null && (
        <StoryViewer
          stories={stories}
          currentStoryIndex={viewingStory}
          onClose={() => setViewingStory(null)}
          onNext={handleNextStory}
          onPrevious={handlePreviousStory}
        />
      )}

      {/* Notification Toast */}
      <NotificationToast 
        notifications={toastNotifications}
        onDismiss={handleDismissToast}
      />
    </div>
  );
}