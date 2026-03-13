const { Faculty, Student, Department, User, DailyAttendance } = require('../models');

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
        const { startDate, endDate } = req.query;
        const faculty = await Faculty.findOne({ where: { userId: req.user.id } });
        if (!faculty) {
            return res.status(404).json({ message: 'Faculty not found' });
        }

        let students = await Student.findAll({
            where: { departmentId: faculty.departmentId },
            attributes: { exclude: ['examResults'] },
            include: [Department]
        });

        // Convert sequlize instances to plain JS objects to modify them
        students = JSON.parse(JSON.stringify(students));

        if (startDate && endDate) {
            const { Op } = require('sequelize');
            
            // Get attendance records for all these students in the given date range
            const studentIds = students.map(s => s.id);
            if (studentIds.length > 0) {
                const attendanceRecords = await DailyAttendance.findAll({
                    where: {
                        studentId: { [Op.in]: studentIds },
                        date: { [Op.between]: [startDate, endDate] }
                    }
                });
                
                // Group records by studentId to calculate percentage
                const attendanceByStudent = {};
                attendanceRecords.forEach(record => {
                    if (!attendanceByStudent[record.studentId]) {
                        attendanceByStudent[record.studentId] = { total: 0, present: 0 };
                    }
                    attendanceByStudent[record.studentId].total += 1;
                    if (record.status === 'present') {
                        attendanceByStudent[record.studentId].present += 1;
                    }
                });

                // Update percentage dynamically for the response
                students.forEach(student => {
                    const stats = attendanceByStudent[student.id];
                    if (stats && stats.total > 0) {
                        student.attendance_percentage = ((stats.present / stats.total) * 100).toFixed(2);
                    } else {
                        student.attendance_percentage = 0; // Or null if no records are found in range
                    }
                });
            } else {
                students.forEach(student => student.attendance_percentage = 0);
            }
        }

        res.json(students);
    } catch (error) {
        console.error("GET /faculty/students Error:", error);
        res.status(500).json({ message: 'Error fetching students', error: error.message });
    }
};

const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { address, mobile, attendance_percentage, dob, section } = req.body;

        const student = await Student.findByPk(id);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        // Only allow updating address, mobile, attendance_percentage, dob, and section
        await student.update({ address, mobile, attendance_percentage, dob, section });
        res.json({ message: 'Student updated successfully', student });
    } catch (error) {
        res.status(500).json({ message: 'Error updating student', error: error.message });
    }
};

const getDailyAttendance = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) return res.status(400).json({ message: 'Date is required' });

        const faculty = await Faculty.findOne({ where: { userId: req.user.id } });
        if (!faculty) return res.status(404).json({ message: 'Faculty not found' });

        const students = await Student.findAll({ where: { departmentId: faculty.departmentId } });
        const studentIds = students.map(s => s.id);

        const attendanceRecords = await DailyAttendance.findAll({
            where: {
                date,
                studentId: studentIds
            }
        });

        res.json(attendanceRecords);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance', error: error.message });
    }
};

const saveDailyAttendance = async (req, res) => {
    try {
        const { date, records } = req.body; // records: [{ studentId, status }]
        if (!date || !records || !Array.isArray(records)) {
            return res.status(400).json({ message: 'Invalid data format' });
        }

        const faculty = await Faculty.findOne({ where: { userId: req.user.id } });
        if (!faculty) return res.status(404).json({ message: 'Faculty not found' });

        // Save records and recalculate attendance percentage
        for (const record of records) {
            const { studentId, status } = record;

            // Upsert the daily record
            const [attendanceRecord, created] = await DailyAttendance.findOrCreate({
                where: { studentId, date },
                defaults: { status }
            });

            if (!created) {
                await attendanceRecord.update({ status });
            }

            // Recalculate overall percentage
            const allRecords = await DailyAttendance.findAll({ where: { studentId } });
            if (allRecords.length > 0) {
                const presentCount = allRecords.filter(r => r.status === 'present').length;
                const percentage = (presentCount / allRecords.length) * 100;

                await Student.update(
                    { attendance_percentage: percentage.toFixed(2) },
                    { where: { id: studentId } }
                );
            }
        }

        res.json({ message: 'Attendance saved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error saving attendance', error: error.message });
    }
};

const updateSelfProfile = async (req, res) => {
    try {
        const { contact, address, qualification } = req.body;
        const faculty = await Faculty.findOne({ where: { userId: req.user.id } });

        if (!faculty) {
            return res.status(404).json({ message: 'Faculty profile not found' });
        }

        // Allow updating personal details for self
        await faculty.update({ contact, address, qualification });

        // Return updated profile including User and Department relations
        const updatedFaculty = await Faculty.findOne({
            where: { userId: req.user.id },
            include: [User, Department]
        });

        res.json({ message: 'Profile updated successfully', faculty: updatedFaculty });
    } catch (error) {
        res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
};

const getStudentDailyAttendance = async (req, res) => {
    try {
        const { studentId, startDate, endDate } = req.query;

        if (!studentId) {
            return res.status(400).json({ message: 'studentId is required' });
        }

        const faculty = await Faculty.findOne({ where: { userId: req.user.id } });
        if (!faculty) return res.status(404).json({ message: 'Faculty not found' });

        // Ensure the student belongs to the faculty's department
        const student = await Student.findOne({
            where: { id: studentId, departmentId: faculty.departmentId }
        });

        if (!student) {
            return res.status(404).json({ message: 'Student not found or unauthorized access' });
        }

        const { Op } = require('sequelize');
        let whereClause = { studentId };

        if (startDate && endDate) {
            whereClause.date = {
                [Op.between]: [startDate, endDate]
            };
        }

        const attendanceLogs = await DailyAttendance.findAll({
            where: whereClause,
            order: [['date', 'DESC']]
        });

        res.json(attendanceLogs);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching student daily attendance', error: error.message });
    }
};

module.exports = {
    getProfile,
    getStudents,
    updateStudent,
    updateSelfProfile,
    getDailyAttendance,
    saveDailyAttendance,
    getStudentDailyAttendance
};
