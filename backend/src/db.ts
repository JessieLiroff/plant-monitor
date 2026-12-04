import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const DB_PATH = join(import.meta.dirname, "..", "plants.db");
const SCHEMA_PATH = join(import.meta.dirname, "..", "schema.sql");

export const db = new DatabaseSync(DB_PATH);

db.exec("PRAGMA foreign_keys = ON;");

db.exec(readFileSync(SCHEMA_PATH, "utf8"));
