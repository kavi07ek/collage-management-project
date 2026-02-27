const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { getProfile, getStudents, updateStudent } = require('../controllers/facultyController');

// All faculty routes protected by auth and faculty role
// Admin might also want access, but for now strict RBAC
router.use(authMiddleware, roleMiddleware(['faculty', 'admin']));

router.get('/profile', getProfile);

router.get('/students', getStudents);
router.put('/students/:id', updateStudent);

module.exports = router;
