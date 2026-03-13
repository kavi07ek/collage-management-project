const { User, Student, Faculty } = require('../models');
const path = require('path');
const fs = require('fs');

// @desc    Get current user profile
// @route   GET /api/profile
// @access  Private
const getMyProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        let profileData = null;
        const user = await User.findByPk(userId, {
            attributes: ['id', 'email', 'role', 'name', 'profilePhoto']
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (role === 'student') {
            profileData = await Student.findOne({ where: { userId } });
        } else if (role === 'faculty' || role === 'hod') {
            profileData = await Faculty.findOne({ where: { userId } });
        }

        res.json({
            user,
            details: profileData
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).json({ message: 'Server error fetching profile' });
    }
};

// @desc    Update profile (name and/or photo)
// @route   PUT /api/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;
        const { name } = req.body;
        
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const updateData = {};
        if (name) updateData.name = name;
        
        if (req.file) {
            // Delete old photo if exists
            if (user.profilePhoto) {
                const oldPath = path.join(__dirname, '..', user.profilePhoto);
                if (fs.existsSync(oldPath)) {
                    fs.unlinkSync(oldPath);
                }
            }
            updateData.profilePhoto = `/uploads/profiles/${req.file.filename}`;
        }

        // Update User table
        await user.update(updateData);

        // Update Role-specific table
        if (role === 'student') {
            const student = await Student.findOne({ where: { userId } });
            if (student) await student.update(updateData);
        } else if (role === 'faculty' || role === 'hod') {
            const faculty = await Faculty.findOne({ where: { userId } });
            if (faculty) await faculty.update(updateData);
        }

        res.json({
            message: 'Profile updated successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profilePhoto: user.profilePhoto
            }
        });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ message: 'Server error updating profile' });
    }
};

module.exports = {
    getMyProfile,
    updateProfile
};
