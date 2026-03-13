const { Student, Department, User, DailyAttendance } = require('../models');
const { Op } = require('sequelize');

const getProfile = async (req, res) => {
    try {
        const student = await Student.findOne({
            where: { userId: req.user.id },
            include: [
                { model: Department },
                { model: User, attributes: ['email', 'role'] }
            ]
        });

        if (!student) {
            return res.status(404).json({ message: 'Student profile not found' });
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

        res.json(studentObj);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
};

module.exports = {
    getProfile
};
