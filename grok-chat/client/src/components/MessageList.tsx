import React from 'react';
import { useChat } from '../context/ChatContext';
import MessageBubble from './MessageBubble';

const MessageList: React.FC = () => {
  const { messages } = useChat();

  return (
    <div className="p-4 space-y-6">
      {messages.map((message, index) => (
        <MessageBubble 
          key={message.id} 
          message={message} 
          isLastMessage={index === messages.length - 1}
        />
      ))}
    </div>
  );
};

export default MessageList;