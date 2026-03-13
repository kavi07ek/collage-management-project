const { Notification } = require('../models');
const { Op } = require('sequelize');

// @desc    Get notifications for the logged in user based on role
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
    try {
        const userRole = req.user.role; // Extract role from JWT token setup in authMiddleware

        let whereClause = {
            [Op.or]: [
                { targetRole: 'all' },
                { targetRole: userRole }
            ]
        };

        // If student, also filter by departmentId (either global or their own)
        if (userRole === 'student') {
            const { Student } = require('../models');
            const student = await Student.findOne({ where: { userId: req.user.id } });
            
            if (student && student.departmentId) {
                whereClause = {
                    [Op.and]: [
                        whereClause,
                        {
                            [Op.or]: [
                                { departmentId: null },
                                { departmentId: student.departmentId }
                            ]
                        }
                    ]
                };
            }
        }

        const notifications = await Notification.findAll({
            where: whereClause,
            order: [['date', 'DESC']],
            limit: 20
        });

        res.status(200).json({ success: true, count: notifications.length, data: notifications });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

module.exports = {
    getNotifications
};
