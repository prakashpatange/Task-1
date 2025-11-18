#!/usr/bin/env node

/**
 * Sample Tutorial Generator
 * Generates tutorials from 3 different repositories to demonstrate system capabilities
 */

const axios = require('axios');
const fs = require('fs-extra');
const path = require('path');

const API_BASE = 'http://localhost:5000/api';

const SAMPLE_REPOSITORIES = [
  {
    url: 'https://github.com/microsoft/calculator',
    name: 'Calculator',
    description: 'Windows Calculator app - C++ and XAML',
    expectedLanguages: ['cpp', 'xml']
  },
  {
    url: 'https://github.com/facebook/create-react-app',
    name: 'Create React App',
    description: 'React application generator - JavaScript',
    expectedLanguages: ['javascript']
  },
  {
    url: 'https://github.com/python/cpython',
    name: 'CPython',
    description: 'Python interpreter implementation - C and Python',
    expectedLanguages: ['c', 'python']
  }
];

class SampleGenerator {
  constructor() {
    this.results = [];
    this.outputDir = path.join(__dirname, '../samples');
    fs.ensureDirSync(this.outputDir);
  }

  async generateAllSamples() {
    console.log('🚀 Starting sample tutorial generation...\n');
    
    for (let i = 0; i < SAMPLE_REPOSITORIES.length; i++) {
      const repo = SAMPLE_REPOSITORIES[i];
      console.log(`📁 Processing repository ${i + 1}/3: ${repo.name}`);
      
      try {
        const result = await this.generateSampleTutorial(repo);
        this.results.push(result);
        console.log(`✅ Successfully generated tutorial for ${repo.name}\n`);
      } catch (error) {
        console.error(`❌ Failed to generate tutorial for ${repo.name}:`, error.message);
        this.results.push({
          repository: repo,
          error: error.message,
          success: false
        });
      }
    }
    
    await this.generateReport();
    console.log('📊 Sample generation complete! Check the samples/ directory for results.');
  }

  async generateSampleTutorial(repository) {
    const startTime = Date.now();
    
    // Step 1: Analyze repository
    console.log('  🔍 Analyzing repository structure...');
    const analysisResponse = await axios.post(`${API_BASE}/repository/analyze`, {
      repoUrl: repository.url
    });
    const analysis = analysisResponse.data;
    
    // Step 2: Generate tutorial
    console.log('  🤖 Generating AI tutorial content...');
    const tutorialResponse = await axios.post(`${API_BASE}/tutorial/generate`, {
      repositoryAnalysis: analysis
    });
    const tutorial = tutorialResponse.data;
    
    // Step 3: Generate video
    console.log('  🎬 Creating video tutorial...');
    const videoResponse = await axios.post(`${API_BASE}/video/generate`, {
      tutorial: tutorial
    });
    const video = videoResponse.data;
    
    const endTime = Date.now();
    const duration = Math.round((endTime - startTime) / 1000);
    
    // Save results
    const result = {
      repository,
      analysis: {
        languages: analysis.languages,
        filesAnalyzed: Object.keys(analysis.structure).length,
        commits: analysis.commits.length
      },
      tutorial: {
        title: tutorial.title,
        steps: tutorial.steps.length,
        estimatedDuration: tutorial.duration
      },
      video: {
        duration: video.duration,
        frames: video.frames
      },
      generationTime: duration,
      success: true
    };
    
    await this.saveSampleData(repository.name, {
      analysis,
      tutorial,
      video,
      metadata: result
    });
    
    return result;
  }

  async saveSampleData(repoName, data) {
    const sanitizedName = repoName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    const sampleDir = path.join(this.outputDir, sanitizedName);
    fs.ensureDirSync(sampleDir);
    
    // Save individual components
    await fs.writeJSON(path.join(sampleDir, 'analysis.json'), data.analysis, { spaces: 2 });
    await fs.writeJSON(path.join(sampleDir, 'tutorial.json'), data.tutorial, { spaces: 2 });
    await fs.writeJSON(path.join(sampleDir, 'video.json'), data.video, { spaces: 2 });
    await fs.writeJSON(path.join(sampleDir, 'metadata.json'), data.metadata, { spaces: 2 });
    
    // Generate HTML preview
    const htmlPreview = this.generateHTMLPreview(data.tutorial);
    await fs.writeFile(path.join(sampleDir, 'preview.html'), htmlPreview);
    
    console.log(`  💾 Saved sample data to: ${sampleDir}`);
  }

