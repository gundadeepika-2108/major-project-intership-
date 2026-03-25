const express = require('express');
const router = express.Router();
const { 
  createRoom, 
  getRooms, 
  getRoomById, 
  addMember,
  createPrivateRoom 
} = require('../controllers/roomController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createRoom);
router.get('/', protect, getRooms);
router.post('/private', protect, createPrivateRoom);
router.get('/:id', protect, getRoomById);
router.post('/:id/members', protect, addMember);

module.exports = router;
