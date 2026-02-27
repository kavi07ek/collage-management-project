const { Faculty, Student, Department, User } = require('../models');

const getProfile = async (req, res) => {
    try {
        const faculty = await Faculty.findOne({
            where: { userId: req.user.id },
            include: [User, Department]
        });
        if (!faculty) return res.status(404).json({ message: 'Faculty profile not found' });
        res.json(faculty);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
};

const getStudents = async (req, res) => {
    try {
        const students = await Student.findAll({
            attributes: { exclude: ['examResults'] },
            include: [Department]
        });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error: error.message });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { address, mobile, attendance_percentage } = req.body;

        const student = await Student.findByPk(id);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        // Only allow updating address, mobile, attendance_percentage
        await student.update({ address, mobile, attendance_percentage });
        res.json({ message: 'Student updated successfully', student });
    } catch (error) {
        res.status(500).json({ message: 'Error updating student', error: error.message });
    }
};

module.exports = {
    getProfile,
    getStudents,
    updateStudent
};
