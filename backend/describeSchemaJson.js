const sequelize = require('./config/database');
const fs = require('fs');

async function describeTables() {
    let output = '';
    const log = (msg) => {
        output += msg + '\n';
        console.log(msg);
    };

    try {
        const [facResults] = await sequelize.query('DESCRIBE Faculties');
        log('--- Faculties Table ---');
        facResults.forEach(r => log(JSON.stringify(r)));

        const [stuResults] = await sequelize.query('DESCRIBE Students');
        log('\n--- Students Table ---');
        stuResults.forEach(r => log(JSON.stringify(r)));

        const [announcementResults] = await sequelize.query('DESCRIBE EventAnnouncements');
        log('\n--- EventAnnouncements Table ---');
        announcementResults.forEach(r => log(JSON.stringify(r)));

        const [fkResults] = await sequelize.query(`
            SELECT 
                TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
            FROM
                INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE
                REFERENCED_TABLE_SCHEMA = 'cms_db' AND
                REFERENCED_TABLE_NAME = 'Departments';
        `);
        log('\n--- Foreign Keys referencing Departments ---');
        fkResults.forEach(r => log(JSON.stringify(r)));

        fs.writeFileSync('schema_output.json', output);
    } catch (error) {
        console.error('Error describing tables:', error);
    } finally {
        process.exit(0);
    }
}

describeTables();
