import Database from 'better-sqlite3';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = dirname(fileURLToPath(import.meta.url));
const databasePath = join(currentDir, '..', 'data.db');

const db: Database.Database = new Database(databasePath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = true');

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS presentations (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL
            REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        data TEXT NOT NULL,
        thumbnail TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS comments (
        id TEXT PRIMARY KEY,
        presentation_id TEXT NOT NULL
            REFERENCES presentations(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL
            REFERENCES users(id) ON DELETE CASCADE,
        slide_id TEXT NOT NULL,
        text TEXT NOT NULL,
        x REAL NOT NULL CHECK (x BETWEEN 0 AND 1),
        y REAL NOT NULL CHECK (y BETWEEN 0 AND 1),
        resolved INTEGER NOT NULL DEFAULT 0
            CHECK (resolved IN (0, 1)),
        parent_id TEXT
            REFERENCES comments(id) ON DELETE CASCADE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_comments_presentation
        ON comments(presentation_id);

    CREATE INDEX IF NOT EXISTS idx_comments_user
        ON comments(user_id);

    CREATE INDEX IF NOT EXISTS idx_comments_parent
        ON comments(parent_id);
`);

const userColumns = prepare(
    'PRAGMA table_info(users)'
).all() as { name: string }[];

if (!userColumns.some(column => column.name === 'token_version')) {
    prepare(`
        ALTER TABLE users
        ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0
    `).run();
}
db.transaction(() => {
    const result = prepare(`
        UPDATE presentations
        SET
            data = replace(
                data,
                'http://localhost:3000/uploads/',
                '/uploads/'
            ),
            thumbnail = replace(
                thumbnail,
                'http://localhost:3000/uploads/',
                '/uploads/'
            )
        WHERE instr(data, 'http://localhost:3000/uploads/') > 0
           OR instr(thumbnail, 'http://localhost:3000/uploads/') > 0
    `).run();

    console.log(`Исправлены ссылки в презентациях: ${result.changes}`);
})();

function prepare(query: string): Database.Statement {
    return db.prepare(query);
}

export { db, prepare };