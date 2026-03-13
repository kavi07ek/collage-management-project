const { User, Faculty, Student, Department, Notification } = require('../models');

// Extract the HOD's department based on their linked profile or directly?
// Since HOD is essentially a faculty member with raised privileges, we 
// might need a way to link an HOD to a department. 
// For now, let's assume the HOD user record is linked to a Faculty record,
// or we just find the department they belong to.
// A simpler way for a dedicated 'hod' role is to add a departmentId directly to the User model,
// or assume there's a Faculty record for the HOD.
// Let's assume there is a Faculty record for the HOD user.
const getHodDepartmentId = async (userId) => {
    // We assume the HOD is also listed in the Faculty table to link them to a Department
    const faculty = await Faculty.findOne({ where: { userId } });
    if (!faculty) {
        throw new Error('HOD profile not linked to any department.');
    }
    return faculty.departmentId;
};

const getDepartmentFaculty = async (req, res) => {
    try {
        const departmentId = await getHodDepartmentId(req.user.id);
        const faculties = await Faculty.findAll({ 
            where: { departmentId },
            include: [User, Department] 
        });
        res.json(faculties);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching department faculty', error: error.message });
    }
};

const getDepartmentStudents = async (req, res) => {
    try {
        const departmentId = await getHodDepartmentId(req.user.id);
        const students = await Student.findAll({ 
            where: { departmentId },
            include: [User, Department] 
        });
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching department students', error: error.message });
    }
};

// Reusing update logic, but ensuring it's for the HOD's department
const updateDepartmentFaculty = async (req, res) => {
    try {
        const { id } = req.params;
        const hodDepartmentId = await getHodDepartmentId(req.user.id);
        
        const faculty = await Faculty.findOne({ where: { id, departmentId: hodDepartmentId } });
        if (!faculty) return res.status(404).json({ message: 'Faculty not found in your department' });

        const { name, subject, address, contact, qualification, designation, attendance_percentage } = req.body;
        
        // HOD shouldn't be able to change departmentId here, only details
        await faculty.update({ name, subject, address, contact, qualification, designation, attendance_percentage });
        
        // --- Create Notification ---
        const hod = await Faculty.findOne({ where: { userId: req.user.id }, include: [Department] });
        if (hod && hod.Department) {
             const now = new Date();
             const dateString = now.toLocaleDateString();
             const timeString = now.toLocaleTimeString();
             
             await Notification.create({
                 message: `Faculty ${faculty.name} details updated by ${hod.name} (${hod.Department.name}) on ${dateString} at ${timeString}`,
                 targetRole: 'admin',
                 date: now
             });
        }
        
        res.json({ message: 'Faculty updated', faculty });
    } catch (error) {
        res.status(500).json({ message: 'Error updating faculty', error: error.message });
    }
};

const updateDepartmentStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const hodDepartmentId = await getHodDepartmentId(req.user.id);

        const student = await Student.findOne({ where: { id, departmentId: hodDepartmentId } });
        if (!student) return res.status(404).json({ message: 'Student not found in your department' });

        const { name, regNumber, dob, mobile, address, examResults, batchYear, section, attendance_percentage } = req.body;

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (regNumber !== undefined) updateData.regNumber = regNumber;
        if (dob !== undefined) updateData.dob = dob;
        if (mobile !== undefined) updateData.mobile = mobile;
        if (address !== undefined) updateData.address = address;
        if (examResults !== undefined) updateData.examResults = examResults;
        if (batchYear !== undefined) updateData.batchYear = batchYear;
        if (section !== undefined) updateData.section = section;
        if (attendance_percentage !== undefined) updateData.attendance_percentage = attendance_percentage;

        await student.update(updateData);

        // --- Create Notification ---
        const hod = await Faculty.findOne({ where: { userId: req.user.id }, include: [Department] });
        if (hod && hod.Department) {
             const now = new Date();
             const dateString = now.toLocaleDateString();
             const timeString = now.toLocaleTimeString();
             
             await Notification.create({
                 message: `Student ${student.name} details updated by ${hod.name} (${hod.Department.name}) on ${dateString} at ${timeString}`,
                 targetRole: 'admin',
                 date: now
             });
        }

        res.json({ message: 'Student updated', student });
    } catch (error) {
        res.status(500).json({ message: 'Error updating student', error: error.message });
    }
};

module.exports = {
    getDepartmentFaculty,
    getDepartmentStudents,
    updateDepartmentFaculty,
    updateDepartmentStudent
};
