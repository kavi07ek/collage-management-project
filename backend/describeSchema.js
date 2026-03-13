const sequelize = require('./config/database');

async function describeTables() {
    try {
        const [facResults] = await sequelize.query('DESCRIBE Faculties');
        console.log('--- Faculties Table ---');
        console.table(facResults);

        const [stuResults] = await sequelize.query('DESCRIBE Students');
        console.log('--- Students Table ---');
        console.table(stuResults);

        const [timetableResults] = await sequelize.query('DESCRIBE Timetables');
        console.log('--- Timetables Table ---');
        console.table(timetableResults);

        const [fkResults] = await sequelize.query(`
            SELECT 
                TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
            FROM
                INFORMATION_SCHEMA.KEY_COLUMN_USAGE
            WHERE
                REFERENCED_TABLE_SCHEMA = 'cms_db' AND
                REFERENCED_TABLE_NAME = 'Departments';
        `);
        console.log('--- Foreign Keys referencing Departments ---');
        console.table(fkResults);

    } catch (error) {
        console.error('Error describing tables:', error);
    } finally {
        process.exit(0);
    }
}

describeTables();
