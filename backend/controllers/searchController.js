const { Student, Faculty, User, Department, DailyAttendance } = require('../models');
const { Op } = require('sequelize');

// @desc    Search for users (students and faculties)
// @route   GET /api/search?q=query
// @access  Private
const searchUsers = async (req, res) => {
    try {
        const query = req.query.q;

        if (!query) {
            return res.status(400).json({ success: false, message: 'Search query is required' });
        }

        // Search Students
        const students = await Student.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${query}%` } },
                    { regNumber: { [Op.like]: `%${query}%` } }
                ]
            },
            include: [{
                model: User,
                attributes: ['email', 'role']
            }]
        });

        // Search Faculties
        const faculties = await Faculty.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.like]: `%${query}%` } },
                    { subject: { [Op.like]: `%${query}%` } },
                    { designation: { [Op.like]: `%${query}%` } }
                ]
            },
            include: [{
                model: User,
                attributes: ['email', 'role']
            }]
        });

        // Combine and format results
        const results = [
            ...students.map(s => ({
                id: s.id,
                userId: s.userId,
                name: s.name,
                type: 'Student',
                identifier: s.regNumber,
                email: s.User?.email,
            })),
            ...faculties.map(f => ({
                id: f.id,
                userId: f.userId,
                name: f.name,
                type: 'Faculty',
                identifier: f.designation,
                email: f.User?.email,
            }))
        ];

        res.status(200).json({ success: true, count: results.length, data: results });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Get profile by user type and ID
// @route   GET /api/search/:type/:id
// @access  Private (Admin or Faculty for Students, Admin only for Faculties based on rules)
const getProfileById = async (req, res) => {
    try {
        const { type, id } = req.params;

        if (type === 'Student') {
            const student = await Student.findByPk(id, {
                include: [
                    { model: User, attributes: ['email', 'role'] },
                    { model: Department, attributes: ['name'] }
                ]
            });
            if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

            // Department authorization for faculty
            if (req.user.role === 'faculty') {
                const faculty = await Faculty.findOne({ where: { userId: req.user.id } });
                if (!faculty || faculty.departmentId !== student.departmentId) {
                    return res.status(403).json({ success: false, message: 'Access denied: Student belongs to another department' });
                }
            }

            let studentObj = student.toJSON();

            // Calculate custom attendance if date range provided
            const { startDate, endDate } = req.query;
            if (startDate && endDate) {
                const attendanceRecords = await DailyAttendance.findAll({
                    where: {
                        studentId: student.id,
                        date: { [Op.between]: [startDate, endDate] }
                    }
                });

                if (attendanceRecords.length > 0) {
                    const total = attendanceRecords.length;
                    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
                    studentObj.attendance_percentage = ((presentCount / total) * 100).toFixed(2);
                } else {
                    studentObj.attendance_percentage = 0;
                }
            }

            return res.status(200).json({ success: true, data: studentObj });
        } else if (type === 'Faculty') {
            const faculty = await Faculty.findByPk(id, {
                include: [
                    { model: User, attributes: ['email', 'role'] },
                    { model: Department, attributes: ['name'] }
                ]
            });
            if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
            return res.status(200).json({ success: true, data: faculty });
        } else {
            return res.status(400).json({ success: false, message: 'Invalid type specified' });
        }
    } catch (error) {
        console.error('Error fetching profile by ID:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

module.exports = {
    searchUsers,
    getProfileById
};