  generateHTMLPreview(tutorial) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${tutorial.title} - Tutorial Preview</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .header {
            background: white;
            padding: 30px;
            border-radius: 8px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .title {
            color: #2563eb;
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .overview {
            color: #6b7280;
            font-size: 1.2em;
        }
        .stats {
            display: flex;
            gap: 30px;
            margin-top: 20px;
        }
        .stat {
            text-align: center;
        }
        .stat-value {
            font-size: 2em;
            font-weight: bold;
            color: #059669;
        }
        .stat-label {
            color: #6b7280;
            font-size: 0.9em;
        }
        .step {
            background: white;
            margin-bottom: 20px;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .step-header {
            background: #1f2937;
            color: white;
            padding: 20px;
        }
        .step-title {
            font-size: 1.3em;
            margin-bottom: 10px;
        }
        .step-description {
            color: #d1d5db;
        }
        .step-content {
            padding: 20px;
        }
        .code-preview {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 4px;
            padding: 15px;
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 14px;
            overflow-x: auto;
            white-space: pre;
            color: #495057;
        }
        .highlights {
            margin-top: 15px;
        }
        .highlight-item {
            display: inline-block;
            background: #e3f2fd;
            color: #1565c0;
            padding: 4px 8px;
            border-radius: 4px;
            margin: 2px;
            font-size: 0.8em;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="title">${tutorial.title}</h1>
        <p class="overview">${tutorial.overview}</p>
        <div class="stats">
            <div class="stat">
                <div class="stat-value">${tutorial.steps.length}</div>
                <div class="stat-label">Steps</div>
            </div>
            <div class="stat">
                <div class="stat-value">${Math.floor(tutorial.duration / 60)}</div>
                <div class="stat-label">Minutes</div>
            </div>
            <div class="stat">
                <div class="stat-value">${tutorial.steps.reduce((sum, step) => sum + step.highlights.length, 0)}</div>
                <div class="stat-label">Key Points</div>
            </div>
        </div>
    </div>

    ${tutorial.steps.map(step => `
        <div class="step">
            <div class="step-header">
                <h2 class="step-title">Step ${step.id}: ${step.title}</h2>
                <p class="step-description">${step.description}</p>
            </div>
            <div class="step-content">
                <div class="code-preview">${step.code.substring(0, 500)}${step.code.length > 500 ? '...' : ''}</div>
                ${step.highlights.length > 0 ? `
                    <div class="highlights">
                        <strong>Key Points:</strong><br>
                        ${step.highlights.map(h => `<span class="highlight-item">${h.type}: ${h.name}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('')}
</body>
</html>`;
  }

  async generateReport() {
    const report = {
      generatedAt: new Date().toISOString(),
      totalRepositories: SAMPLE_REPOSITORIES.length,
      successfulGenerations: this.results.filter(r => r.success).length,
      failedGenerations: this.results.filter(r => !r.success).length,
      results: this.results,
      summary: {
        totalSteps: this.results.reduce((sum, r) => sum + (r.tutorial?.steps || 0), 0),
        totalDuration: this.results.reduce((sum, r) => sum + (r.tutorial?.estimatedDuration || 0), 0),
        languagesCovered: [...new Set(this.results.flatMap(r => r.analysis?.languages || []))],
        averageGenerationTime: Math.round(
          this.results.reduce((sum, r) => sum + (r.generationTime || 0), 0) / this.results.length
        )
      }
    };
    
    await fs.writeJSON(path.join(this.outputDir, 'generation-report.json'), report, { spaces: 2 });
    
    // Generate markdown report
    const markdownReport = this.generateMarkdownReport(report);
    await fs.writeFile(path.join(this.outputDir, 'REPORT.md'), markdownReport);
  }

  generateMarkdownReport(report) {
    return `# Sample Tutorial Generation Report

Generated on: ${new Date(report.generatedAt).toLocaleString()}

## Summary

- **Total Repositories**: ${report.totalRepositories}
- **Successful Generations**: ${report.successfulGenerations}
- **Failed Generations**: ${report.failedGenerations}
- **Success Rate**: ${Math.round((report.successfulGenerations / report.totalRepositories) * 100)}%

## Statistics

- **Total Tutorial Steps**: ${report.summary.totalSteps}
- **Total Estimated Duration**: ${Math.floor(report.summary.totalDuration / 60)} minutes
- **Languages Covered**: ${report.summary.languagesCovered.join(', ')}
- **Average Generation Time**: ${report.summary.averageGenerationTime} seconds

## Results

${report.results.map(result => `
### ${result.repository.name}

- **Repository**: ${result.repository.url}
- **Status**: ${result.success ? '✅ Success' : '❌ Failed'}
${result.success ? `
- **Languages Detected**: ${result.analysis.languages.join(', ')}
- **Files Analyzed**: ${result.analysis.filesAnalyzed}
- **Tutorial Steps**: ${result.tutorial.steps}
- **Estimated Duration**: ${Math.floor(result.tutorial.estimatedDuration / 60)} minutes
- **Generation Time**: ${result.generationTime} seconds
` : `
- **Error**: ${result.error}
`}
`).join('')}

## Files Generated

Each successful tutorial includes:
- \`analysis.json\` - Repository analysis data
- \`tutorial.json\` - Generated tutorial content
- \`video.json\` - Video generation metadata
- \`preview.html\` - HTML preview of the tutorial
- \`metadata.json\` - Generation statistics

## Usage

To view a tutorial preview, open the \`preview.html\` file in any web browser.
`;
  }
}

// Main execution
async function main() {
  const generator = new SampleGenerator();
  
  try {
    await generator.generateAllSamples();
  } catch (error) {
    console.error('❌ Sample generation failed:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = SampleGenerator;