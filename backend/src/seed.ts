import { db } from "./db.ts";

db.exec("PRAGMA foreign_keys = ON;");

const databaseInsert = db.prepare(
  "INSERT OR IGNORE INTO Plants (NAME, PIN, MOISTURE_THRESHOLD) VALUES (?, ?, ?)",
);

databaseInsert.run("Snake Plant", 34, 10);
databaseInsert.run("Ficus elastica", 35, 15);

console.log(db.prepare("SELECT * FROM Plants").all());
console.log(db.prepare("SELECT * FROM Readings").all());
