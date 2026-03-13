const { Department, Faculty, Student, EventAnnouncement, User } = require('./models');

async function testDelete() {
    try {
        const deptId = 6; // Testing with Biology (ID: 6) which has 1 faculty
        const dept = await Department.findByPk(deptId);
        if (!dept) {
            console.log(`Department with ID ${deptId} not found.`);
            process.exit(0);
        }

        console.log(`Attempting to delete department: ${dept.name} (ID: ${dept.id})`);

        // Check dependencies manually
        const facultyCount = await Faculty.count({ where: { departmentId: dept.id } });
        const studentCount = await Student.count({ where: { departmentId: dept.id } });
        const announcementCount = await EventAnnouncement.count({ where: { departmentId: dept.id } });

        console.log(`Dependencies: Faculty: ${facultyCount}, Students: ${studentCount}, Event Announcements: ${announcementCount}`);

        await dept.destroy();
        console.log('Successfully deleted department');
    } catch (error) {
        console.error('FAILED to delete department:');
        console.error(error);
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            console.error('Foreign Key Constraint Error details:');
            console.error(error.parent);
        }
    } finally {
        process.exit(0);
    }
}

testDelete();
