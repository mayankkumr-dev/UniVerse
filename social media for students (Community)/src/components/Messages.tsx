import { useState } from 'react';
import { Send, Search, Phone, Video, Info, Smile, Image, Mic } from 'lucide-react';
import { Conversation, User } from '../App';

type MessagesProps = {
  conversations: Conversation[];
  currentUser: User;
  onSendMessage: (conversationId: string, content: string) => void;
  onMarkAsRead: (conversationId: string) => void;
};

export function Messages({ conversations, currentUser, onSendMessage, onMarkAsRead }: MessagesProps) {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(conversations[0] || null);
  const [messageText, setMessageText] = useState('');
  const [searchText, setSearchText] = useState('');

  const handleSelectConversation = (conv: Conversation) => {
    setSelectedConversation(conv);
    if (conv.unreadCount > 0) {
      onMarkAsRead(conv.id);
    }
  };

  const handleSend = () => {
    if (messageText.trim() && selectedConversation) {
      onSendMessage(selectedConversation.id, messageText);
      setMessageText('');
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return minutes < 1 ? 'now' : `${minutes}m`;
    }
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;
    return `${Math.floor(days / 7)}w`;
  };

  const filteredConversations = conversations.filter(conv => 
    conv.user.name.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden h-[calc(100vh-8rem)] lg:h-[calc(100vh-10rem)]">
      <div className="grid grid-cols-1 lg:grid-cols-5 h-full">
        {/* Conversations List */}
        <div className={`lg:col-span-2 border-r border-gray-200 flex flex-col ${selectedConversation ? 'hidden lg:flex' : 'flex'}`}>
          <div className="p-4 lg:p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl lg:text-2xl">{currentUser.username}</h2>
              <button className="p-2 hover:bg-gray-100 rounded-full">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search messages"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-lg outline-none focus:bg-gray-200 text-sm"
              />
            </div>
          </div>
          
          <div className="overflow-y-auto flex-1">
            {filteredConversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => handleSelectConversation(conv)}
                className={`w-full p-3 lg:p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-50 ${
                  selectedConversation?.id === conv.id ? 'bg-gray-50' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  <img 
                    src={conv.user.avatar} 
                    alt={conv.user.name}
                    className="w-14 h-14 lg:w-16 lg:h-16 rounded-full object-cover"
                  />
                  {conv.unreadCount > 0 && (
                    <span className="absolute bottom-0 right-0 w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center border-2 border-white">
                      {conv.unreadCount}
                    </span>
                  )}
                  {/* Online indicator */}
                  <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="flex justify-between items-start mb-1">
                    <p className={`truncate ${conv.unreadCount > 0 ? '' : 'text-gray-900'}`}>
                      {conv.user.name}
                    </p>
                    <span className="text-xs text-gray-400 ml-2 flex-shrink-0">
                      {formatTimestamp(conv.lastMessage.timestamp)}
                    </span>
                  </div>
                  <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-gray-900' : 'text-gray-500'}`}>
                    {conv.lastMessage.content}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`lg:col-span-3 flex flex-col ${selectedConversation ? 'flex' : 'hidden lg:flex'}`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setSelectedConversation(null)}
                    className="lg:hidden mr-2"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <div className="relative">
                    <img 
                      src={selectedConversation.user.avatar} 
                      alt={selectedConversation.user.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
                  </div>
                  <div>
                    <p className="text-sm lg:text-base">{selectedConversation.user.name}</p>
                    <p className="text-xs text-gray-500">Active now</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-full hidden lg:block">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-full hidden lg:block">
                    <Video className="w-5 h-5 text-blue-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-full">
                    <Info className="w-5 h-5 text-blue-600" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {selectedConversation.messages.map((message, index) => {
                  const isCurrentUser = message.sender.id === currentUser.id;
                  const showAvatar = index === selectedConversation.messages.length - 1 || 
                    selectedConversation.messages[index + 1]?.sender.id !== message.sender.id;
                  
                  return (
                    <div
                      key={message.id}
                      className={`flex items-end gap-2 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isCurrentUser && (
                        <img 
                          src={message.sender.avatar} 
                          alt={message.sender.name}
                          className={`w-7 h-7 rounded-full object-cover ${showAvatar ? 'visible' : 'invisible'}`}
                        />
                      )}
                      <div className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'}`}>
                        <div className={`px-4 py-2 rounded-2xl max-w-xs lg:max-w-md ${
                          isCurrentUser 
                            ? 'bg-blue-600 text-white rounded-br-sm' 
                            : 'bg-white border border-gray-200 text-gray-900 rounded-bl-sm'
                        }`}>
                          <p className="text-sm lg:text-base">{message.content}</p>
                        </div>
                      </div>
                      {isCurrentUser && (
                        <img 
                          src={message.sender.avatar} 
                          alt={message.sender.name}
                          className={`w-7 h-7 rounded-full object-cover ${showAvatar ? 'visible' : 'invisible'}`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Message Input */}
              <div className="p-3 lg:p-4 border-t border-gray-200 bg-white">
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-gray-100 rounded-full hidden lg:block">
                    <Image className="w-5 h-5 text-blue-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-full hidden lg:block">
                    <Mic className="w-5 h-5 text-blue-600" />
                  </button>
                  <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2">
                    <button className="hidden lg:block">
                      <Smile className="w-5 h-5 text-gray-500" />
                    </button>
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Message..."
                      className="flex-1 bg-transparent outline-none text-sm"
                    />
                  </div>
                  {messageText.trim() ? (
                    <button
                      onClick={handleSend}
                      className="text-blue-600 px-2"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  ) : (
                    <button className="lg:hidden">
                      <Mic className="w-5 h-5 text-blue-600" />
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-8">
              <div className="w-24 h-24 rounded-full border-2 border-gray-300 flex items-center justify-center mb-4">
                <Send className="w-12 h-12 text-gray-300" />
              </div>
              <h3 className="text-xl mb-2">Your Messages</h3>
              <p className="text-sm text-center">Send study tips and connect with your classmates</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
