#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');

console.log('🎬 Generating Sample Tutorials from 3 Different Repositories');
console.log('=========================================================\n');

const sampleRepositories = [
  {
    url: 'https://github.com/facebook/react',
    name: 'React Framework',
    language: 'JavaScript/TypeScript',
    complexity: 'Advanced'
  },
  {
    url: 'https://github.com/microsoft/vscode',
    name: 'VS Code Editor',
    language: 'TypeScript',
    complexity: 'Expert'
  },
  {
    url: 'https://github.com/nodejs/node',
    name: 'Node.js Runtime',
    language: 'JavaScript/C++',
    complexity: 'Expert'
  }
];

const API_BASE = 'http://localhost:3002/api';

async function generateSampleTutorial(repo, index) {
  console.log(`\n📊 Processing Repository ${index + 1}/3: ${repo.name}`);
  console.log(`   URL: ${repo.url}`);
  console.log(`   Language: ${repo.language}`);
  console.log(`   Complexity: ${repo.complexity}\n`);

  try {
    // Step 1: Analyze Repository
    console.log('🔍 Step 1: Analyzing repository...');
    const analysisResponse = await axios.post(`${API_BASE}/repository/analyze`, {
      repoUrl: repo.url
    }, { timeout: 120000 });

    console.log(`   ✅ Analysis complete - ${analysisResponse.data.languages.join(', ')}`);

    // Step 2: Generate Tutorial
    console.log('🤖 Step 2: Generating AI tutorial...');
    const tutorialResponse = await axios.post(`${API_BASE}/tutorial/generate`, {
      repositoryAnalysis: analysisResponse.data
    }, { timeout: 180000 });

    console.log(`   ✅ Tutorial generated - ${tutorialResponse.data.steps.length} steps`);

    // Step 3: Create Video
    console.log('🎬 Step 3: Creating interactive video...');
    const videoResponse = await axios.post(`${API_BASE}/video/generate`, {
      tutorial: tutorialResponse.data
    }, { timeout: 240000 });

    console.log(`   ✅ Video created - ${Math.floor(videoResponse.data.duration / 60)} minutes`);

    // Save sample metadata
    const sampleData = {
      repository: repo,
      analysis: {
        id: analysisResponse.data.id,
        languages: analysisResponse.data.languages,
        filesAnalyzed: Object.keys(analysisResponse.data.structure).length,
        commits: analysisResponse.data.commits.length
      },
      tutorial: {
        id: tutorialResponse.data.id,
        title: tutorialResponse.data.title,
        steps: tutorialResponse.data.steps.length,
        duration: tutorialResponse.data.duration
      },
      video: {
        id: videoResponse.data.id,
        url: `http://localhost:3002/videos/${tutorialResponse.data.id}.html`,
        format: 'Interactive HTML',
        status: videoResponse.data.status
      },
      generatedAt: new Date().toISOString()
    };

    // Save to samples directory
    const samplesDir = path.join(__dirname, 'samples');
    await fs.ensureDir(samplesDir);
    
    const sampleFile = path.join(samplesDir, `sample-${index + 1}-${repo.name.toLowerCase().replace(/\s+/g, '-')}.json`);
    await fs.writeJSON(sampleFile, sampleData, { spaces: 2 });

    console.log(`   💾 Sample saved: ${sampleFile}`);
    console.log(`   🌐 View tutorial: ${sampleData.video.url}`);

    return sampleData;

  } catch (error) {
    console.error(`   ❌ Failed to generate sample for ${repo.name}:`);
    console.error(`      ${error.message}`);
    return null;
  }
}

