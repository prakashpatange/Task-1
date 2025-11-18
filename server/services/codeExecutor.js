const { Docker } = require('node-docker-api');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class CodeExecutor {
  constructor() {
    this.docker = new Docker({ socketPath: '/var/run/docker.sock' });
    this.tempDir = path.join(__dirname, '../temp/execution');
    fs.ensureDirSync(this.tempDir);
  }

  async executeCode(code, language, filename = 'main') {
    const executionId = uuidv4();
    const workDir = path.join(this.tempDir, executionId);
    
    try {
      await fs.ensureDir(workDir);
      
      const config = this.getLanguageConfig(language);
      const codeFile = path.join(workDir, `${filename}${config.extension}`);
      
      await fs.writeFile(codeFile, code);
      
      // Create Docker container for safe execution
      const container = await this.docker.container.create({
        Image: config.image,
        Cmd: config.command(filename),
        WorkingDir: '/app',
        HostConfig: {
          Binds: [`${workDir}:/app`],
          Memory: 128 * 1024 * 1024, // 128MB limit
          CpuShares: 512,
          NetworkMode: 'none' // No network access
        },
        AttachStdout: true,
        AttachStderr: true
      });

      await container.start();
      
      // Set execution timeout
      const timeout = setTimeout(async () => {
        await container.kill();
      }, 10000); // 10 second timeout

      const stream = await container.logs({
        stdout: true,
        stderr: true,
        follow: true
      });

      let output = '';
      let error = '';

      stream.on('data', (chunk) => {
        const data = chunk.toString();
        if (chunk[0] === 1) { // stdout
          output += data.slice(8);
        } else if (chunk[0] === 2) { // stderr
          error += data.slice(8);
        }
      });

      await container.wait();
      clearTimeout(timeout);
      
      await container.remove();
      await fs.remove(workDir);

      return {
        success: !error,
        output: output.trim(),
        error: error.trim(),
        executionTime: Date.now()
      };

    } catch (err) {
      await fs.remove(workDir);
      return {
        success: false,
        output: '',
        error: `Execution failed: ${err.message}`,
        executionTime: Date.now()
      };
    }
  }

  getLanguageConfig(language) {
    const configs = {
      javascript: {
        image: 'node:18-alpine',
        extension: '.js',
        command: (filename) => ['node', `${filename}.js`]
      },
      python: {
        image: 'python:3.11-alpine',
        extension: '.py',
        command: (filename) => ['python', `${filename}.py`]
      },
      java: {
        image: 'openjdk:17-alpine',
        extension: '.java',
        command: (filename) => ['sh', '-c', `javac ${filename}.java && java ${filename}`]
      },
      cpp: {
        image: 'gcc:alpine',
        extension: '.cpp',
        command: (filename) => ['sh', '-c', `g++ ${filename}.cpp -o ${filename} && ./${filename}`]
      }
    };

    return configs[language] || configs.javascript;
  }

  async demonstrateError(code, language) {
    // Inject common errors for demonstration
    const errorVersions = {
      javascript: code.replace(/;/g, ''), // Remove semicolons
      python: code.replace(/:/g, ''), // Remove colons
      java: code.replace(/;/g, ''), // Remove semicolons
      cpp: code.replace(/;/g, '') // Remove semicolons
    };

    const errorCode = errorVersions[language] || code;
    return await this.executeCode(errorCode, language, 'error_demo');
  }
}

module.exports = CodeExecutor;