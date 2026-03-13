const fs = require('fs');
const path = require('path');

const filesToUpdate = [
    'src/pages/AdminDashboard.jsx',
    'src/pages/FacultyDashboard.jsx',
    'src/pages/StudentDashboard.jsx',
    'src/pages/FacultyProfile.jsx',
    'src/pages/Login.jsx',
    'src/components/ChangePasswordModal.jsx',
    'src/components/Modal.jsx',
];

const replacements = [
    { from: /(?<!dark:)text-indigo-400(?! dark:text-)/g, to: 'text-indigo-600 dark:text-indigo-400' },
    { from: /(?<!dark:)text-indigo-300(?! dark:text-)/g, to: 'text-indigo-700 dark:text-indigo-300' },
    { from: /(?<!dark:)hover:text-indigo-300(?! dark:hover:text-)/g, to: 'hover:text-indigo-700 dark:hover:text-indigo-300' },
];

filesToUpdate.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf-8');
        let originalContent = content;

        replacements.forEach(r => {
            content = content.replace(r.from, r.to);
        });

        if (content !== originalContent) {
            fs.writeFileSync(filePath, content, 'utf-8');
            console.log(`Fixed indigo colors in ${file}`);
        }
    }
});
