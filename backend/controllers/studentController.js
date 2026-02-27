const { Student, Department, User } = require('../models');

const getProfile = async (req, res) => {
    try {
        const student = await Student.findOne({
            where: { userId: req.user.id },
            include: [
                { model: Department },
                { model: User, attributes: ['email', 'role'] }
            ]
        });

        if (!student) {
            return res.status(404).json({ message: 'Student profile not found' });
        }

        res.json(student);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
};

module.exports = {
    getProfile
};
