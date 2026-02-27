const sequelize = require('../config/database');
const User = require('./User');
const Department = require('./Department');
const Faculty = require('./Faculty');
const Student = require('./Student');

// Associations

// Faculty -> User
Faculty.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });
User.hasOne(Faculty, { foreignKey: 'userId' });

// Faculty -> Department
Faculty.belongsTo(Department, { foreignKey: 'departmentId', onDelete: 'SET NULL' });
Department.hasMany(Faculty, { foreignKey: 'departmentId' });

// Student -> User
Student.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });
User.hasOne(Student, { foreignKey: 'userId' });

// Student -> Department
Student.belongsTo(Department, { foreignKey: 'departmentId', onDelete: 'SET NULL' });
Department.hasMany(Student, { foreignKey: 'departmentId' });

module.exports = {
    sequelize,
    User,
    Department,
    Faculty,
    Student
};
