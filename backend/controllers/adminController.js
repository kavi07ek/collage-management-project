const bcrypt = require('bcryptjs');
const { User, Faculty, Student, Department } = require('../models');

// === Departments ===
const createDepartment = async (req, res) => {
    try {
        const department = await Department.create(req.body);
        res.status(201).json(department);
    } catch (error) {
        res.status(500).json({ message: 'Error creating department', error: error.message });
    }
};

const getDepartments = async (req, res) => {
    try {
        const departments = await Department.findAll();
        res.json(departments);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching departments', error: error.message });
    }
};

const deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const department = await Department.findByPk(id);

        if (!department) {
            return res.status(404).json({ message: 'Department not found' });
        }

        await department.destroy();
        res.json({ message: 'Department deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting department', error: error.message });
    }
};


// === Faculty ===
const createFaculty = async (req, res) => {
    const { email, password, name, subject, address, contact, departmentId, qualification, designation, attendance_percentage } = req.body;

    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Email already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            email,
            password: hashedPassword,
            role: 'faculty'
        });

        const faculty = await Faculty.create({
            userId: user.id,
            departmentId,
            name,
            subject,
            address,
            contact,
            qualification,
            designation,
            attendance_percentage
        });

        res.status(201).json({ message: 'Faculty created successfully', faculty });
    } catch (error) {
        res.status(500).json({ message: 'Error creating faculty', error: error.message });
    }
};

const getFaculties = async (req, res) => {
    try {
        const faculties = await Faculty.findAll({ include: [User, Department] });
        res.json(faculties);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching faculty', error: error.message });
    }
};

const updateFaculty = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, subject, address, contact, departmentId, qualification, designation, attendance_percentage } = req.body;

        const faculty = await Faculty.findByPk(id);
        if (!faculty) return res.status(404).json({ message: 'Faculty not found' });

        await faculty.update({ name, subject, address, contact, departmentId, qualification, designation, attendance_percentage });
        res.json({ message: 'Faculty updated', faculty });
    } catch (error) {
        res.status(500).json({ message: 'Error updating faculty', error: error.message });
    }
};


// === Students ===
const createStudent = async (req, res) => {
    const { email, password, name, regNumber, dob, mobile, address, departmentId, batchYear, section } = req.body;

    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Email already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            email,
            password: hashedPassword,
            role: 'student'
        });

        const student = await Student.create({
            userId: user.id,
            departmentId,
            name,
            regNumber,
            dob,
            mobile,
            address,
            batchYear,
            section
        });

        res.status(201).json({ message: 'Student created successfully', student });
    } catch (error) {
        res.status(500).json({ message: 'Error creating student', error: error.message });
    }
};

const getStudents = async (req, res) => {
    try {
        const students = await Student.findAll({ include: [User, Department] });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error: error.message });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, regNumber, dob, mobile, address, departmentId, examResults, batchYear, section, attendance_percentage } = req.body;

        const student = await Student.findByPk(id);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        // Build update object — only include fields that were actually sent
        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (regNumber !== undefined) updateData.regNumber = regNumber;
        if (dob !== undefined) updateData.dob = dob;
        if (mobile !== undefined) updateData.mobile = mobile;
        if (address !== undefined) updateData.address = address;
        if (departmentId !== undefined) updateData.departmentId = departmentId;
        if (examResults !== undefined) updateData.examResults = examResults;
        if (batchYear !== undefined) updateData.batchYear = batchYear;
        if (section !== undefined) updateData.section = section;
        if (attendance_percentage !== undefined) updateData.attendance_percentage = attendance_percentage;

        await student.update(updateData);
        res.json({ message: 'Student updated', student });
    } catch (error) {
        res.status(500).json({ message: 'Error updating student', error: error.message });
    }
};

// === Admins ===
const createAdmin = async (req, res) => {
    const { email, password, name } = req.body;

    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Email already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            email,
            password: hashedPassword,
            name,
            role: 'admin'
        });

        res.status(201).json({ message: 'Admin created successfully', user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: 'Error creating admin', error: error.message });
    }
};

const getAdmins = async (req, res) => {
    try {
        const admins = await User.findAll({ where: { role: 'admin' }, attributes: ['id', 'name', 'email', 'role', 'createdAt'] });
        res.json(admins);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching admins', error: error.message });
    }
};

const deleteAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const admin = await User.findByPk(id);

        if (!admin || admin.role !== 'admin') {
            return res.status(404).json({ message: 'Admin not found' });
        }

        // Optional: Prevent deleting the only remaining admin
        const adminCount = await User.count({ where: { role: 'admin' } });
        if (adminCount <= 1) {
            return res.status(400).json({ message: 'Cannot delete the last remaining administrator.' });
        }

        await admin.destroy();
        res.json({ message: 'Admin deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting admin', error: error.message });
    }
};

// === HODs ===
const createHod = async (req, res) => {
    const { email, password, name, departmentId, contact, address } = req.body;

    try {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) return res.status(400).json({ message: 'Email already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            email,
            password: hashedPassword,
            role: 'hod',
            name
        });

        // We link HODs using the Faculty model to tie them to a department
        const hod = await Faculty.create({
            userId: user.id,
            departmentId,
            name,
            designation: 'Head of Department',
            contact,
            address
        });

        res.status(201).json({ message: 'HOD created successfully', user, hod });
    } catch (error) {
        res.status(500).json({ message: 'Error creating HOD', error: error.message });
    }
};

const getHods = async (req, res) => {
    try {
        const hodUsers = await User.findAll({ where: { role: 'hod' } });
        const userIds = hodUsers.map(u => u.id);

        const hods = await Faculty.findAll({
            where: { userId: userIds },
            include: [User, Department]
        });
        
        // Return structured data for the frontend
        const formattedHods = hods.map(h => ({
            id: h.id, // Faculty ID
            userId: h.User.id,
            name: h.name,
            email: h.User.email,
            departmentId: h.departmentId,
            Department: h.Department,
            designation: h.designation,
            contact: h.contact,
            address: h.address
        }));

        res.json(formattedHods);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching HODs', error: error.message });
    }
};

const updateHod = async (req, res) => {
    try {
        const { id } = req.params; // Faculty ID
        const { name, departmentId, contact, address } = req.body;

        const hod = await Faculty.findByPk(id, { include: [User] });
        if (!hod) return res.status(404).json({ message: 'HOD not found' });

        await hod.update({ name, departmentId, contact, address });
        
        // Also update the User name if it changed
        if (hod.User) {
           await hod.User.update({ name });
        }

        res.json({ message: 'HOD updated', hod });
    } catch (error) {
        res.status(500).json({ message: 'Error updating HOD', error: error.message });
    }
};

const deleteHod = async (req, res) => {
    try {
        const { id } = req.params; // Faculty ID
        const hod = await Faculty.findByPk(id, { include: [User] });

        if (!hod) return res.status(404).json({ message: 'HOD not found' });

        // Delete the associated user account as well
        const userId = hod.userId;
        await hod.destroy();
        if (userId) {
            await User.destroy({ where: { id: userId } });
        }

        res.json({ message: 'HOD deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting HOD', error: error.message });
    }
};


module.exports = {
    createDepartment, getDepartments, deleteDepartment,
    createFaculty, getFaculties, updateFaculty,
    createStudent, getStudents, updateStudent,
    createAdmin, getAdmins, deleteAdmin,
    createHod, getHods, updateHod, deleteHod
};
