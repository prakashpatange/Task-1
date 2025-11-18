const { Pool } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs-extra');

class Database {
  constructor() {
    // Try SQLite first, then PostgreSQL
    try {
      const dbDir = path.join(__dirname, '../data');
      fs.ensureDirSync(dbDir);
      const dbPath = path.join(dbDir, 'tutorial.db');
      
      this.db = new sqlite3.Database(dbPath);
      this.dbType = 'sqlite';
      this.connected = true;
      this.initSQLiteTables();
      console.log('✅ SQLite database connected');
    } catch (error) {
      // Fallback to PostgreSQL
      try {
        this.pool = new Pool({
          connectionString: process.env.DATABASE_URL,
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
        });
        this.dbType = 'postgres';
        this.connected = true;
        console.log('✅ PostgreSQL database connected');
      } catch (pgError) {
        console.log('❌ Database connection failed, using mock storage');
        this.connected = false;
        this.dbType = 'mock';
        this.mockStorage = {
          repositories: new Map(),
          tutorials: new Map(),
          videos: new Map()
        };
      }
    }
  }

  initSQLiteTables() {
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

  async query(text, params) {
    if (!this.connected) {
      throw new Error('Database not connected');
    }
    
    if (this.dbType === 'sqlite') {
      return new Promise((resolve, reject) => {
        this.db.all(text, params || [], (err, rows) => {
          if (err) reject(err);
          else resolve({ rows });
        });
      });
    } else {
      const client = await this.pool.connect();
      try {
        const result = await client.query(text, params);
        return result;
      } finally {
        client.release();
      }
    }
  }

  async saveRepository(repoData) {
    if (!this.connected) {
      this.mockStorage.repositories.set(repoData.url, {
        ...repoData,
        analyzed_at: new Date()
      });
      return repoData;
    }
    
    if (this.dbType === 'sqlite') {
      const query = `
        INSERT OR REPLACE INTO repositories 
        (id, url, name, description, languages, structure, commits)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      
      const values = [
        repoData.id,
        repoData.url,
        repoData.name || 'Unknown',
        repoData.description || '',
        JSON.stringify(repoData.languages),
        JSON.stringify(repoData.structure),
        JSON.stringify(repoData.commits)
      ];
      
      await this.query(query, values);
      return repoData;
    } else {
      const query = `
        INSERT INTO repositories (id, url, name, description, languages, structure, commits)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (url) DO UPDATE SET
          analyzed_at = CURRENT_TIMESTAMP,
          structure = $6,
          commits = $7
        RETURNING *
      `;
      
      const values = [
        repoData.id,
        repoData.url,
        repoData.name || 'Unknown',
        repoData.description || '',
        repoData.languages,
        JSON.stringify(repoData.structure),
        JSON.stringify(repoData.commits)
      ];
      
      const result = await this.query(query, values);
      return result.rows[0];
    }
  }

  async saveTutorial(tutorialData) {
    if (!this.connected) {
      this.mockStorage.tutorials.set(tutorialData.id, tutorialData);
      return tutorialData;
    }
    
    const query = `
      INSERT INTO tutorials (id, repository_id, title, overview, steps, duration)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      tutorialData.id,
      tutorialData.repositoryId,
      tutorialData.title,
      tutorialData.overview,
      JSON.stringify(tutorialData.steps),
      tutorialData.duration
    ];
    
    const result = await this.query(query, values);
    return result.rows[0];
  }

  async saveVideo(videoData) {
    if (!this.connected) {
      this.mockStorage.videos.set(videoData.id, videoData);
      return videoData;
    }
    
    const query = `
      INSERT INTO videos (id, tutorial_id, file_path, duration, frames_count, status)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      videoData.id,
      videoData.tutorialId,
      videoData.filePath,
      videoData.duration,
      videoData.framesCount,
      videoData.status
    ];
    
    const result = await this.query(query, values);
    return result.rows[0];
  }

  async getRepository(url) {
    if (!this.connected) {
      return this.mockStorage.repositories.get(url);
    }
    
    const query = this.dbType === 'sqlite' 
      ? 'SELECT * FROM repositories WHERE url = ?'
      : 'SELECT * FROM repositories WHERE url = $1';
    const result = await this.query(query, [url]);
    return result.rows[0];
  }

  async getTutorial(id) {
    const query = 'SELECT * FROM tutorials WHERE id = $1';
    const result = await this.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = new Database();