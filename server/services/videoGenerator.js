const puppeteer = require('puppeteer');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const database = require('../models/database');

class VideoGenerator {
  constructor() {
    this.outputDir = path.join(__dirname, '../public/videos');
    fs.ensureDirSync(this.outputDir);
  }

  async generateVideo(tutorial) {
    const videoId = uuidv4();
    const videoPath = path.join(this.outputDir, `${tutorial.id}.json`);
    
    // Create video metadata
    const videoData = {
      id: videoId,
      tutorialId: tutorial.id,
      title: tutorial.title,
      steps: tutorial.steps.length,
      duration: tutorial.duration,
      format: 'Interactive HTML',
      created: new Date().toISOString(),
      status: 'processing'
    };
    
    // Save video info
    await fs.writeJSON(videoPath, videoData, { spaces: 2 });
    
    // Generate enhanced HTML with animations
    const htmlContent = this.generateVideoHTML(tutorial);
    const htmlPath = path.join(this.outputDir, `${tutorial.id}.html`);
    await fs.writeFile(htmlPath, htmlContent);
    
    // Generate interactive JavaScript
    const jsContent = this.generateInteractiveJS(tutorial);
    const jsPath = path.join(this.outputDir, `${tutorial.id}.js`);
    await fs.writeFile(jsPath, jsContent);
    
    // Update video status
    videoData.status = 'completed';
    videoData.filePath = htmlPath;
    videoData.framesCount = tutorial.steps.length * 10;
    
    // Save to database (skip if database not available)
    try {
      await database.saveVideo(videoData);
    } catch (dbError) {
      console.log('Database save failed, continuing without persistence');
    }
    
    return {
      id: videoId,
      videoPath: htmlPath,
      duration: tutorial.duration,
      steps: tutorial.steps.length,
      status: 'completed'
    };
  }

