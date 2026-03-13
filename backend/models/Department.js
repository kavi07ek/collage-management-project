const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Department = sequelize.define('Department', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: 'departments_name_unique',
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
});

module.exports = Department;
