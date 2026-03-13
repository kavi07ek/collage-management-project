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
    // Fix text-white on primary buttons and badges where it was incorrectly changed
    { from: /bg-indigo-600 text-gray-900 dark:text-white/g, to: 'bg-indigo-600 text-white' },
    { from: /bg-indigo-600 px-4 py-2 text-gray-900 dark:text-white/g, to: 'bg-indigo-600 px-4 py-2 text-white' },
    { from: /bg-red-600 hover:bg-red-700 text-gray-900 dark:text-white/g, to: 'bg-red-600 hover:bg-red-700 text-white' },
    { from: /bg-green-100 text-gray-900 dark:text-white/g, to: 'bg-green-100 text-green-800' },
    { from: /bg-yellow-100 text-gray-900 dark:text-white/g, to: 'bg-yellow-100 text-yellow-800' },
    { from: /bg-purple-100 text-gray-900 dark:text-white/g, to: 'bg-purple-100 text-purple-800' },
    { from: /bg-blue-100 text-gray-900 dark:text-white/g, to: 'bg-blue-100 text-blue-800' },
    { from: /bg-red-600 text-gray-900 dark:text-white/g, to: 'bg-red-600 text-white' },
    { from: /bg-indigo-600 hover:bg-indigo-700 text-gray-900 dark:text-white/g, to: 'bg-indigo-600 hover:bg-indigo-700 text-white' },
    { from: /(?<!dark:)hover:bg-gray-100 dark:hover:bg-gray-750(?! transition)/g, to: 'hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors' },
    { from: /text-gray-500 uppercase tracking-wider/g, to: 'text-gray-500 dark:text-gray-400 uppercase tracking-wider' }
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
            console.log(`Fixed colors in ${file}`);
        }
    }
});
