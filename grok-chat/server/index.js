const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const { RateLimiterMemory } = require('rate-limiter-flexible');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiting
const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req, res, next) => {
    return req.ip;
  },
  points: 10, // Number of requests
  duration: 60, // Per 60 seconds
});

// Initialize OpenAI (or you can use other AI providers)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-api-key-here'
});

// Store conversations in memory (use a database in production)
const conversations = new Map();

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Handle new chat message
  socket.on('send_message', async (data) => {
    try {
      // Rate limiting check
      try {
        await rateLimiter.consume(socket.handshake.address);
      } catch (rejRes) {
        socket.emit('error', { message: 'Too many requests. Please slow down.' });
        return;
      }

      const { message, conversationId, userId } = data;
      
      // Get or create conversation
      if (!conversations.has(conversationId)) {
        conversations.set(conversationId, []);
      }
      
      const conversation = conversations.get(conversationId);
      
      // Add user message to conversation
      const userMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: message,
        timestamp: new Date().toISOString()
      };
      
      conversation.push(userMessage);
      
      // Emit user message to all clients in the conversation
      socket.to(conversationId).emit('new_message', userMessage);
      socket.emit('new_message', userMessage);
      
      // Show typing indicator
      socket.to(conversationId).emit('typing', { userId: 'grok', isTyping: true });
      socket.emit('typing', { userId: 'grok', isTyping: true });
      
      // Generate AI response
      const aiResponse = await generateAIResponse(conversation);
      
      // Add AI response to conversation
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString()
      };
      
      conversation.push(assistantMessage);
      
      // Hide typing indicator
      socket.to(conversationId).emit('typing', { userId: 'grok', isTyping: false });
      socket.emit('typing', { userId: 'grok', isTyping: false });
      
      // Emit AI response
      socket.to(conversationId).emit('new_message', assistantMessage);
      socket.emit('new_message', assistantMessage);
      
    } catch (error) {
      console.error('Error processing message:', error);
      socket.emit('error', { message: 'Failed to process message' });
    }
  });

  // Handle streaming message (for real-time AI responses)
  socket.on('send_message_stream', async (data) => {
    try {
      await rateLimiter.consume(socket.handshake.address);
      
      const { message, conversationId, userId } = data;
      
      if (!conversations.has(conversationId)) {
        conversations.set(conversationId, []);
      }
      
      const conversation = conversations.get(conversationId);
      
      const userMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: message,
        timestamp: new Date().toISOString()
      };
      
      conversation.push(userMessage);
      socket.to(conversationId).emit('new_message', userMessage);
      socket.emit('new_message', userMessage);
      
      // Stream AI response
      await streamAIResponse(socket, conversation, conversationId);
      
    } catch (error) {
      console.error('Error streaming message:', error);
      socket.emit('error', { message: 'Failed to stream message' });
    }
  });

  // Handle join conversation
  socket.on('join_conversation', (conversationId) => {
    socket.join(conversationId);
    
    // Send conversation history
    if (conversations.has(conversationId)) {
      socket.emit('conversation_history', conversations.get(conversationId));
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Generate AI response using OpenAI
async function generateAIResponse(conversation) {
  try {
    const messages = conversation.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are Grok, a witty and helpful AI assistant created by xAI. You have a sense of humor and can be sarcastic at times, but you're always helpful and informative. You love to engage in interesting conversations and provide detailed explanations when needed."
        },
        ...messages
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    return "I'm having trouble thinking right now. Maybe try rephrasing your question?";
  }
}

// Stream AI response for real-time experience
async function streamAIResponse(socket, conversation, conversationId) {
  try {
    const messages = conversation.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    const stream = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are Grok, a witty and helpful AI assistant created by xAI. You have a sense of humor and can be sarcastic at times, but you're always helpful and informative."
        },
        ...messages
      ],
      max_tokens: 1000,
      temperature: 0.7,
      stream: true,
    });

    let fullResponse = '';
    const messageId = Date.now().toString();
    
    // Start streaming
    socket.emit('stream_start', { messageId, conversationId });
    socket.to(conversationId).emit('stream_start', { messageId, conversationId });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        fullResponse += content;
        socket.emit('stream_chunk', { messageId, content, conversationId });
        socket.to(conversationId).emit('stream_chunk', { messageId, content, conversationId });
      }
    }

    // End streaming
    const assistantMessage = {
      id: messageId,
      role: 'assistant',
      content: fullResponse,
      timestamp: new Date().toISOString()
    };

    conversation.push(assistantMessage);
    
    socket.emit('stream_end', { messageId, fullContent: fullResponse, conversationId });
    socket.to(conversationId).emit('stream_end', { messageId, fullContent: fullResponse, conversationId });

  } catch (error) {
    console.error('Streaming error:', error);
    socket.emit('stream_error', { error: 'Failed to stream response' });
  }
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API endpoint to get conversation history
app.get('/api/conversations/:id', (req, res) => {
  const conversationId = req.params.id;
  const conversation = conversations.get(conversationId) || [];
  res.json(conversation);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Grok Chat Server running on port ${PORT}`);
});