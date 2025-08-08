import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Socket } from 'socket.io-client';
import { Message, Conversation, ChatContextType, StreamingMessage } from '../types/chat';
import { v4 as uuidv4 } from 'uuid';

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: React.ReactNode;
  socket: Socket | null;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children, socket }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [streamingMessages, setStreamingMessages] = useState<Map<string, string>>(new Map());

  // Initialize first conversation
  useEffect(() => {
    if (!currentConversationId && conversations.length === 0) {
      createNewConversation();
    }
  }, []);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleConnect = () => {
      setIsConnected(true);
      if (currentConversationId) {
        socket.emit('join_conversation', currentConversationId);
      }
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleNewMessage = (message: Message) => {
      setMessages(prev => {
        const exists = prev.find(m => m.id === message.id);
        if (exists) return prev;
        return [...prev, message];
      });
      
      // Update conversation
      setConversations(prev => prev.map(conv => 
        conv.id === currentConversationId 
          ? { ...conv, messages: [...conv.messages, message], updatedAt: new Date().toISOString() }
          : conv
      ));
    };

    const handleConversationHistory = (history: Message[]) => {
      setMessages(history);
    };

    const handleTyping = (data: { userId: string; isTyping: boolean }) => {
      if (data.userId === 'grok') {
        setIsTyping(data.isTyping);
      }
    };

    const handleStreamStart = (data: { messageId: string; conversationId: string }) => {
      const newMessage: Message = {
        id: data.messageId,
        role: 'assistant',
        content: '',
        timestamp: new Date().toISOString(),
        isStreaming: true
      };
      
      setMessages(prev => [...prev, newMessage]);
      setStreamingMessages(prev => new Map(prev).set(data.messageId, ''));
    };

    const handleStreamChunk = (data: { messageId: string; content: string; conversationId: string }) => {
      setStreamingMessages(prev => {
        const newMap = new Map(prev);
        const currentContent = newMap.get(data.messageId) || '';
        newMap.set(data.messageId, currentContent + data.content);
        return newMap;
      });

      setMessages(prev => prev.map(msg => 
        msg.id === data.messageId 
          ? { ...msg, content: (streamingMessages.get(data.messageId) || '') + data.content }
          : msg
      ));
    };

    const handleStreamEnd = (data: { messageId: string; fullContent: string; conversationId: string }) => {
      setMessages(prev => prev.map(msg => 
        msg.id === data.messageId 
          ? { ...msg, content: data.fullContent, isStreaming: false }
          : msg
      ));

      setStreamingMessages(prev => {
        const newMap = new Map(prev);
        newMap.delete(data.messageId);
        return newMap;
      });

      // Update conversation
      setConversations(prev => prev.map(conv => 
        conv.id === currentConversationId 
          ? { 
              ...conv, 
              messages: [...conv.messages, {
                id: data.messageId,
                role: 'assistant',
                content: data.fullContent,
                timestamp: new Date().toISOString()
              }], 
              updatedAt: new Date().toISOString() 
            }
          : conv
      ));
    };

    const handleError = (data: { message: string }) => {
      console.error('Chat error:', data.message);
      // You could show a toast notification here
    };

    // Attach event listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('new_message', handleNewMessage);
    socket.on('conversation_history', handleConversationHistory);
    socket.on('typing', handleTyping);
    socket.on('stream_start', handleStreamStart);
    socket.on('stream_chunk', handleStreamChunk);
    socket.on('stream_end', handleStreamEnd);
    socket.on('error', handleError);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('new_message', handleNewMessage);
      socket.off('conversation_history', handleConversationHistory);
      socket.off('typing', handleTyping);
      socket.off('stream_start', handleStreamStart);
      socket.off('stream_chunk', handleStreamChunk);
      socket.off('stream_end', handleStreamEnd);
      socket.off('error', handleError);
    };
  }, [socket, currentConversationId, streamingMessages]);

  const sendMessage = useCallback((message: string, useStreaming: boolean = true) => {
    if (!socket || !currentConversationId) return;

    const eventName = useStreaming ? 'send_message_stream' : 'send_message';
    
    socket.emit(eventName, {
      message,
      conversationId: currentConversationId,
      userId: 'user'
    });
  }, [socket, currentConversationId]);

  const createNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setConversations(prev => [newConversation, ...prev]);
    setCurrentConversationId(newConversation.id);
    setMessages([]);

    if (socket) {
      socket.emit('join_conversation', newConversation.id);
    }
  }, [socket]);

  const switchConversation = useCallback((conversationId: string) => {
    const conversation = conversations.find(c => c.id === conversationId);
    if (!conversation) return;

    setCurrentConversationId(conversationId);
    setMessages(conversation.messages);

    if (socket) {
      socket.emit('join_conversation', conversationId);
    }
  }, [conversations, socket]);

  const deleteConversation = useCallback((conversationId: string) => {
    setConversations(prev => prev.filter(c => c.id !== conversationId));
    
    if (conversationId === currentConversationId) {
      const remaining = conversations.filter(c => c.id !== conversationId);
      if (remaining.length > 0) {
        switchConversation(remaining[0].id);
      } else {
        createNewConversation();
      }
    }
  }, [conversations, currentConversationId, switchConversation, createNewConversation]);

  const contextValue: ChatContextType = {
    messages,
    conversations,
    currentConversationId,
    isTyping,
    isConnected,
    sendMessage,
    createNewConversation,
    switchConversation,
    deleteConversation
  };

  return (
    <ChatContext.Provider value={contextValue}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};