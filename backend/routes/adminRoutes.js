const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
    createDepartment, getDepartments, deleteDepartment,
    createFaculty, getFaculties, updateFaculty,
    createStudent, getStudents, updateStudent,
    createAdmin, getAdmins, deleteAdmin,
    createHod, getHods, updateHod, deleteHod
} = require('../controllers/adminController');

// All admin routes are protected by auth and admin role
router.use(authMiddleware, roleMiddleware(['admin']));

router.post('/departments', createDepartment);
router.get('/departments', getDepartments);
router.delete('/departments/:id', deleteDepartment);

router.post('/faculty', createFaculty);
router.get('/faculty', getFaculties);
router.put('/faculty/:id', updateFaculty);

router.post('/students', createStudent);
router.get('/students', getStudents);
router.put('/students/:id', updateStudent);

router.post('/hods', createHod);
router.get('/hods', getHods);
router.put('/hods/:id', updateHod);
router.delete('/hods/:id', deleteHod);

router.post('/', createAdmin);
router.get('/', getAdmins);
router.delete('/:id', deleteAdmin);

module.exports = router;
