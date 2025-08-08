import React from 'react';
import { Bot } from 'lucide-react';

const TypingIndicator: React.FC = () => {
  return (
    <div className="flex justify-start p-4">
      <div className="flex items-start space-x-3 max-w-4xl">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center text-white">
            <Bot size={16} />
          </div>
        </div>

        {/* Typing Animation */}
        <div className="bg-grok-surface text-grok-text border border-grok-border rounded-2xl p-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-grok-text-secondary">Grok is thinking</span>
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-grok-text-secondary rounded-full grok-typing-dot"></div>
              <div className="w-2 h-2 bg-grok-text-secondary rounded-full grok-typing-dot"></div>
              <div className="w-2 h-2 bg-grok-text-secondary rounded-full grok-typing-dot"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;