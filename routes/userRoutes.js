const express = require('express');
const router = express.Router();
const { searchUsers, getUsers, getUserById } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/search', protect, searchUsers);
router.get('/', protect, getUsers);
router.get('/:id', protect, getUserById);

module.exports = router;
