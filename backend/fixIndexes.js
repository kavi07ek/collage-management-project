require('dotenv').config();
const mysql2 = require('mysql2/promise');

async function fixTable(connection, tableName) {
    let rows;
    try {
        [rows] = await connection.execute(`SHOW INDEX FROM \`${tableName}\` WHERE Key_name != 'PRIMARY'`);
    } catch (err) {
        console.log(`  [${tableName}] Table not found or error: ${err.message}`);
        return;
    }
    console.log(`\n[${tableName}] Found ${rows.length} non-primary indexes.`);

    const seen = {};
    const toDrop = [];

    for (const row of rows) {
        const col = row.Column_name;
        const keyName = row.Key_name;
        if (!seen[col]) {
            seen[col] = keyName;
            console.log(`  Keep: '${keyName}' for '${col}'`);
        } else {
            toDrop.push(keyName);
            console.log(`  Drop: '${keyName}' (dup of '${col}')`);
        }
    }

    for (const indexName of toDrop) {
        try {
            await connection.execute(`ALTER TABLE \`${tableName}\` DROP INDEX \`${indexName}\``);
            console.log(`  Dropped: ${indexName}`);
        } catch (err) {
            console.warn(`  Could not drop ${indexName}: ${err.message}`);
        }
    }
}

async function fix() {
    const connection = await mysql2.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'cms_db',
    });

    console.log('Connected. Cleaning duplicate indexes...');
    await fixTable(connection, 'Users');
    await fixTable(connection, 'Departments');
    await fixTable(connection, 'Students');

    await connection.end();
    console.log('\nDone! You can now start the server.');
}

fix().catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
});
