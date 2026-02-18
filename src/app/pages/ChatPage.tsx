import { useState } from "react";
import { MessagesScreen } from "../components/MessagesScreen";
import { ChatScreen } from "../components/ChatScreen";

export default function ChatPage() {
  const [activeChatUser, setActiveChatUser] = useState<{
    name: string;
    avatar: string;
    isOnline?: boolean;
  } | null>(null);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  if (activeChatUser) {
    return (
      <ChatScreen
        user={activeChatUser}
        chatId={activeChatId || undefined}
        onBack={() => {
          setActiveChatUser(null);
          setActiveChatId(null);
        }}
      />
    );
  }

  return (
    <MessagesScreen
      onBack={() => {
        // Navigate back handled by layout
      }}
      onChatClick={(user, threadId) => {
        setActiveChatUser(user);
        setActiveChatId(threadId);
      }}
    />
  );
}
