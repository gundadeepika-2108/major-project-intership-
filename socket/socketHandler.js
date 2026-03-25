const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const Room = require('../models/Room');

// Store active users and their socket IDs
const activeUsers = new Map();

// Store typing users per room
const typingUsers = new Map();

const socketHandler = (io) => {
  // Middleware for socket authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`✅ User connected: ${socket.user.username} (${socket.id})`);

    // Add user to active users
    activeUsers.set(socket.userId, socket.id);

    // Update user status to online
    await User.findByIdAndUpdate(socket.userId, { status: 'online' });

    // Notify all users about online status
    io.emit('userStatusChange', {
      userId: socket.userId,
      status: 'online',
      username: socket.user.username
    });

    // Send list of online users to the connected user
    const onlineUsers = Array.from(activeUsers.keys());
    socket.emit('onlineUsers', onlineUsers);

    // Join user's rooms
    socket.on('joinRooms', async (roomIds) => {
      try {
        for (const roomId of roomIds) {
          socket.join(roomId);
          console.log(`👥 ${socket.user.username} joined room: ${roomId}`);
        }
      } catch (error) {
        console.error('Error joining rooms:', error);
      }
    });

    // Handle sending messages
    socket.on('sendMessage', async (data) => {
      try {
        const { roomId, content, messageType } = data;

        // Verify user is member of room
        const room = await Room.findById(roomId);
        if (!room || !room.members.includes(socket.userId)) {
          return socket.emit('error', { message: 'Not authorized' });
        }

        // Create message
        const message = await Message.create({
          room: roomId,
          sender: socket.userId,
          content,
          messageType: messageType || 'text'
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'username avatar');

        // Update room's last message
        room.lastMessage = Date.now();
        await room.save();

        // Broadcast message to room
        io.to(roomId).emit('newMessage', populatedMessage);

        // Stop typing indicator
        if (typingUsers.has(roomId)) {
          const roomTyping = typingUsers.get(roomId);
          roomTyping.delete(socket.userId);
          io.to(roomId).emit('userStoppedTyping', {
            roomId,
            userId: socket.userId
          });
        }
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { roomId } = data;
      
      if (!typingUsers.has(roomId)) {
        typingUsers.set(roomId, new Set());
      }
      
      typingUsers.get(roomId).add(socket.userId);

      socket.to(roomId).emit('userTyping', {
        roomId,
        userId: socket.userId,
        username: socket.user.username
      });
    });

    // Handle stop typing
    socket.on('stopTyping', (data) => {
      const { roomId } = data;
      
      if (typingUsers.has(roomId)) {
        typingUsers.get(roomId).delete(socket.userId);
      }

      socket.to(roomId).emit('userStoppedTyping', {
        roomId,
        userId: socket.userId
      });
    });

    // Handle joining a specific room
    socket.on('joinRoom', async (roomId) => {
      try {
        const room = await Room.findById(roomId);
        
        if (!room || !room.members.includes(socket.userId)) {
          return socket.emit('error', { message: 'Not authorized to join room' });
        }

        socket.join(roomId);
        
        // Notify room members
        socket.to(roomId).emit('userJoinedRoom', {
          roomId,
          userId: socket.userId,
          username: socket.user.username
        });

        console.log(`👥 ${socket.user.username} joined room: ${roomId}`);
      } catch (error) {
        console.error('Error joining room:', error);
      }
    });

    // Handle leaving a room
    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
      
      socket.to(roomId).emit('userLeftRoom', {
        roomId,
        userId: socket.userId,
        username: socket.user.username
      });

      console.log(`👋 ${socket.user.username} left room: ${roomId}`);
    });

    // Handle mark message as read
    socket.on('markAsRead', async (data) => {
      try {
        const { messageId } = data;
        const message = await Message.findById(messageId);

        if (message && !message.readBy.includes(socket.userId)) {
          message.readBy.push(socket.userId);
          await message.save();

          io.to(message.room.toString()).emit('messageRead', {
            messageId,
            userId: socket.userId
          });
        }
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`❌ User disconnected: ${socket.user.username}`);

      // Remove from active users
      activeUsers.delete(socket.userId);

      // Update user status
      await User.findByIdAndUpdate(socket.userId, { 
        status: 'offline',
        lastSeen: Date.now()
      });

      // Notify all users about offline status
      io.emit('userStatusChange', {
        userId: socket.userId,
        status: 'offline',
        username: socket.user.username
      });

      // Clear typing indicators
      typingUsers.forEach((users, roomId) => {
        if (users.has(socket.userId)) {
          users.delete(socket.userId);
          io.to(roomId).emit('userStoppedTyping', {
            roomId,
            userId: socket.userId
          });
        }
      });
    });
  });
};

module.exports = socketHandler;
