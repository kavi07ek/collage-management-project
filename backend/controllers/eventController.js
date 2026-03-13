const { Event, User, Notification } = require('../models');

// @desc    Get all events
// @route   GET /api/events
// @access  Public (or authenticated users)
const getEvents = async (req, res) => {
    try {
        const events = await Event.findAll({
            include: [{
                model: User,
                as: 'author',
                attributes: ['name', 'role', 'email']
            }],
            order: [['date', 'DESC']]
        });
        res.status(200).json({ success: true, count: events.length, data: events });
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Admin or Faculty only)
const createEvent = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!title || !description) {
            return res.status(400).json({ success: false, message: 'Please provide title and description' });
        }

        const newEvent = await Event.create({
            title,
            description,
            postedBy: req.user.id
        });

        // Create a notification for everyone about this new event
        await Notification.create({
            message: `New Campus Update: ${title}`,
            targetRole: 'all',
            eventId: newEvent.id
        });

        res.status(201).json({ success: true, data: newEvent });
    } catch (error) {
        console.error('Error creating event:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Update an event
// @route   PUT /api/events/:id
// @access  Private (Admin or Faculty only)
const updateEvent = async (req, res) => {
    try {
        const { title, description } = req.body;
        const eventId = req.params.id;

        const event = await Event.findByPk(eventId);

        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        // Verify ownership or roles if necessary. For now, assuming middleware handles role access properly.
        if (event.postedBy !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
        }

        event.title = title || event.title;
        event.description = description || event.description;
        await event.save();

        res.status(200).json({ success: true, data: event });
    } catch (error) {
        console.error('Error updating event:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private (Admin or Faculty only)
const deleteEvent = async (req, res) => {
    try {
        const eventId = req.params.id;
        const event = await Event.findByPk(eventId);

        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' });
        }

        if (event.postedBy !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this event' });
        }

        await event.destroy();

        res.status(200).json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

module.exports = {
    getEvents,
    createEvent,
    updateEvent,
    deleteEvent
};
