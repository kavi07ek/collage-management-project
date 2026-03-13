const bcrypt = require('bcryptjs');
const { sequelize, User, Student, Faculty, Department } = require('./models');

async function seed() {
    await sequelize.sync({ alter: true });

    // Create department if not exist
    const [dept] = await Department.findOrCreate({
        where: { name: 'Computer Science' },
        defaults: { code: 'CS', description: 'CS Department' }
    });

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    // Create student if not exist
    const [studentUser, createdStudent] = await User.findOrCreate({
        where: { email: 'student@college.edu' },
        defaults: { password, role: 'student', name: 'Test Student' }
    });

    if (createdStudent) {
        await Student.create({
            userId: studentUser.id,
            name: 'Test Student',
            regNumber: 'ST100' + Math.floor(Math.random() * 100),
            batchYear: 2026,
            departmentId: dept.id
        });
    }

    // Create faculty if not exist
    const [facultyUser, createdFaculty] = await User.findOrCreate({
        where: { email: 'faculty@college.edu' },
        defaults: { password, role: 'faculty', name: 'Test Faculty' }
    });

    if (createdFaculty) {
        await Faculty.create({
            userId: facultyUser.id,
            name: 'Test Faculty',
            designation: 'Assistant Professor',
            departmentId: dept.id
        });
    }

    // Create HOD if not exist
    const [hodUser, createdHod] = await User.findOrCreate({
        where: { email: 'hod@college.edu' },
        defaults: { password, role: 'hod', name: 'Test HOD' }
    });

    if (createdHod) {
        await Faculty.create({
            userId: hodUser.id,
            name: 'Test HOD',
            designation: 'Head of Department',
            departmentId: dept.id
        });
    }

    console.log('Seed complete. Student: student@college.edu | Faculty: faculty@college.edu | HOD: hod@college.edu');
    process.exit(0);
}

seed().catch(console.error);
