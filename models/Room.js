const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  roomType: {
    type: String,
    enum: ['group', 'private'],
    default: 'group'
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  description: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: 'https://ui-avatars.com/api/?name=Room&background=random'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastMessage: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
roomSchema.index({ members: 1 });

module.exports = mongoose.model('Room', roomSchema);
