const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config();
const { sequelize, User } = require('./models');
const initDb = require('./config/initDb');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const studentRoutes = require('./routes/studentRoutes');
const eventRoutes = require('./routes/eventRoutes');
const searchRoutes = require('./routes/searchRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const eventAnnouncementRoutes = require('./routes/eventAnnouncementRoutes');
const hodRoutes = require('./routes/hodRoutes');
const profileRoutes = require('./routes/profileRoutes');

const app = express();

// EARLY LOGGING
app.use((req, res, next) => {
    const fs = require('fs');
    const log = `${new Date().toISOString()} - EARLY - ${req.method} ${req.url}\n`;
    fs.appendFileSync('early_debug.log', log);
    next();
});

app.use(cors({
    origin: ['http://localhost:5173', 'http://10.246.159.52:5173', 'http://127.0.0.1:5173'],
    credentials: true,
}));
app.use(express.json());

// Request logger for debugging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Expose static files for uploads (images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/event-announcement', eventAnnouncementRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/profile', profileRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
    await initDb();
    await sequelize.sync({ alter: true }); // Automatically update schema
    console.log('Database synced successfully');

    // Create an initial admin user if no users exist
    const userCount = await User.count();
    if (userCount === 0) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);
        await User.create({
            email: 'admin@college.edu',
            password: hashedPassword,
            role: 'admin'
        });
        console.log('Default admin created: admin@college.edu / admin123');
    }

    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on http://0.0.0.0:${PORT} (LAN reachable at http://10.246.159.52:${PORT})`);
    });
}

startServer();
