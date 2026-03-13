const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Event = require('./Event');

const Notification = sequelize.define('Notification', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    message: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    targetRole: {
        type: DataTypes.ENUM('all', 'student', 'faculty', 'admin'),
        allowNull: false,
        defaultValue: 'all'
    },
    eventId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: Event,
            key: 'id'
        }
    },
    departmentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    date: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    }
});

module.exports = Notification;
