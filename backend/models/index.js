const sequelize = require('../config/database');
const User = require('./User');
const Student = require('./Student');
const Faculty = require('./Faculty');
const Department = require('./Department');
const Event = require('./Event');
const Notification = require('./Notification');
const DailyAttendance = require('./DailyAttendance');
const EventAnnouncement = require('./EventAnnouncement');

// Define Relationships

// User & Student (One-to-One)
User.hasOne(Student, { foreignKey: 'userId', onDelete: 'CASCADE' });
Student.belongsTo(User, { foreignKey: 'userId' });

// User & Faculty (One-to-One)
User.hasOne(Faculty, { foreignKey: 'userId', onDelete: 'CASCADE' });
Faculty.belongsTo(User, { foreignKey: 'userId' });

// Department & Faculty (One-to-Many)
Department.hasMany(Faculty, { foreignKey: 'departmentId', onDelete: 'SET NULL' });
Faculty.belongsTo(Department, { foreignKey: 'departmentId' });

// Department & Student (One-to-Many)
Department.hasMany(Student, { foreignKey: 'departmentId', onDelete: 'SET NULL' });
Student.belongsTo(Department, { foreignKey: 'departmentId' });

// Student & DailyAttendance (One-to-Many)
Student.hasMany(DailyAttendance, { foreignKey: 'studentId', onDelete: 'CASCADE' });
DailyAttendance.belongsTo(Student, { foreignKey: 'studentId' });

// User & Event (One-to-Many)
User.hasMany(Event, { foreignKey: 'postedBy', onDelete: 'CASCADE' });
Event.belongsTo(User, { foreignKey: 'postedBy', as: 'author' });

// Event & Notification (One-to-Many)
Event.hasMany(Notification, { foreignKey: 'eventId', onDelete: 'CASCADE' });
Notification.belongsTo(Event, { foreignKey: 'eventId' });

// Department & Notification (One-to-Many)
Department.hasMany(Notification, { foreignKey: 'departmentId', onDelete: 'CASCADE' });
Notification.belongsTo(Department, { foreignKey: 'departmentId' });

// EventAnnouncement & Department (One-to-Many)
Department.hasMany(EventAnnouncement, { foreignKey: 'departmentId', onDelete: 'CASCADE' });
EventAnnouncement.belongsTo(Department, { foreignKey: 'departmentId' });

// EventAnnouncement & User (One-to-Many)
User.hasMany(EventAnnouncement, { foreignKey: 'uploadedBy', onDelete: 'SET NULL' });
EventAnnouncement.belongsTo(User, { foreignKey: 'uploadedBy' });

module.exports = {
    sequelize,
    User,
    Student,
    Faculty,
    Department,
    Event,
    Notification,
    DailyAttendance,
    EventAnnouncement
};
