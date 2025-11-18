const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
  console.log('🔧 Setting up database...');
  
  // First try to connect to default postgres database
  const defaultPool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'postgres',
    port: 5432,
  });

  try {
    // Create database if it doesn't exist
    await defaultPool.query('CREATE DATABASE tutorial_automator');
    console.log('✅ Database created');
  } catch (error) {
    if (error.code === '42P04') {
      console.log('✅ Database already exists');
    } else {
      console.log('❌ Error creating database:', error.message);
      return;
    }
  }

  await defaultPool.end();

  // Connect to the tutorial_automator database
  const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'tutorial_automator',
    password: 'postgres',
    port: 5432,
  });

  try {
    // Read and execute schema
    const schemaPath = path.join(__dirname, 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Remove CREATE DATABASE command from schema as we already created it
    const cleanSchema = schema.replace(/CREATE DATABASE.*?;/g, '').replace(/\\c.*?;/g, '');
    
    await pool.query(cleanSchema);
    console.log('✅ Schema created successfully');
    
    // Update .env file
    const envPath = path.join(__dirname, '.env');
    let envContent = fs.readFileSync(envPath, 'utf8');
    envContent = envContent.replace(
      /DATABASE_URL=.*/,
      'DATABASE_URL=postgresql://postgres:postgres@localhost:5432/tutorial_automator'
    );
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Environment updated');
    
  } catch (error) {
    console.log('❌ Error setting up schema:', error.message);
  }

  await pool.end();
}

setupDatabase().catch(console.error);