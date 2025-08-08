import React from 'react';
import { useChat } from '../context/ChatContext';
import { Plus, MessageCircle, Trash2, Settings } from 'lucide-react';

const Sidebar: React.FC = () => {
  const { 
    conversations, 
    currentConversationId, 
    createNewConversation, 
    switchConversation,
    deleteConversation 
  } = useChat();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 24 * 7) {
      return date.toLocaleDateString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getConversationTitle = (conversation: any) => {
    if (conversation.messages.length > 0) {
      const firstMessage = conversation.messages.find((m: any) => m.role === 'user');
      if (firstMessage) {
        return firstMessage.content.length > 40 
          ? firstMessage.content.substring(0, 40) + '...'
          : firstMessage.content;
      }
    }
    return 'New Chat';
  };

  return (
    <div className="h-full flex flex-col bg-grok-surface">
      {/* Header */}
      <div className="p-4 border-b border-grok-border">
        <button
          onClick={createNewConversation}
          className="w-full flex items-center justify-center space-x-2 bg-grok-accent hover:bg-grok-accent-hover text-white rounded-lg py-3 px-4 transition-colors duration-200"
        >
          <Plus size={18} />
          <span className="font-medium">New Chat</span>
        </button>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          {conversations.length === 0 ? (
            <div className="text-center py-8 text-grok-text-secondary">
              <MessageCircle size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">No conversations yet</p>
              <p className="text-xs">Start a new chat to begin</p>
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`group relative flex items-center p-3 mb-1 rounded-lg cursor-pointer transition-all duration-200 ${
                  conversation.id === currentConversationId
                    ? 'bg-grok-accent text-white'
                    : 'hover:bg-grok-bg text-grok-text'
                }`}
                onClick={() => switchConversation(conversation.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <MessageCircle size={14} className="flex-shrink-0" />
                    <span className="text-sm font-medium truncate">
                      {getConversationTitle(conversation)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs opacity-70">
                      {conversation.messages.length} messages
                    </span>
                    <span className="text-xs opacity-70">
                      {formatDate(conversation.updatedAt)}
                    </span>
                  </div>
                </div>

                {/* Delete Button */}
                {conversation.id === currentConversationId && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conversation.id);
                    }}
                    className="ml-2 p-1 opacity-0 group-hover:opacity-100 hover:bg-red-500 hover:bg-opacity-20 rounded transition-all duration-200"
                    title="Delete conversation"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-grok-border">
        <button className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-grok-bg transition-colors duration-200 text-grok-text-secondary">
          <Settings size={18} />
          <span className="text-sm">Settings</span>
        </button>
        
        <div className="mt-3 text-xs text-grok-text-secondary text-center">
          <p>Grok Chat System</p>
          <p className="opacity-60">v1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;