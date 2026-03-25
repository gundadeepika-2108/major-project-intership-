# 💬 Real-Time Chat Application with Socket.IO

A secure, scalable real-time chat platform built with Node.js, Express, Socket.IO, MongoDB, and Tailwind CSS. This application features JWT authentication, private messaging, group chats, typing indicators, and online status tracking.

## 📋 Table of Contents
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Socket.IO Events](#socketio-events)
- [Screenshots](#screenshots)
- [Project Report](#project-report)

## ✨ Features

### Authentication
- ✅ User registration and login with JWT tokens
- ✅ Secure password hashing with bcryptjs
- ✅ Session management and token-based authentication
- ✅ Auto-login on page refresh (persistent sessions)

### Real-Time Messaging
- ✅ Instant message delivery using Socket.IO
- ✅ Private one-on-one chats
- ✅ Group chat rooms
- ✅ Message history stored in MongoDB
- ✅ Real-time message broadcasting

### User Presence
- ✅ Online/Offline status tracking
- ✅ Real-time status updates
- ✅ Last seen timestamp
- ✅ Visual online indicators

### Advanced Features
- ✅ Typing indicators
- ✅ User search functionality
- ✅ Room creation and management
- ✅ Avatar support
- ✅ Responsive design
- ✅ Modern UI with Tailwind CSS

## 🛠️ Technologies Used

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Socket.IO** - Real-time bidirectional communication
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing

### Frontend
- **HTML5** - Markup language
- **Tailwind CSS** - Utility-first CSS framework
- **JavaScript (ES6+)** - Programming language
- **Socket.IO Client** - Real-time client library
- **Font Awesome** - Icon library

## 📁 Project Structure

```
project-Real-Time-Chat-App-with-Socket.IO/
├── config/
│   └── database.js          # MongoDB connection configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── messageController.js # Message handling
│   ├── roomController.js    # Room management
│   └── userController.js    # User operations
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── models/
│   ├── User.js              # User schema
│   ├── Message.js           # Message schema
│   └── Room.js              # Room schema
├── routes/
│   ├── authRoutes.js        # Authentication routes
│   ├── messageRoutes.js     # Message routes
│   ├── roomRoutes.js        # Room routes
│   └── userRoutes.js        # User routes
├── socket/
│   └── socketHandler.js     # Socket.IO event handlers
├── utils/
│   └── generateToken.js     # JWT token generation
├── public/
│   ├── index.html           # Main HTML file
│   └── js/
│       └── app.js           # Frontend JavaScript
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore file
├── package.json             # Dependencies and scripts
├── server.js                # Main server file
└── README.md                # This file
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn package manager

### Step 1: Clone or Download the Project
```bash
# If using Git
git clone <repository-url>
cd project-Real-Time-Chat-App-with-Socket.IO

# Or simply navigate to the project folder if you have it
cd "c:\\Users\\Mansha Yandrapalli\\OneDrive\\Documents\\project- Real-Time Chat App with Socket.IO"
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install all required packages:
- express
- socket.io
- mongoose
- jsonwebtoken
- bcryptjs
- dotenv
- cors
- cookie-parser
- nodemon (dev dependency)

### Step 3: Set Up Environment Variables
Create a `.env` file in the root directory:

```bash
# Copy the example file
copy .env.example .env
```

Edit the `.env` file with your configuration:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_strong_secret_key_here_change_this
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### Step 4: Set Up MongoDB

#### Option A: Local MongoDB
1. Install MongoDB from https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # Mac/Linux
   sudo systemctl start mongod
   ```
3. Use the connection string: `mongodb://localhost:27017/chatapp`

#### Option B: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string and replace in `.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chatapp
   ```

## ▶️ Running the Application

### Development Mode (with auto-restart)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3000`

You should see:
```
╔════════════════════════════════════════╗
║   🚀 Chat App Server Running          ║
║   📡 Port: 3000                       ║
║   🌍 Environment: development         ║
╚════════════════════════════════════════╝
✅ MongoDB Connected: localhost
```

## 🌐 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/auth/logout` | Logout user | Yes |

### User Routes (`/api/users`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/users` | Get all users | Yes |
| GET | `/api/users/search?query=` | Search users | Yes |
| GET | `/api/users/:id` | Get user by ID | Yes |

### Room Routes (`/api/rooms`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/rooms` | Create new room | Yes |
| GET | `/api/rooms` | Get user's rooms | Yes |
| POST | `/api/rooms/private` | Create private chat | Yes |
| GET | `/api/rooms/:id` | Get room details | Yes |
| POST | `/api/rooms/:id/members` | Add member to room | Yes |

### Message Routes (`/api/messages`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/messages/:roomId` | Get room messages | Yes |
| POST | `/api/messages` | Send message | Yes |
| PUT | `/api/messages/:id/read` | Mark as read | Yes |

## 🔌 Socket.IO Events

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `joinRooms` | `[roomIds]` | Join multiple rooms |
| `joinRoom` | `roomId` | Join specific room |
| `leaveRoom` | `roomId` | Leave room |
| `sendMessage` | `{roomId, content, messageType}` | Send message |
| `typing` | `{roomId}` | User started typing |
| `stopTyping` | `{roomId}` | User stopped typing |
| `markAsRead` | `{messageId}` | Mark message as read |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `newMessage` | `message` | New message received |
| `userTyping` | `{roomId, userId, username}` | User typing |
| `userStoppedTyping` | `{roomId, userId}` | User stopped typing |
| `userStatusChange` | `{userId, status, username}` | User online/offline |
| `onlineUsers` | `[userIds]` | List of online users |
| `userJoinedRoom` | `{roomId, userId, username}` | User joined room |
| `userLeftRoom` | `{roomId, userId, username}` | User left room |
| `messageRead` | `{messageId, userId}` | Message read receipt |

## 🎨 Usage Guide

### 1. Register/Login
- Open `http://localhost:3000` in your browser
- Register a new account or login with existing credentials
- You'll be redirected to the chat interface

### 2. Start a Private Chat
- Click "New Chat" button
- Search for a user by username or email
- Click on a user to start chatting
- Type your message and press Enter or click Send

### 3. Create Group Chat
- Click "New Chat"  
- Click "Create Group Chat"
- Add members and create the group

### 4. Real-Time Features
- See when others are online (green dot)
- See typing indicators when someone is typing
- Messages appear instantly without refresh
- Status updates in real-time

## 📊 Database Schema

### User Model
```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  avatar: String,
  status: String (online/offline/away),
  lastSeen: Date,
  createdAt: Date
}
```

### Room Model
```javascript
{
  name: String,
  roomType: String (group/private),
  members: [ObjectId],
  admin: ObjectId,
  description: String,
  avatar: String,
  lastMessage: Date,
  createdAt: Date
}
```

### Message Model
```javascript
{
  room: ObjectId,
  sender: ObjectId,
  content: String,
  messageType: String (text/image/file),
  readBy: [ObjectId],
  createdAt: Date
}
```

## 🔒 Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT tokens for authentication
- ✅ Protected API routes
- ✅ Socket authentication middleware
- ✅ Input validation
- ✅ XSS protection
- ✅ CORS configuration

## 🐛 Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network access (for MongoDB Atlas)

### Port Already in Use
- Change PORT in `.env` file
- Or stop the process using port 3000

### Socket Connection Failed
- Check if server is running
- Verify CLIENT_URL in `.env`
- Check browser console for errors

## 📈 Future Enhancements

- [ ] File and image sharing
- [ ] Voice/Video calls
- [ ] Message reactions
- [ ] Message editing and deletion
- [ ] User blocking
- [ ] Read receipts
- [ ] Push notifications
- [ ] Group admin features
- [ ] Message search
- [ ] Dark mode

## 👨‍💻 Development

### Running Tests
```bash
npm test
```

### Code Structure
- Follow MVC pattern
- Keep controllers thin
- Use middleware for reusable logic
- Document complex functions

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Contact

For questions or support, please reach out through your internship coordinator.

---

**Built with ❤️ for internship project**
