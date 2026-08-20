const db = require("./database");

console.log("Database test successful!");

const tables = db
    .prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
    `)
    .all();

console.log("Tables:");

tables.forEach((table) => {
    console.log("-", table.name);
});

db.close();