#!/usr/bin/env node

const axios = require('axios');
const chalk = require('chalk');

const API_BASE = 'http://localhost:3002/api';

console.log(chalk.blue.bold('🎬 Code Tutorial Video Automator - Live Demo'));
console.log(chalk.blue('================================================\n'));

async function checkServerHealth() {
  try {
    const response = await axios.get('http://localhost:3002/health');
    console.log(chalk.green('✅ Server is running'));
    console.log(chalk.gray(`   Uptime: ${Math.floor(response.data.uptime)}s`));
    console.log(chalk.gray(`   Environment: ${response.data.environment}`));
    return true;
  } catch (error) {
    console.log(chalk.red('❌ Server is not running'));
    console.log(chalk.yellow('   Please start the server with: npm run dev'));
    return false;
  }
}

async function demoRepositoryAnalysis() {
  console.log(chalk.yellow('\n📊 Demo: Repository Analysis'));
  console.log(chalk.gray('Analyzing a sample repository...\n'));

  const sampleRepo = 'https://github.com/facebook/react';
  
  try {
    console.log(chalk.blue(`🔍 Analyzing: ${sampleRepo}`));
    
    const startTime = Date.now();
    const response = await axios.post(`${API_BASE}/repository/analyze`, {
      repoUrl: sampleRepo
    }, { timeout: 60000 });
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    
    console.log(chalk.green(`✅ Analysis completed in ${duration}s`));
    console.log(chalk.gray(`   Repository: ${response.data.name}`));
    console.log(chalk.gray(`   Languages: ${response.data.languages.join(', ')}`));
    console.log(chalk.gray(`   Files analyzed: ${Object.keys(response.data.structure).length}`));
    console.log(chalk.gray(`   Commits found: ${response.data.commits.length}`));
    
    return response.data;
  } catch (error) {
    console.log(chalk.red('❌ Repository analysis failed'));
    console.log(chalk.gray(`   Error: ${error.message}`));
    return null;
  }
}

async function demoTutorialGeneration(repositoryData) {
  console.log(chalk.yellow('\n🤖 Demo: Tutorial Generation'));
  console.log(chalk.gray('Generating AI-powered tutorial...\n'));

  try {
    console.log(chalk.blue('🧠 Generating tutorial content...'));
    
    const startTime = Date.now();
    const response = await axios.post(`${API_BASE}/tutorial/generate`, {
      repositoryAnalysis: repositoryData
    }, { timeout: 120000 });
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    
    console.log(chalk.green(`✅ Tutorial generated in ${duration}s`));
    console.log(chalk.gray(`   Title: ${response.data.title}`));
    console.log(chalk.gray(`   Steps: ${response.data.steps.length}`));
    console.log(chalk.gray(`   Estimated duration: ${Math.floor(response.data.duration / 60)} minutes`));
    
    return response.data;
  } catch (error) {
    console.log(chalk.red('❌ Tutorial generation failed'));
    console.log(chalk.gray(`   Error: ${error.message}`));
    return null;
  }
}

async function demoVideoGeneration(tutorialData) {
  console.log(chalk.yellow('\n🎬 Demo: Video Generation'));
  console.log(chalk.gray('Creating interactive video tutorial...\n'));

  try {
    console.log(chalk.blue('🎥 Generating video content...'));
    
    const startTime = Date.now();
    const response = await axios.post(`${API_BASE}/video/generate`, {
      tutorial: tutorialData
    }, { timeout: 180000 });
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    
    console.log(chalk.green(`✅ Video generated in ${duration}s`));
    console.log(chalk.gray(`   Format: Interactive HTML`));
    console.log(chalk.gray(`   Steps: ${response.data.steps}`));
    console.log(chalk.gray(`   Duration: ${Math.floor(response.data.duration / 60)} minutes`));
    
    const videoUrl = `http://localhost:3002/videos/${tutorialData.id}.html`;
    console.log(chalk.cyan(`\n🚀 View your tutorial: ${videoUrl}`));
    
    return response.data;
  } catch (error) {
    console.log(chalk.red('❌ Video generation failed'));
    console.log(chalk.gray(`   Error: ${error.message}`));
    return null;
  }
}

async function runDemo() {
  console.log(chalk.blue('Starting comprehensive demo...\n'));
  
  // Check server health
  const serverRunning = await checkServerHealth();
  if (!serverRunning) {
    process.exit(1);
  }
  
  // Demo repository analysis
  const repositoryData = await demoRepositoryAnalysis();
  if (!repositoryData) {
    console.log(chalk.red('\n❌ Demo failed at repository analysis stage'));
    process.exit(1);
  }
  
  // Demo tutorial generation
  const tutorialData = await demoTutorialGeneration(repositoryData);
  if (!tutorialData) {
    console.log(chalk.red('\n❌ Demo failed at tutorial generation stage'));
    process.exit(1);
  }
  
  // Demo video generation
  const videoData = await demoVideoGeneration(tutorialData);
  if (!videoData) {
    console.log(chalk.red('\n❌ Demo failed at video generation stage'));
    process.exit(1);
  }
  
  // Success summary
  console.log(chalk.green.bold('\n🎉 Demo completed successfully!'));
  console.log(chalk.blue('\n📋 Summary:'));
  console.log(chalk.gray(`   ✅ Repository analyzed: ${repositoryData.name}`));
  console.log(chalk.gray(`   ✅ Tutorial generated: ${tutorialData.steps.length} steps`));
  console.log(chalk.gray(`   ✅ Video created: Interactive format`));
  
  console.log(chalk.cyan('\n🌐 Next Steps:'));
  console.log(chalk.gray('   1. Open http://localhost:3000 in your browser'));
  console.log(chalk.gray('   2. Try the full application with different repositories'));
  console.log(chalk.gray(`   3. View the generated tutorial: http://localhost:3002/videos/${tutorialData.id}.html`));
  
  console.log(chalk.yellow('\n💡 Pro Tips:'));
  console.log(chalk.gray('   • Add your OpenAI API key for better AI explanations'));
  console.log(chalk.gray('   • Try different programming languages and frameworks'));
  console.log(chalk.gray('   • Use the interactive controls in the generated videos'));
}

// Handle errors gracefully
process.on('unhandledRejection', (error) => {
  console.log(chalk.red('\n❌ Unexpected error occurred:'));
  console.log(chalk.gray(`   ${error.message}`));
  process.exit(1);
});

// Run the demo
runDemo().catch(error => {
  console.log(chalk.red('\n❌ Demo failed:'));
  console.log(chalk.gray(`   ${error.message}`));
  process.exit(1);
});