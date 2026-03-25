const Room = require('../models/Room');
const Message = require('../models/Message');
const User = require('../models/User');

// @desc    Create a new room
// @route   POST /api/rooms
// @access  Private
const createRoom = async (req, res) => {
  try {
    const { name, roomType, members, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Room name is required' });
    }

    // Add creator to members
    const roomMembers = members ? [...new Set([...members, req.user._id])] : [req.user._id];

    const room = await Room.create({
      name,
      roomType: roomType || 'group',
      members: roomMembers,
      admin: req.user._id,
      description: description || '',
      avatar: `https://ui-avatars.com/api/?name=${name}&background=random`
    });

    const populatedRoom = await Room.findById(room._id)
      .populate('members', 'username email avatar status')
      .populate('admin', 'username email avatar');

    res.status(201).json(populatedRoom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all rooms for current user
// @route   GET /api/rooms
// @access  Private
const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ members: req.user._id })
      .populate('members', 'username email avatar status')
      .populate('admin', 'username email')
      .sort({ lastMessage: -1 });

    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get room by ID
// @route   GET /api/rooms/:id
// @access  Private
const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('members', 'username email avatar status')
      .populate('admin', 'username email avatar');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if user is a member
    if (!room.members.some(member => member._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized to access this room' });
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add member to room
// @route   POST /api/rooms/:id/members
// @access  Private
const addMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if requester is admin
    if (room.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only admin can add members' });
    }

    // Check if user already a member
    if (room.members.includes(userId)) {
      return res.status(400).json({ message: 'User already a member' });
    }

    room.members.push(userId);
    await room.save();

    const updatedRoom = await Room.findById(room._id)
      .populate('members', 'username email avatar status')
      .populate('admin', 'username email');

    res.json(updatedRoom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or get private chat room
// @route   POST /api/rooms/private
// @access  Private
const createPrivateRoom = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Check if private room already exists
    const existingRoom = await Room.findOne({
      roomType: 'private',
      members: { $all: [req.user._id, userId], $size: 2 }
    }).populate('members', 'username email avatar status');

    if (existingRoom) {
      return res.json(existingRoom);
    }

    // Create new private room
    const otherUser = await User.findById(userId);
    if (!otherUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const room = await Room.create({
      name: `${req.user.username}-${otherUser.username}`,
      roomType: 'private',
      members: [req.user._id, userId],
      admin: req.user._id
    });

    const populatedRoom = await Room.findById(room._id)
      .populate('members', 'username email avatar status');

    res.status(201).json(populatedRoom);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createRoom,
  getRooms,
  getRoomById,
  addMember,
  createPrivateRoom
};
