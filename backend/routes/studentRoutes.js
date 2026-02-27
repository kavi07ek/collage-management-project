const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { getProfile } = require('../controllers/studentController');

// Protected by student role
router.use(authMiddleware, roleMiddleware(['student']));

router.get('/profile', getProfile);

module.exports = router;
