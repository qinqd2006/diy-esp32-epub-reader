# Grok-Like Chat System

A modern, real-time AI chat system inspired by Grok, featuring streaming responses, conversation management, and a sleek dark interface.

## 🚀 Features

- **Real-time Streaming**: Get AI responses as they're generated
- **Conversation Management**: Create, switch between, and manage multiple conversations
- **Modern UI**: Dark theme with Grok-inspired design
- **Markdown Support**: Rich text formatting including code syntax highlighting
- **WebSocket Communication**: Real-time bidirectional communication
- **Responsive Design**: Works on desktop and mobile devices
- **Copy to Clipboard**: Easy copying of messages and code blocks
- **Typing Indicators**: Visual feedback when AI is responding
- **Rate Limiting**: Built-in protection against spam
- **Conversation History**: Persistent chat history

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **Socket.IO Client** for real-time communication
- **React Markdown** for message formatting
- **React Syntax Highlighter** for code blocks
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **Socket.IO** for WebSocket communication
- **OpenAI API** for AI responses (configurable)
- **Rate limiting** with `rate-limiter-flexible`
- **CORS** and **Helmet** for security

## 📋 Prerequisites

- Node.js 16+ and npm
- OpenAI API key (or other compatible AI API)
- Modern web browser with WebSocket support

## 🚦 Quick Start

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd grok-chat

# Install dependencies for all components
npm run install:all
```

### 2. Environment Setup

```bash
# Copy environment template
cp server/.env.example server/.env

# Edit the environment file
nano server/.env
```

Required environment variables:
```env
PORT=5000
CLIENT_URL=http://localhost:3000
OPENAI_API_KEY=your-openai-api-key-here
```

### 3. Development Mode

```bash
# Start both frontend and backend in development mode
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend development server on http://localhost:3000

### 4. Production Build

```bash
# Build the frontend
npm run build

# Start the production server
npm start
```

## 🔧 Configuration

### AI Provider Configuration

The system currently supports OpenAI by default, but can be extended to support other providers:

```javascript
// In server/index.js, modify the generateAIResponse function
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  // Add other configuration options
});
```

### Customizing the UI

The chat interface can be customized by modifying:
- `client/tailwind.config.js` - Colors and design tokens
- `client/src/index.css` - Global styles and animations
- Component files in `client/src/components/` - Individual UI components

### Rate Limiting

Adjust rate limiting in `server/index.js`:

```javascript
const rateLimiter = new RateLimiterMemory({
  points: 10, // Number of requests
  duration: 60, // Per 60 seconds
});
```

## 📁 Project Structure

```
grok-chat/
├── client/                 # React frontend
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # React context providers
│   │   ├── types/         # TypeScript definitions
│   │   └── ...
│   ├── package.json
│   └── tailwind.config.js
├── server/                # Node.js backend
│   ├── index.js          # Main server file
│   ├── package.json
│   └── .env.example
├── package.json          # Root package.json
└── README.md
```

## 🌐 API Endpoints

### WebSocket Events

#### Client to Server
- `send_message` - Send a regular message
- `send_message_stream` - Send a message with streaming response
- `join_conversation` - Join a conversation room

#### Server to Client
- `new_message` - Receive a new message
- `typing` - Typing indicator updates
- `stream_start` - Start of streaming response
- `stream_chunk` - Chunk of streaming response
- `stream_end` - End of streaming response
- `conversation_history` - Historical messages
- `error` - Error notifications

### REST Endpoints
- `GET /health` - Health check
- `GET /api/conversations/:id` - Get conversation history

## 🔒 Security Features

- **Helmet.js** for security headers
- **CORS** configuration
- **Rate limiting** to prevent abuse
- **Input sanitization** for messages
- **Environment variable** protection

## 🚀 Deployment

### Docker Deployment

Create a `Dockerfile`:

```dockerfile
# Multi-stage build
FROM node:18-alpine AS frontend-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ .
RUN npm run build

FROM node:18-alpine AS production
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ .
COPY --from=frontend-build /app/client/build ./public

EXPOSE 5000
CMD ["node", "index.js"]
```

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
CLIENT_URL=https://your-domain.com
OPENAI_API_KEY=your-api-key
DATABASE_URL=your-database-url  # Optional: for persistent storage
REDIS_URL=your-redis-url        # Optional: for scaling
```

### Scaling Considerations

For production deployment:

1. **Database**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Redis**: Use Redis for scaling across multiple server instances
3. **Load Balancer**: Use nginx or similar for load balancing
4. **SSL/TLS**: Enable HTTPS for secure communication
5. **Monitoring**: Add logging and monitoring solutions

## 🛠 Development

### Adding New Features

1. **New UI Components**: Add to `client/src/components/`
2. **Socket Events**: Update both client and server event handlers
3. **AI Providers**: Extend the AI integration in `server/index.js`
4. **Styling**: Modify Tailwind configuration and CSS files

### Testing

```bash
# Frontend tests
cd client && npm test

# Backend tests (add test framework as needed)
cd server && npm test
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Connection Failed**: Check if the backend server is running on the correct port
2. **AI Not Responding**: Verify your OpenAI API key is valid and has credits
3. **Build Errors**: Ensure all dependencies are installed with `npm run install:all`
4. **WebSocket Issues**: Check firewall settings and proxy configurations

### Debug Mode

Set environment variables for debugging:

```bash
DEBUG=socket.io:* npm run dev  # Debug Socket.IO
NODE_ENV=development           # Enable development logging
```

## 🌟 Future Enhancements

- [ ] User authentication and profiles
- [ ] File upload and sharing
- [ ] Voice messages
- [ ] Mobile app (React Native)
- [ ] Plugin system for custom AI providers
- [ ] Advanced conversation search
- [ ] Export conversation history
- [ ] Custom themes and personalization

---

Built with ❤️ using React, Node.js, and modern web technologies.