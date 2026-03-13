const { EventAnnouncement, Department, User } = require('../models');
const path = require('path');
const fs = require('fs');

// @desc    Upload new event announcement
// @route   POST /api/event-announcement
// @access  Private (Admin/Faculty)
const uploadEventAnnouncement = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No image file provided' });
        }

        const { departmentId, title } = req.body;
        const imageUrl = `/uploads/event-announcements/${req.file.filename}`;

        const announcement = await EventAnnouncement.create({
            imageUrl,
            departmentId: departmentId || null,
            title: title || 'Event Announcement',
            uploadedBy: req.user.id
        });

        // Create a notification for the students
        const { Notification } = require('../models');
        await Notification.create({
            message: `New Event Announcement: ${announcement.title}`,
            targetRole: 'student',
            departmentId: announcement.departmentId || null
        });

        res.status(201).json({ message: 'Event announcement uploaded successfully', announcement });
    } catch (error) {
        console.error('Error uploading event announcement:', error);
        res.status(500).json({ message: 'Server error uploading event announcement' });
    }
};

// @desc    Get all event announcements
// @route   GET /api/event-announcement
// @access  Private
const getEventAnnouncements = async (req, res) => {
    try {
        let whereClause = {};
        
        // If student, filter appropriately
        if (req.user.role === 'student') {
            const { Student } = require('../models');
            const student = await Student.findOne({ where: { userId: req.user.id }});
            if (student && student.departmentId) {
                // Return announcements for their department OR global ones (null departmentId)
                const { Op } = require('sequelize');
                whereClause.departmentId = {
                    [Op.or]: [student.departmentId, null]
                };
            }
        }

        const announcements = await EventAnnouncement.findAll({
            where: whereClause,
            include: [
                { model: Department, attributes: ['name'] },
                { model: User, attributes: ['name', 'role'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.json(announcements);
    } catch (error) {
        console.error('Error fetching event announcements:', error);
        res.status(500).json({ message: 'Server error retrieving event announcements' });
    }
};

// @desc    Delete event announcement
// @route   DELETE /api/event-announcement/:id
// @access  Private (Admin/Faculty)
const deleteEventAnnouncement = async (req, res) => {
    try {
        const announcement = await EventAnnouncement.findByPk(req.params.id);
        if (!announcement) {
            return res.status(404).json({ message: 'Event announcement not found' });
        }

        // Delete the physical file
        const filePath = path.join(__dirname, '..', announcement.imageUrl);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        await announcement.destroy();
        res.json({ message: 'Event announcement deleted successfully' });
    } catch (error) {
        console.error('Error deleting event announcement:', error);
        res.status(500).json({ message: 'Server error deleting event announcement' });
    }
};

module.exports = {
    uploadEventAnnouncement,
    getEventAnnouncements,
    deleteEventAnnouncement
};
