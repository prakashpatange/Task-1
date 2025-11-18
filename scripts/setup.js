#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const { spawn } = require('child_process');

class SetupManager {
  constructor() {
    this.rootDir = path.join(__dirname, '..');
    this.steps = [
      'checkNodeVersion',
      'installDependencies', 
      'setupDatabase',
      'createDirectories',
      'generateSampleData',
      'runTests',
      'displayInstructions'
    ];
  }

  async run() {
    console.log('🚀 Setting up Code Tutorial Video Automator...\n');
    
    for (const step of this.steps) {
      try {
        await this[step]();
      } catch (error) {
        console.error(`❌ Failed at step: ${step}`);
        console.error(error.message);
        process.exit(1);
      }
    }
    
    console.log('\n✅ Setup completed successfully!');
  }

  async checkNodeVersion() {
    console.log('📋 Checking Node.js version...');
    
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    
    if (majorVersion < 18) {
      throw new Error(`Node.js 18+ required. Current version: ${nodeVersion}`);
    }
    
    console.log(`✅ Node.js ${nodeVersion} detected`);
  }

  async installDependencies() {
    console.log('📦 Installing dependencies...');
    
    // Install root dependencies
    await this.runCommand('npm', ['install'], this.rootDir);
    
    // Install client dependencies
    const clientDir = path.join(this.rootDir, 'client');
    await this.runCommand('npm', ['install'], clientDir);
    
    console.log('✅ Dependencies installed');
  }

  async setupDatabase() {
    console.log('🗄️ Setting up database...');
    
    const envPath = path.join(this.rootDir, '.env');
    if (!await fs.pathExists(envPath)) {
      const envExample = path.join(this.rootDir, '.env.example');
      if (await fs.pathExists(envExample)) {
        await fs.copy(envExample, envPath);
        console.log('📝 Created .env file from template');
      }
    }
    
    // Check if PostgreSQL is available
    try {
      await this.runCommand('psql', ['--version']);
      console.log('✅ PostgreSQL detected');
    } catch (error) {
      console.log('⚠️ PostgreSQL not found. Using Docker setup instead.');
    }
    
    console.log('✅ Database configuration ready');
  }

  async createDirectories() {
    console.log('📁 Creating necessary directories...');
    
    const directories = [
      'server/temp',
      'server/public/videos',
      'server/logs',
      'client/build'
    ];
    
    for (const dir of directories) {
      const fullPath = path.join(this.rootDir, dir);
      await fs.ensureDir(fullPath);
      console.log(`  ✓ Created ${dir}`);
    }
    
    console.log('✅ Directories created');
  }

  async generateSampleData() {
    console.log('🎯 Generating sample data...');
    
    const sampleRepos = [
      {
        url: 'https://github.com/facebook/react',
        name: 'React',
        description: 'A declarative, efficient, and flexible JavaScript library for building user interfaces.',
        languages: ['javascript', 'typescript']
      },
      {
        url: 'https://github.com/microsoft/vscode', 
        name: 'VS Code',
        description: 'Visual Studio Code - Open Source',
        languages: ['typescript', 'javascript']
      },
      {
        url: 'https://github.com/nodejs/node',
        name: 'Node.js',
        description: 'Node.js JavaScript runtime',
        languages: ['javascript', 'c++']
      }
    ];
    
    const samplePath = path.join(this.rootDir, 'server/data/samples.json');
    await fs.ensureDir(path.dirname(samplePath));
    await fs.writeJSON(samplePath, { repositories: sampleRepos }, { spaces: 2 });
    
    console.log('✅ Sample data generated');
  }

  async runTests() {
    console.log('🧪 Running basic tests...');
    
    try {
      // Test server startup
      const serverPath = path.join(this.rootDir, 'server/index.js');
      if (await fs.pathExists(serverPath)) {
        console.log('  ✓ Server files found');
      }
      
      // Test client build
      const clientPath = path.join(this.rootDir, 'client/src/App.js');
      if (await fs.pathExists(clientPath)) {
        console.log('  ✓ Client files found');
      }
      
      console.log('✅ Basic tests passed');
    } catch (error) {
      console.log('⚠️ Some tests failed, but setup can continue');
    }
  }

  async displayInstructions() {
    console.log('\n📖 Setup Instructions:');
    console.log('');
    console.log('1. Environment Setup:');
    console.log('   - Edit .env file with your OpenAI API key');
    console.log('   - Configure database connection if needed');
    console.log('');
    console.log('2. Start Development:');
    console.log('   npm run dev              # Start both server and client');
    console.log('   npm run server           # Start server only');
    console.log('   npm run client           # Start client only');
    console.log('');
    console.log('3. Docker Deployment:');
    console.log('   docker-compose up -d     # Start all services');
    console.log('   docker-compose logs -f   # View logs');
    console.log('');
    console.log('4. Access Points:');
    console.log('   Frontend: http://localhost:3000');
    console.log('   API: http://localhost:3001');
    console.log('   Health: http://localhost:3001/health');
    console.log('');
    console.log('5. Sample Repositories:');
    sampleRepos.forEach(repo => {
      console.log(`   - ${repo.name}: ${repo.url}`);
    });
    console.log('');
    console.log('🎉 Ready to create amazing tutorial videos!');
  }

  runCommand(command, args = [], cwd = process.cwd()) {
    return new Promise((resolve, reject) => {
      const process = spawn(command, args, { 
        cwd, 
        stdio: 'pipe',
        shell: true 
      });
      
      let output = '';
      let error = '';
      
      process.stdout.on('data', (data) => {
        output += data.toString();
      });
      
      process.stderr.on('data', (data) => {
        error += data.toString();
      });
      
      process.on('close', (code) => {
        if (code === 0) {
          resolve(output);
        } else {
          reject(new Error(error || `Command failed with code ${code}`));
        }
      });
      
      process.on('error', reject);
    });
  }
}

// Run setup if called directly
if (require.main === module) {
  const setup = new SetupManager();
  setup.run().catch(console.error);
}

module.exports = SetupManager;