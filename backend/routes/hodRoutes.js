const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
    getDepartmentFaculty,
    getDepartmentStudents,
    updateDepartmentFaculty,
    updateDepartmentStudent
} = require('../controllers/hodController');

// All HOD routes are protected by auth and hod role
router.use(authMiddleware, roleMiddleware(['hod']));

router.get('/faculty', getDepartmentFaculty);
router.put('/faculty/:id', updateDepartmentFaculty);

router.get('/students', getDepartmentStudents);
router.put('/students/:id', updateDepartmentStudent);

module.exports = router;
