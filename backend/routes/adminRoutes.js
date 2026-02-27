const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
    createDepartment, getDepartments,
    createFaculty, getFaculties, updateFaculty,
    createStudent, getStudents, updateStudent,
    createAdmin, getAdmins, deleteAdmin
} = require('../controllers/adminController');

// All admin routes are protected by auth and admin role
router.use(authMiddleware, roleMiddleware(['admin']));

router.post('/departments', createDepartment);
router.get('/departments', getDepartments);

router.post('/faculty', createFaculty);
router.get('/faculty', getFaculties);
router.put('/faculty/:id', updateFaculty);

router.post('/students', createStudent);
router.get('/students', getStudents);
router.put('/students/:id', updateStudent);

router.post('/', createAdmin);
router.get('/', getAdmins);
router.delete('/:id', deleteAdmin);

module.exports = router;
