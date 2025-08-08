import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import Sidebar from './Sidebar';
import TypingIndicator from './TypingIndicator';
import { Menu, X } from 'lucide-react';

const ChatInterface: React.FC = () => {
  const { messages, isTyping } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
                      fixed inset-y-0 left-0 z-50 w-80 bg-grok-surface border-r border-grok-border
                      transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0`}>
        <Sidebar />
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <div className="lg:hidden bg-grok-surface border-b border-grok-border px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-grok-text hover:text-grok-accent transition-colors"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <h1 className="text-lg font-semibold text-grok-text">Grok Chat</h1>
          <div></div> {/* Spacer */}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Welcome Message */}
          {messages.length === 0 && (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4">
                  G
                </div>
                <h2 className="text-2xl font-semibold text-grok-text mb-2">Welcome to Grok</h2>
                <p className="text-grok-text-secondary mb-6">
                  I'm here to help you with questions, creative tasks, analysis, and more. 
                  What would you like to explore today?
                </p>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="bg-grok-surface border border-grok-border rounded-lg p-3 text-left">
                    <div className="font-medium text-grok-text mb-1">💡 Ask me anything</div>
                    <div className="text-grok-text-secondary">From complex problems to casual conversations</div>
                  </div>
                  <div className="bg-grok-surface border border-grok-border rounded-lg p-3 text-left">
                    <div className="font-medium text-grok-text mb-1">🚀 Get creative</div>
                    <div className="text-grok-text-secondary">Stories, ideas, brainstorming, and more</div>
                  </div>
                  <div className="bg-grok-surface border border-grok-border rounded-lg p-3 text-left">
                    <div className="font-medium text-grok-text mb-1">📊 Analyze data</div>
                    <div className="text-grok-text-secondary">Code review, debugging, data insights</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Message List */}
          {messages.length > 0 && (
            <div className="flex-1 overflow-y-auto">
              <MessageList />
              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-grok-border bg-grok-bg">
          <MessageInput />
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;