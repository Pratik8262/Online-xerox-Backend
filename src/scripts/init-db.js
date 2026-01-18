const fs = require('fs');
const path = require('path');
const sql = require('../db');

const schemaPath = path.join(__dirname, '../../../database/schema.sql');

async function initDb() {
    try {
        console.log('Reading schema from:', schemaPath);
        const schema = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema...');
        // Split by semicolon to run statements individually? 
        // postgres.js might handle multi-statement, but safest is file lookup.
        // Actually postgres.js `sql.file(path)` is best if supported, but simple query works too.
        await sql.unsafe(schema);

        console.log('Database initialized successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Failed to initialize database:', error);
        process.exit(1);
    }
}

initDb();
