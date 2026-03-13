const fs = require('fs');
const path = require('path');

const filesToUpdate = [
    'src/App.jsx',
    'src/pages/Login.jsx',
    'src/pages/AdminDashboard.jsx',
    'src/pages/FacultyDashboard.jsx',
    'src/pages/StudentDashboard.jsx',
    'src/pages/FacultyProfile.jsx',
    'src/components/ChangePasswordModal.jsx',
    'src/components/Modal.jsx',
];

const replacements = [
    { from: /(?<!dark:)bg-gray-900(?! dark:bg-)/g, to: 'bg-gray-50 dark:bg-gray-900' },
    { from: /(?<!dark:)bg-gray-800(?! dark:bg-)/g, to: 'bg-white dark:bg-gray-800' },
    { from: /(?<!dark:)bg-gray-750(?! dark:bg-)/g, to: 'bg-gray-100 dark:bg-gray-750' },
    { from: /(?<!dark:)bg-gray-700(?! dark:bg-)/g, to: 'bg-gray-100 dark:bg-gray-700' },
    { from: /(?<!dark:)border-gray-700(?! dark:border-)/g, to: 'border-gray-200 dark:border-gray-700' },
    { from: /(?<!dark:)border-gray-600(?! dark:border-)/g, to: 'border-gray-300 dark:border-gray-600' },
    { from: /(?<!dark:)text-white(?! dark:text-)/g, to: 'text-gray-900 dark:text-white' },
    { from: /(?<!dark:)text-gray-300(?! dark:text-)/g, to: 'text-gray-700 dark:text-gray-300' },
    { from: /(?<!dark:)text-gray-400(?! dark:text-)/g, to: 'text-gray-500 dark:text-gray-400' },
    { from: /(?<!dark:)text-indigo-400(?! dark:text-)/g, to: 'text-indigo-600 dark:text-indigo-400' },
    { from: /(?<!dark:)text-indigo-300(?! dark:text-)/g, to: 'text-indigo-700 dark:text-indigo-300' },
    { from: /(?<!dark:)hover:text-indigo-300(?! dark:hover:text-)/g, to: 'hover:text-indigo-700 dark:hover:text-indigo-300' },
    { from: /(?<!dark:)hover:bg-gray-750(?! dark:hover:bg-)/g, to: 'hover:bg-gray-100 dark:hover:bg-gray-750' },
    { from: /(?<!dark:)hover:bg-gray-700(?! dark:hover:bg-)/g, to: 'hover:bg-gray-100 dark:hover:bg-gray-700' },
    { from: /(?<!dark:)bg-indigo-500\/20(?! dark:bg-)/g, to: 'bg-indigo-100 dark:bg-indigo-500/20' }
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
            console.log(`Added theme classes in ${file}`);
        }
    }
});
console.log('Done refactoring theme colors!');
