const puppeteer = require('puppeteer');
const fs = require('fs-extra');
const path = require('path');

class TerminalCapture {
  constructor() {
    this.outputDir = path.join(__dirname, '../public/videos');
  }

  async captureTerminalOutput(commands, tutorialId) {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1200, height: 800 });

      // Create terminal-like HTML
      const terminalHTML = this.generateTerminalHTML(commands);
      await page.setContent(terminalHTML);

      const frames = [];
      
      for (let i = 0; i < commands.length; i++) {
        const command = commands[i];
        
        // Simulate typing command
        await page.evaluate((cmd, index) => {
          const terminal = document.getElementById('terminal');
          const prompt = document.createElement('div');
          prompt.className = 'prompt-line';
          prompt.innerHTML = `<span class="prompt">$ </span><span class="command">${cmd.command}</span>`;
          terminal.appendChild(prompt);
          
          // Add output
          if (cmd.output) {
            const output = document.createElement('div');
            output.className = 'output';
            output.textContent = cmd.output;
            terminal.appendChild(output);
          }
          
          // Add error if exists
          if (cmd.error) {
            const error = document.createElement('div');
            error.className = 'error';
            error.textContent = cmd.error;
            terminal.appendChild(error);
          }
          
          terminal.scrollTop = terminal.scrollHeight;
        }, command, i);

        // Capture frame
        const frameDir = path.join(this.outputDir, `frames_${tutorialId}`);
        await fs.ensureDir(frameDir);
        
        await page.screenshot({
          path: path.join(frameDir, `frame_${i}.png`),
          fullPage: false
        });

        frames.push(`frame_${i}.png`);
        
        // Wait for animation
        await page.waitForTimeout(1000);
      }

      return {
        frames,
        frameDir: `frames_${tutorialId}`,
        totalFrames: frames.length
      };

    } finally {
      await browser.close();
    }
  }

  generateTerminalHTML(commands) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            margin: 0;
            padding: 20px;
            background: #1e1e1e;
            font-family: 'Monaco', 'Menlo', monospace;
            color: #d4d4d4;
          }
          #terminal {
            background: #0c0c0c;
            border-radius: 8px;
            padding: 20px;
            height: 600px;
            overflow-y: auto;
            border: 1px solid #333;
          }
          .prompt-line {
            margin: 5px 0;
            display: flex;
            align-items: center;
          }
          .prompt {
            color: #00ff00;
            font-weight: bold;
          }
          .command {
            color: #ffffff;
            margin-left: 5px;
          }
          .output {
            color: #d4d4d4;
            margin: 5px 0 5px 20px;
            white-space: pre-wrap;
          }
          .error {
            color: #ff6b6b;
            margin: 5px 0 5px 20px;
            white-space: pre-wrap;
          }
          .cursor {
            background: #00ff00;
            animation: blink 1s infinite;
          }
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0; }
          }
        </style>
      </head>
      <body>
        <div id="terminal">
          <div class="prompt-line">
            <span class="prompt">$</span>
            <span class="cursor">&nbsp;</span>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

module.exports = TerminalCapture;