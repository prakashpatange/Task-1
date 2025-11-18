#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Code Tutorial Video Automator - Quick Start Setup');
console.log('====================================================\n');

// Check Node.js version
const nodeVersion = process.version;
console.log(`📋 Node.js version: ${nodeVersion}`);

if (parseInt(nodeVersion.slice(1)) < 16) {
  console.error('❌ Node.js 16+ is required. Please upgrade your Node.js version.');
  process.exit(1);
}

// Create necessary directories
const dirs = [
  'server/temp',
  'server/public/videos',
  'client/build'
];

dirs.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`📁 Created directory: ${dir}`);
  }
});

// Check if .env exists, create from example if not
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, '.env.example');

if (!fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  fs.copyFileSync(envExamplePath, envPath);
  console.log('📝 Created .env file from .env.example');
}

// Install dependencies
console.log('\n📦 Installing dependencies...');

try {
  console.log('Installing server dependencies...');
  execSync('npm install', { stdio: 'inherit', cwd: __dirname });
  
  console.log('Installing client dependencies...');
  execSync('npm install', { stdio: 'inherit', cwd: path.join(__dirname, 'client') });
  
  console.log('✅ Dependencies installed successfully!');
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
  process.exit(1);
}

// Setup database (SQLite fallback)
console.log('\n🗄️ Setting up database...');
try {
  const setupDb = require('./setup-database.js');
  console.log('✅ Database setup completed!');
} catch (error) {
  console.log('⚠️ Database setup skipped (will use in-memory storage)');
}

// Verify environment
console.log('\n🔍 Environment Check:');
const envVars = {
  'NODE_ENV': process.env.NODE_ENV || 'development',
  'PORT': process.env.PORT || '3002',
  'OPENAI_API_KEY': process.env.OPENAI_API_KEY ? '✅ Set' : '⚠️ Not set (will use fallback responses)'
};

Object.entries(envVars).forEach(([key, value]) => {
  console.log(`   ${key}: ${value}`);
});

console.log('\n🎉 Setup Complete!');
console.log('\n📋 Next Steps:');
console.log('   1. Start the application: npm run dev');
console.log('   2. Open http://localhost:3000 in your browser');
console.log('   3. Try analyzing a GitHub repository');
console.log('\n💡 Sample repositories to test:');
console.log('   • https://github.com/facebook/react');
console.log('   • https://github.com/microsoft/vscode');
console.log('   • https://github.com/nodejs/node');

console.log('\n🔧 Troubleshooting:');
console.log('   • If port 3000 is busy, the app will use the next available port');
console.log('   • Check server logs if repository analysis fails');
console.log('   • Ensure you have internet connection for GitHub access');

console.log('\n🚀 Ready to create amazing coding tutorials!');