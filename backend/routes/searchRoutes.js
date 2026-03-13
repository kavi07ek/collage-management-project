const express = require('express');
const router = express.Router();
const { searchUsers, getProfileById } = require('../controllers/searchController');
const authMiddleware = require('../middleware/authMiddleware');

// Search across students and faculties
router.get('/', authMiddleware, searchUsers);

// Get specific profile by type and ID
router.get('/:type/:id', authMiddleware, getProfileById);

module.exports = router;
