const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Student = require('./Student');

const DailyAttendance = sequelize.define('DailyAttendance', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('present', 'absent'),
        allowNull: false,
    }
}, {
    indexes: [
        {
            unique: true,
            fields: ['studentId', 'date']
        }
    ]
});

module.exports = DailyAttendance;
