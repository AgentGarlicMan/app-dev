# 📱 Mobile App Backend Programming Tutorial

Welcome! This guide will help you understand backend programming for mobile apps from scratch.

## 🎯 What is a Backend?

Think of a mobile app like a restaurant:
- **Frontend (Mobile App)** = The dining area where customers interact
- **Backend (Server)** = The kitchen where food is prepared and stored
- **API** = The waiter who takes orders and brings food

Your mobile app sends **requests** to the backend, and the backend sends back **responses** with data.

---

## 🏗️ Key Concepts

### 1. **Server**
A program that listens for requests and sends responses. We use **Express.js** (Node.js framework).

### 2. **API (Application Programming Interface)**
A set of rules for how your mobile app communicates with the backend.

### 3. **REST API**
A popular API style using HTTP methods:
- **GET** - Retrieve data (like viewing a profile)
- **POST** - Create new data (like posting a photo)
- **PUT** - Update existing data (like editing a bio)
- **DELETE** - Remove data (like deleting a comment)

### 4. **Endpoints**
Specific URLs your mobile app calls:
```
GET  /api/users      → Get all users
POST /api/posts      → Create a new post
GET  /api/posts/5    → Get post with ID 5
```

### 5. **Request & Response**
```
Mobile App → [REQUEST] → Backend Server
Mobile App ← [RESPONSE] ← Backend Server
```

### 6. **Status Codes**
Numbers that indicate what happened:
- **200** - Success
- **201** - Created successfully
- **400** - Bad request (missing data)
- **401** - Unauthorized (need to login)
- **404** - Not found
- **500** - Server error

---

## 🚀 How to Use This Backend

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the Server
```bash
npm start
```

### Step 3: Test with cURL or Postman

#### Example 1: Register a New User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "secure123"
  }'
```

#### Example 2: Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "secure123"
  }'
```

#### Example 3: Get All Users
```bash
curl http://localhost:3000/api/users
```

#### Example 4: Create a Post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "title": "My First Post",
    "content": "Hello World!"
  }'
```

#### Example 5: Like a Post
```bash
curl -X POST http://localhost:3000/api/posts/1/like
```

---

## 📱 Connecting from Your Mobile App

### React Native Example
```javascript
// Register User
const registerUser = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'john_doe',
        email: 'john@example.com',
        password: 'secure123'
      })
    });
    
    const data = await response.json();
    console.log(data);
  } catch (error) {
    console.error('Error:', error);
  }
};

// Get All Posts
const getPosts = async () => {
  try {
    const response = await fetch('http://localhost:3000/api/posts');
    const data = await response.json();
    console.log(data.posts);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### Flutter Example
```dart
import 'package:http/http.dart' as http;
import 'dart:convert';

// Register User
Future<void> registerUser() async {
  final response = await http.post(
    Uri.parse('http://localhost:3000/api/auth/register'),
    headers: {'Content-Type': 'application/json'},
    body: jsonEncode({
      'username': 'john_doe',
      'email': 'john@example.com',
      'password': 'secure123'
    }),
  );
  
  if (response.statusCode == 201) {
    final data = jsonDecode(response.body);
    print(data);
  }
}

// Get All Posts
Future<void> getPosts() async {
  final response = await http.get(
    Uri.parse('http://localhost:3000/api/posts'),
  );
  
  if (response.statusCode == 200) {
    final data = jsonDecode(response.body);
    print(data['posts']);
  }
}
```

---

## 🔐 Important Security Concepts

### 1. **Authentication**
Verifying who the user is (login).

### 2. **Authorization**
Checking if the user has permission to do something.

### 3. **JWT (JSON Web Tokens)**
A secure way to keep users logged in. After login, the server gives the mobile app a token, which the app sends with every request.

### 4. **Password Hashing**
Never store passwords as plain text! Use bcrypt to hash them.

### 5. **HTTPS**
Always use HTTPS in production to encrypt data between mobile app and server.

---

## 📊 Database (Next Step)

This tutorial uses in-memory storage (data disappears when server restarts). In real apps, use:

- **MongoDB** - NoSQL database (flexible, JSON-like)
- **PostgreSQL** - SQL database (structured, relational)
- **Firebase** - Backend-as-a-Service (Google)
- **Supabase** - Open-source Firebase alternative

---

## 🎓 Learning Path

1. ✅ **Understand HTTP & REST APIs** (You're here!)
2. 📚 Learn about databases (MongoDB/PostgreSQL)
3. 🔐 Implement real authentication (JWT, bcrypt)
4. 📁 Handle file uploads (images, videos)
5. 🔔 Add real-time features (WebSockets)
6. 🚀 Deploy to production (AWS, Heroku, Vercel)

---

## 🛠️ Common Backend Tasks

### Pagination
```javascript
app.get('/api/posts', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  const paginatedPosts = posts.slice(startIndex, endIndex);
  
  res.json({
    success: true,
    page,
    limit,
    total: posts.length,
    posts: paginatedPosts
  });
});
```

### Search/Filter
```javascript
app.get('/api/posts/search', (req, res) => {
  const { query } = req.query;
  
  const results = posts.filter(post => 
    post.title.toLowerCase().includes(query.toLowerCase()) ||
    post.content.toLowerCase().includes(query.toLowerCase())
  );
  
  res.json({
    success: true,
    count: results.length,
    posts: results
  });
});
```

### Sorting
```javascript
app.get('/api/posts', (req, res) => {
  const { sortBy = 'createdAt', order = 'desc' } = req.query;
  
  const sortedPosts = [...posts].sort((a, b) => {
    if (order === 'asc') {
      return a[sortBy] > b[sortBy] ? 1 : -1;
    }
    return a[sortBy] < b[sortBy] ? 1 : -1;
  });
  
  res.json({
    success: true,
    posts: sortedPosts
  });
});
```

---

## 🐛 Debugging Tips

1. **Use console.log()** - Print variables to see what's happening
2. **Check status codes** - They tell you what went wrong
3. **Read error messages** - They usually explain the problem
4. **Test with Postman** - Easier than testing from mobile app
5. **Check server logs** - See all requests coming in

---

## 📚 Resources

- [Express.js Documentation](https://expressjs.com/)
- [REST API Tutorial](https://restfulapi.net/)
- [HTTP Status Codes](https://httpstatuses.com/)
- [Postman](https://www.postman.com/) - API testing tool

---

## 💡 Next Steps

1. Run this server and test all endpoints
2. Try modifying the code to add new features
3. Connect it to your mobile app
4. Learn about databases and replace in-memory storage
5. Add authentication with JWT
6. Deploy to a cloud service

Happy coding! 🎉
