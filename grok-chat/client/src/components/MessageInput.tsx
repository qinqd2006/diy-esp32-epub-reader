import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../context/ChatContext';
import { Send, Square } from 'lucide-react';

const MessageInput: React.FC = () => {
  const { sendMessage, isConnected } = useChat();
  const [message, setMessage] = useState('');
  const [isShiftPressed, setIsShiftPressed] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && isConnected) {
      sendMessage(message.trim());
      setMessage('');
      adjustTextareaHeight();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Shift') {
      setIsShiftPressed(true);
    }
    
    if (e.key === 'Enter' && !isShiftPressed && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === 'Shift') {
      setIsShiftPressed(false);
    }
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const newHeight = Math.min(textarea.scrollHeight, 120); // Max 120px height
      textarea.style.height = `${newHeight}px`;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    adjustTextareaHeight();
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [message]);

  const placeholder = isConnected 
    ? "Message Grok... (Press Enter to send, Shift+Enter for new line)"
    : "Connecting...";

  return (
    <div className="p-4">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-end space-x-3 bg-grok-surface border border-grok-border rounded-xl p-3">
          {/* Text Input */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              placeholder={placeholder}
              disabled={!isConnected}
              className="w-full bg-transparent text-grok-text placeholder-grok-text-secondary resize-none focus:outline-none"
              style={{ 
                minHeight: '24px',
                maxHeight: '120px',
                lineHeight: '1.5'
              }}
              rows={1}
            />
          </div>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!message.trim() || !isConnected}
            className={`p-2 rounded-lg transition-all duration-200 ${
              message.trim() && isConnected
                ? 'bg-grok-accent text-white hover:bg-grok-accent-hover'
                : 'bg-gray-600 text-gray-400 cursor-not-allowed'
            }`}
            title="Send message"
          >
            <Send size={20} />
          </button>
        </div>

        {/* Helper Text */}
        <div className="flex justify-between items-center mt-2 text-xs text-grok-text-secondary">
          <div className="flex items-center space-x-4">
            <span>
              Press <kbd className="px-2 py-1 bg-grok-surface border border-grok-border rounded text-xs">Enter</kbd> to send
            </span>
            <span>
              <kbd className="px-2 py-1 bg-grok-surface border border-grok-border rounded text-xs">Shift</kbd> + 
              <kbd className="px-2 py-1 bg-grok-surface border border-grok-border rounded text-xs ml-1">Enter</kbd> for new line
            </span>
          </div>
          
          <div className="flex items-center space-x-2">
            {!isConnected && (
              <span className="text-red-400">Disconnected</span>
            )}
            <span className="text-grok-text-secondary">
              {message.length}/2000
            </span>
          </div>
        </div>
      </form>
    </div>
  );
};

export default MessageInput;