const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const { sequelize, User } = require('./models');
const initDb = require('./config/initDb');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const studentRoutes = require('./routes/studentRoutes');

const app = express();

app.use(cors({
    origin: ['http://localhost:5173', 'http://10.246.159.52:5173', 'http://127.0.0.1:5173'],
    credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/student', studentRoutes);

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
