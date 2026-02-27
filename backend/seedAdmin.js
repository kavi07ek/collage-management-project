const bcrypt = require('bcryptjs');
const { User } = require('./models');
require('dotenv').config();

async function seedAdmin() {
    try {
        console.log('Seeding admin user...');

        // Check if admin already exists
        const existingAdmin = await User.findOne({ where: { email: 'admin@admin.com' } });

        if (existingAdmin) {
            console.log('Admin user already exists!');
            console.log('Email: admin@admin.com');
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        // Create admin user
        await User.create({
            email: 'admin@admin.com',
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin user created successfully!');
        console.log('--- Login Credentials ---');
        console.log('Email: admin@admin.com');
        console.log('Password: admin123');
        console.log('-------------------------');

    } catch (error) {
        console.error('Error seeding admin user:', error);
    } finally {
        process.exit();
    }
}

seedAdmin();
