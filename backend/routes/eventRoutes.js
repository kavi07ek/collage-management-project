const express = require('express');
const router = express.Router();
const { getEvents, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public or protected based on your auth strategy
// Assuming all logged-in users can view, but only admin/faculty can create
router.route('/')
    .get(authMiddleware, getEvents)
    .post(authMiddleware, roleMiddleware(['admin', 'faculty']), createEvent);

router.route('/:id')
    .put(authMiddleware, roleMiddleware(['admin', 'faculty']), updateEvent)
    .delete(authMiddleware, roleMiddleware(['admin', 'faculty']), deleteEvent);

module.exports = router;
