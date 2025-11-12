// ============================================
// MOBILE APP BACKEND - BEGINNER'S GUIDE
// ============================================

// Step 1: Import required packages
// These are like tools in your toolbox
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Step 2: Load environment variables
// This keeps sensitive data (like passwords) separate from code
dotenv.config();

// Step 3: Create the Express app
// Think of this as creating your server
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE - The "Gatekeepers"
// ============================================
// Middleware runs BEFORE your routes handle requests
// They process, validate, or modify incoming requests

// 1. CORS - Allows mobile apps to connect to your backend
app.use(cors({
  origin: '*', // In production, specify your mobile app's domain
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 2. JSON Parser - Converts incoming JSON data to JavaScript objects
app.use(express.json());

// 3. Request Logger - Helps you see what's happening
app.use((req, res, next) => {
  console.log(`📱 ${req.method} ${req.path} - ${new Date().toISOString()}`);
  next(); // Pass control to the next middleware/route
});

// ============================================
// IN-MEMORY DATABASE (For Learning)
// ============================================
// In real apps, you'd use MongoDB, PostgreSQL, etc.
// This is just for demonstration

let users = [
  {
    id: 1,
    username: 'demo_user',
    email: 'demo@example.com',
    password: '$2a$10$XQqP5K9V3jJ8YqN7Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8Z8', // hashed password
    createdAt: new Date().toISOString()
  }
];

let posts = [
  {
    id: 1,
    userId: 1,
    title: 'My First Post',
    content: 'Hello from the backend!',
    likes: 5,
    createdAt: new Date().toISOString()
  }
];

// ============================================
// ROUTES - The "Endpoints" Your Mobile App Calls
// ============================================

// ROOT ROUTE - Health check
app.get('/', (req, res) => {
  res.json({
    message: '🎉 Mobile Backend API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/*',
      users: '/api/users/*',
      posts: '/api/posts/*'
    }
  });
});

// ============================================
// AUTHENTICATION ROUTES
// ============================================

// REGISTER - Create a new user account
app.post('/api/auth/register', (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Validation - Check if all fields are provided
    if (!username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide username, email, and password'
      });
    }
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    // Create new user
    const newUser = {
      id: users.length + 1,
      username,
      email,
      password: password, // In real apps, hash this with bcrypt!
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    // Don't send password back to client
    const { password: _, ...userWithoutPassword } = newUser;
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: userWithoutPassword
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// LOGIN - Authenticate user
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }
    
    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Check password (simplified - use bcrypt in real apps)
    if (user.password !== password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // In real apps, generate JWT token here
    const token = `fake_token_${user.id}_${Date.now()}`;
    
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userWithoutPassword
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// ============================================
// USER ROUTES
// ============================================

// GET ALL USERS
app.get('/api/users', (req, res) => {
  // Remove passwords before sending
  const safeUsers = users.map(({ password, ...user }) => user);
  
  res.json({
    success: true,
    count: safeUsers.length,
    users: safeUsers
  });
});

// GET SINGLE USER BY ID
app.get('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  
  const { password, ...userWithoutPassword } = user;
  
  res.json({
    success: true,
    user: userWithoutPassword
  });
});

// UPDATE USER
app.put('/api/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const { username, email } = req.body;
  
  const userIndex = users.findIndex(u => u.id === userId);
  
  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  
  // Update user
  if (username) users[userIndex].username = username;
  if (email) users[userIndex].email = email;
  
  const { password, ...userWithoutPassword } = users[userIndex];
  
  res.json({
    success: true,
    message: 'User updated successfully',
    user: userWithoutPassword
  });
});

// ============================================
// POSTS ROUTES (Social Media Example)
// ============================================

// GET ALL POSTS
app.get('/api/posts', (req, res) => {
  // You can add pagination here
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  
  res.json({
    success: true,
    count: posts.length,
    posts: posts
  });
});

// GET SINGLE POST
app.get('/api/posts/:id', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = posts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }
  
  res.json({
    success: true,
    post
  });
});

// CREATE NEW POST
app.post('/api/posts', (req, res) => {
  const { userId, title, content } = req.body;
  
  if (!userId || !title || !content) {
    return res.status(400).json({
      success: false,
      message: 'Please provide userId, title, and content'
    });
  }
  
  const newPost = {
    id: posts.length + 1,
    userId,
    title,
    content,
    likes: 0,
    createdAt: new Date().toISOString()
  };
  
  posts.push(newPost);
  
  res.status(201).json({
    success: true,
    message: 'Post created successfully',
    post: newPost
  });
});

// LIKE A POST
app.post('/api/posts/:id/like', (req, res) => {
  const postId = parseInt(req.params.id);
  const post = posts.find(p => p.id === postId);
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }
  
  post.likes += 1;
  
  res.json({
    success: true,
    message: 'Post liked',
    post
  });
});

// DELETE POST
app.delete('/api/posts/:id', (req, res) => {
  const postId = parseInt(req.params.id);
  const postIndex = posts.findIndex(p => p.id === postId);
  
  if (postIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }
  
  posts.splice(postIndex, 1);
  
  res.json({
    success: true,
    message: 'Post deleted successfully'
  });
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 Handler - Route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🚀 MOBILE BACKEND SERVER RUNNING    ║
╚════════════════════════════════════════╝

📍 Server: http://localhost:${PORT}
🌍 Environment: ${process.env.NODE_ENV}
📱 Ready to accept mobile app requests!

Available Endpoints:
  GET    /                    - API Info
  POST   /api/auth/register   - Register User
  POST   /api/auth/login      - Login User
  GET    /api/users           - Get All Users
  GET    /api/users/:id       - Get User by ID
  PUT    /api/users/:id       - Update User
  GET    /api/posts           - Get All Posts
  GET    /api/posts/:id       - Get Post by ID
  POST   /api/posts           - Create Post
  POST   /api/posts/:id/like  - Like Post
  DELETE /api/posts/:id       - Delete Post

Press Ctrl+C to stop the server
  `);
});
