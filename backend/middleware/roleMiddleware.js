const fs = require('fs');
const path = require('path');

const roleMiddleware = (roles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;
        const isAllowed = roles.includes(userRole);
        const logMsg = `${new Date().toISOString()} - [RoleMiddleware] Path: ${req.url}, Method: ${req.method}, UserRole: ${userRole}, Allowed: ${roles}, Match: ${isAllowed}\n`;
        
        fs.appendFileSync(path.join(__dirname, '../debug_role.log'), logMsg);

        if (!req.user || !isAllowed) {
            const deniedMsg = `[RoleMiddleware] ACCESS DENIED: User ID: ${req.user?.id}, Role: ${userRole}, Target: ${req.url}\n`;
            fs.appendFileSync(path.join(__dirname, '../debug_role.log'), deniedMsg);
            return res.status(403).json({ message: 'Access denied. You do not have permission to perform this action.' });
        }
        next();
    };
};

module.exports = roleMiddleware;