  generateVideoHTML(tutorial) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${tutorial.title}</title>
        <style>
          body {
            font-family: 'Monaco', 'Menlo', monospace;
            background: #1e1e1e;
            color: #d4d4d4;
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 1200px;
            margin: 0 auto;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .title {
            font-size: 2.5em;
            color: #569cd6;
            margin-bottom: 10px;
          }
          .overview {
            font-size: 1.2em;
            color: #9cdcfe;
            margin-bottom: 20px;
          }
          .step {
            margin-bottom: 40px;
            opacity: 0;
            transform: translateY(20px);
            transition: all 0.8s ease-in-out;
          }
          .step.active {
            opacity: 1;
            transform: translateY(0);
          }
          .step.completed {
            opacity: 0.3;
            transform: translateY(-10px);
          }
          .step-title {
            font-size: 1.8em;
            color: #4ec9b0;
            margin-bottom: 15px;
          }
          .step-description {
            font-size: 1.1em;
            margin-bottom: 20px;
            line-height: 1.6;
          }
          .code-container {
            background: #252526;
            border-radius: 8px;
            padding: 20px;
            overflow-x: auto;
            position: relative;
          }
          .code {
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 14px;
            line-height: 1.5;
            white-space: pre;
          }
          .highlight {
            background: rgba(255, 255, 0, 0.3);
            animation: pulse 2s infinite;
            border-radius: 3px;
            padding: 2px 4px;
            margin: 0 2px;
          }
          @keyframes pulse {
            0%, 100% { 
              opacity: 0.3;
              transform: scale(1);
            }
            50% { 
              opacity: 0.7;
              transform: scale(1.02);
            }
          }
          .typing-animation {
            border-right: 2px solid #58a6ff;
            animation: blink 1s infinite;
          }
          @keyframes blink {
            0%, 50% { border-color: transparent; }
            51%, 100% { border-color: #58a6ff; }
          }
          .controls {
            position: fixed;
            bottom: 20px;
            right: 20px;
            display: flex;
            gap: 10px;
            z-index: 1000;
          }
          .control-btn {
            padding: 10px 15px;
            background: #1f6feb;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            transition: background 0.2s;
          }
          .control-btn:hover {
            background: #2ea043;
          }
          .control-btn:disabled {
            background: #484f58;
            cursor: not-allowed;
          }
          .progress {
            position: fixed;
            top: 0;
            left: 0;
            height: 4px;
            background: #007acc;
            transition: width 0.3s ease;
          }
        </style>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js"></script>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-javascript.min.js"></script>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-python.min.js"></script>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/components/prism-java.min.js"></script>
        <link href="https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-dark.min.css" rel="stylesheet">
      </head>
      <body>
        <div class="progress" id="progress"></div>
        <div class="container">
          <div class="header">
            <h1 class="title">${tutorial.title}</h1>
            <p class="overview">${tutorial.overview}</p>
          </div>
          <div id="steps">
            ${tutorial.steps.map(step => `
              <div class="step" data-step="${step.id}">
                <h2 class="step-title">Step ${step.id}: ${step.title}</h2>
                <p class="step-description">${step.description}</p>
                <div class="code-container">
                  <pre class="code language-${step.language}"><code>${this.escapeHtml(step.code)}</code></pre>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div class="controls">
          <button class="control-btn" id="prevBtn" onclick="previousStep()">⏮ Previous</button>
          <button class="control-btn" id="playBtn" onclick="toggleAutoPlay()">▶ Play</button>
          <button class="control-btn" id="nextBtn" onclick="nextStep()">Next ⏭</button>
          <button class="control-btn" id="speedBtn" onclick="toggleSpeed()">1x Speed</button>
        </div>
        
        <script src="${tutorial.id}.js"></script>
      </body>
      </html>
    `;
  }

  // Simplified recording - just return success
  async recordSteps(steps) {
    return {
      frames: steps.length,
      duration: steps.reduce((sum, step) => sum + step.duration, 0)
    };
  }

  generateInteractiveJS(tutorial) {
    return `
      let currentStep = 0;
      let isPlaying = false;
      let playSpeed = 1;
      let autoPlayInterval;
      const steps = document.querySelectorAll('.step');
      const progress = document.getElementById('progress');
      const playBtn = document.getElementById('playBtn');
      const speedBtn = document.getElementById('speedBtn');
      const prevBtn = document.getElementById('prevBtn');
      const nextBtn = document.getElementById('nextBtn');
      
      const stepDurations = ${JSON.stringify(tutorial.steps.map(s => s.duration * 1000))};
      
      function showStep(index, animate = true) {
        steps.forEach((step, i) => {
          step.classList.remove('active', 'completed');
          if (i < index) {
            step.classList.add('completed');
          } else if (i === index) {
            step.classList.add('active');
          }
        });
        
        const progressPercent = ((index + 1) / steps.length) * 100;
        progress.style.width = progressPercent + '%';
        
        // Update button states
        prevBtn.disabled = index === 0;
        nextBtn.disabled = index === steps.length - 1;
        
        // Highlight code with typing animation
        if (animate) {
          const currentStepEl = steps[index];
          const codeEl = currentStepEl.querySelector('code');
          if (codeEl) {
            simulateTyping(codeEl);
          }
        }
        
        // Scroll to current step
        steps[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      
      function simulateTyping(codeEl) {
        const originalText = codeEl.textContent;
        codeEl.textContent = '';
        codeEl.classList.add('typing-animation');
        
        let i = 0;
        const typeInterval = setInterval(() => {
          if (i < originalText.length) {
            codeEl.textContent += originalText[i];
            i++;
          } else {
            clearInterval(typeInterval);
            codeEl.classList.remove('typing-animation');
            Prism.highlightElement(codeEl);
          }
        }, 20);
      }
      
      function nextStep() {
        if (currentStep < steps.length - 1) {
          currentStep++;
          showStep(currentStep);
        } else if (isPlaying) {
          stopAutoPlay();
        }
      }
      
      function previousStep() {
        if (currentStep > 0) {
          currentStep--;
          showStep(currentStep);
        }
      }
      
      function toggleAutoPlay() {
        if (isPlaying) {
          stopAutoPlay();
        } else {
          startAutoPlay();
        }
      }
      
      function startAutoPlay() {
        isPlaying = true;
        playBtn.textContent = '⏸ Pause';
        
        const duration = stepDurations[currentStep] / playSpeed;
        autoPlayInterval = setTimeout(() => {
          nextStep();
          if (isPlaying && currentStep < steps.length - 1) {
            startAutoPlay();
          }
        }, duration);
      }
      
      function stopAutoPlay() {
        isPlaying = false;
        playBtn.textContent = '▶ Play';
        if (autoPlayInterval) {
          clearTimeout(autoPlayInterval);
        }
      }
      
      function toggleSpeed() {
        const speeds = [0.5, 1, 1.5, 2];
        const currentIndex = speeds.indexOf(playSpeed);
        playSpeed = speeds[(currentIndex + 1) % speeds.length];
        speedBtn.textContent = playSpeed + 'x Speed';
        
        if (isPlaying) {
          stopAutoPlay();
          startAutoPlay();
        }
      }
      
      // Keyboard controls
      document.addEventListener('keydown', (e) => {
        switch(e.key) {
          case 'ArrowRight':
          case ' ':
            e.preventDefault();
            nextStep();
            break;
          case 'ArrowLeft':
            e.preventDefault();
            previousStep();
            break;
          case 'Enter':
            e.preventDefault();
            toggleAutoPlay();
            break;
        }
      });
      
      // Initialize
      showStep(0, false);
      
      // Auto-start after 2 seconds
      setTimeout(() => {
        if (!isPlaying) {
          startAutoPlay();
        }
      }, 2000);
    `;
  }

  escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

module.exports = VideoGenerator;