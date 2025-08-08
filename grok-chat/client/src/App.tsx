import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import ChatInterface from './components/ChatInterface';
import { ChatProvider } from './context/ChatContext';
import { Message } from './types/chat';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      maxReconnectionAttempts: 5,
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnected(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  return (
    <div className="h-screen bg-grok-bg text-grok-text flex flex-col">
      <ChatProvider socket={socket}>
        {/* Header */}
        <header className="bg-grok-surface border-b border-grok-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              G
            </div>
            <div>
              <h1 className="text-xl font-semibold text-grok-text">Grok</h1>
              <p className="text-xs text-grok-text-secondary">
                {connected ? 'Connected' : 'Disconnected'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-xs text-grok-text-secondary">
              {connected ? 'Online' : 'Offline'}
            </span>
          </div>
        </header>

        {/* Main Chat Interface */}
        <main className="flex-1 overflow-hidden">
          <ChatInterface />
        </main>

        {/* Footer */}
        <footer className="bg-grok-surface border-t border-grok-border px-6 py-2">
          <p className="text-xs text-grok-text-secondary text-center">
            Grok Chat System - Powered by AI
          </p>
        </footer>
      </ChatProvider>
    </div>
  );
}

export default App;