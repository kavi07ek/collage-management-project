const { Department, Faculty, Student, EventAnnouncement, User } = require('./models');

async function checkAllDepartments() {
    try {
        const departments = await Department.findAll();
        console.log(`Found ${departments.length} departments.`);

        for (const dept of departments) {
            const facultyCount = await Faculty.count({ where: { departmentId: dept.id } });
            const studentCount = await Student.count({ where: { departmentId: dept.id } });
            const announcementCount = await EventAnnouncement.count({ where: { departmentId: dept.id } });

            console.log(`Department: ${dept.name} (ID: ${dept.id})`);
            console.log(`  Faculty: ${facultyCount}`);
            console.log(`  Students: ${studentCount}`);
            console.log(`  Event Announcements: ${announcementCount}`);
        }
    } catch (error) {
        console.error('Error checking departments:', error);
    } finally {
        process.exit(0);
    }
}

checkAllDepartments();
