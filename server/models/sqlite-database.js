const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class SQLiteDatabase {
  constructor() {
    const dbPath = path.join(__dirname, '../data/tutorial.db');
    this.db = new sqlite3.Database(dbPath);
    this.connected = true;
    this.initTables();
  }

  initTables() {
    const schema = `
      CREATE TABLE IF NOT EXISTS repositories (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL UNIQUE,
        name TEXT,
        description TEXT,
        languages TEXT,
        analyzed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        structure TEXT,
        commits TEXT
      );

      CREATE TABLE IF NOT EXISTS tutorials (
        id TEXT PRIMARY KEY,
        repository_id TEXT,
        title TEXT NOT NULL,
        overview TEXT,
        steps TEXT NOT NULL,
        duration INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS videos (
        id TEXT PRIMARY KEY,
        tutorial_id TEXT,
        file_path TEXT,
        duration INTEGER,
        frames_count INTEGER,
        status TEXT DEFAULT 'processing',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;
    
    this.db.exec(schema);
  }

  async query(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve({ rows });
      });
    });
  }

  async saveRepository(repoData) {
    const sql = `
      INSERT OR REPLACE INTO repositories 
      (id, url, name, description, languages, structure, commits)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    
    const params = [
      repoData.id,
      repoData.url,
      repoData.name || 'Unknown',
      repoData.description || '',
      JSON.stringify(repoData.languages),
      JSON.stringify(repoData.structure),
      JSON.stringify(repoData.commits)
    ];
    
    await this.query(sql, params);
    return repoData;
  }

  async getRepository(url) {
    const sql = 'SELECT * FROM repositories WHERE url = ?';
    const result = await this.query(sql, [url]);
    return result.rows[0];
  }
}

module.exports = new SQLiteDatabase();