async function generateAllSamples() {
  console.log('🚀 Starting sample generation process...\n');

  // Check if server is running
  try {
    await axios.get(`${API_BASE.replace('/api', '')}/health`, { timeout: 5000 });
    console.log('✅ Server is running and ready\n');
  } catch (error) {
    console.error('❌ Server is not running. Please start with: npm run dev');
    process.exit(1);
  }

  const results = [];
  const startTime = Date.now();

  for (let i = 0; i < sampleRepositories.length; i++) {
    const result = await generateSampleTutorial(sampleRepositories[i], i);
    if (result) {
      results.push(result);
    }
  }

  const totalTime = ((Date.now() - startTime) / 1000 / 60).toFixed(1);

  // Generate summary report
  const summary = {
    totalRepositories: sampleRepositories.length,
    successfulGenerations: results.length,
    failedGenerations: sampleRepositories.length - results.length,
    totalProcessingTime: `${totalTime} minutes`,
    samples: results,
    generatedAt: new Date().toISOString()
  };

  const summaryFile = path.join(__dirname, 'samples', 'generation-summary.json');
  await fs.writeJSON(summaryFile, summary, { spaces: 2 });

  // Create HTML index for easy viewing
  const htmlIndex = generateHTMLIndex(results);
  const indexFile = path.join(__dirname, 'samples', 'index.html');
  await fs.writeFile(indexFile, htmlIndex);

  console.log('\n🎉 Sample Generation Complete!');
  console.log('================================');
  console.log(`✅ Successfully generated: ${results.length}/${sampleRepositories.length} tutorials`);
  console.log(`⏱️  Total processing time: ${totalTime} minutes`);
  console.log(`📁 Samples directory: ${path.join(__dirname, 'samples')}`);
  console.log(`📊 Summary report: ${summaryFile}`);
  console.log(`🌐 HTML index: ${indexFile}`);

  console.log('\n🔗 Generated Tutorial Links:');
  results.forEach((result, index) => {
    console.log(`   ${index + 1}. ${result.repository.name}: ${result.video.url}`);
  });

  console.log('\n💡 Next Steps:');
  console.log('   • Open the HTML index file in your browser');
  console.log('   • Review the generated tutorials');
  console.log('   • Share the sample links for demonstration');
}

function generateHTMLIndex(results) {
  return `
<!DOCTYPE html>
<html>
<head>
    <title>Code Tutorial Video Automator - Sample Tutorials</title>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; margin: 40px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        h1 { color: #2d3748; text-align: center; margin-bottom: 40px; }
        .sample { background: #f7fafc; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #4299e1; }
        .sample h3 { color: #2d3748; margin-top: 0; }
        .stats { display: flex; gap: 20px; margin: 15px 0; }
        .stat { background: white; padding: 10px 15px; border-radius: 6px; border: 1px solid #e2e8f0; }
        .stat-label { font-size: 12px; color: #718096; text-transform: uppercase; }
        .stat-value { font-size: 18px; font-weight: bold; color: #2d3748; }
        .btn { display: inline-block; padding: 12px 24px; background: #4299e1; color: white; text-decoration: none; border-radius: 6px; margin: 10px 10px 0 0; }
        .btn:hover { background: #3182ce; }
        .meta { color: #718096; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🎬 Code Tutorial Video Automator - Sample Tutorials</h1>
        <p style="text-align: center; color: #718096; margin-bottom: 40px;">
            Generated ${results.length} interactive coding tutorials from different programming languages and complexity levels.
        </p>
        
        ${results.map((result, index) => `
        <div class="sample">
            <h3>${index + 1}. ${result.repository.name}</h3>
            <p><strong>Repository:</strong> <a href="${result.repository.url}" target="_blank">${result.repository.url}</a></p>
            <p><strong>Languages:</strong> ${result.analysis.languages.join(', ')}</p>
            <p><strong>Complexity:</strong> ${result.repository.complexity}</p>
            
            <div class="stats">
                <div class="stat">
                    <div class="stat-label">Files Analyzed</div>
                    <div class="stat-value">${result.analysis.filesAnalyzed}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Tutorial Steps</div>
                    <div class="stat-value">${result.tutorial.steps}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Duration</div>
                    <div class="stat-value">${Math.floor(result.tutorial.duration / 60)}m</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Commits</div>
                    <div class="stat-value">${result.analysis.commits}</div>
                </div>
            </div>
            
            <a href="${result.video.url}" target="_blank" class="btn">🚀 View Interactive Tutorial</a>
            <a href="${result.repository.url}" target="_blank" class="btn" style="background: #48bb78;">📂 View Source Code</a>
            
            <div class="meta">
                Generated: ${new Date(result.generatedAt).toLocaleString()}
            </div>
        </div>
        `).join('')}
        
        <div style="text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="color: #718096;">
                Built with React, Node.js, OpenAI, and modern web technologies<br>
                <strong>Code Tutorial Video Automator</strong> - Automated coding education at scale
            </p>
        </div>
    </div>
</body>
</html>
  `;
}

// Handle errors gracefully
process.on('unhandledRejection', (error) => {
  console.error('\n❌ Unexpected error:', error.message);
  process.exit(1);
});

// Run the sample generation
generateAllSamples().catch(error => {
  console.error('\n❌ Sample generation failed:', error.message);
  process.exit(1);
});