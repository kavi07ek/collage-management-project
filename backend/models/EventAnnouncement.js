const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Department = require('./Department');
const User = require('./User');

const EventAnnouncement = sequelize.define('EventAnnouncement', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    imageUrl: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    departmentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    uploadedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
});

module.exports = EventAnnouncement;
