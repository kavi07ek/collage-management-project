const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Department = require('./Department');

const Student = sequelize.define('Student', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    regNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: 'students_regnumber_unique',
    },
    dob: {
        type: DataTypes.DATEONLY,
        allowNull: true,
    },
    mobile: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    batchYear: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    attendance_percentage: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        defaultValue: 0,
    },
    examResults: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    section: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    profilePhoto: {
        type: DataTypes.STRING,
        allowNull: true,
    }
});

module.exports = Student;
