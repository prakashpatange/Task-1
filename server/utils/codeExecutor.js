const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class CodeExecutor {
  constructor() {
    this.tempDir = path.join(__dirname, '../temp/execution');
    fs.ensureDirSync(this.tempDir);
    this.timeout = 10000; // 10 seconds timeout
  }

  async executeCode(code, language, input = '') {
    const executionId = uuidv4();
    const executionDir = path.join(this.tempDir, executionId);
    
    try {
      await fs.ensureDir(executionDir);
      
      const result = await this.runCode(code, language, executionDir, input);
      
      // Cleanup
      await fs.remove(executionDir);
      
      return result;
    } catch (error) {
      // Ensure cleanup on error
      if (await fs.pathExists(executionDir)) {
        await fs.remove(executionDir);
      }
      throw error;
    }
  }

  async runCode(code, language, workDir, input) {
    const config = this.getLanguageConfig(language);
    if (!config) {
      throw new Error(`Unsupported language: ${language}`);
    }

    // Write code to file
    const codeFile = path.join(workDir, config.filename);
    await fs.writeFile(codeFile, code);

    // Compile if needed
    if (config.compile) {
      await this.executeCommand(config.compile, workDir);
    }

    // Execute
    const result = await this.executeCommand(config.run, workDir, input);
    return {
      output: result.stdout,
      error: result.stderr,
      exitCode: result.exitCode,
      language,
      executionTime: result.executionTime
    };
  }

  getLanguageConfig(language) {
    const configs = {
      javascript: {
        filename: 'code.js',
        run: 'node code.js'
      },
      python: {
        filename: 'code.py',
        run: 'python3 code.py'
      },
      java: {
        filename: 'Main.java',
        compile: 'javac Main.java',
        run: 'java Main'
      },
      cpp: {
        filename: 'code.cpp',
        compile: 'g++ -o code code.cpp',
        run: './code'
      },
      c: {
        filename: 'code.c',
        compile: 'gcc -o code code.c',
        run: './code'
      }
    };

    return configs[language];
  }

  executeCommand(command, workDir, input = '') {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      const [cmd, ...args] = command.split(' ');
      
      const process = spawn(cmd, args, {
        cwd: workDir,
        stdio: ['pipe', 'pipe', 'pipe'],
        timeout: this.timeout
      });

      let stdout = '';
      let stderr = '';

      process.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      process.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      // Send input if provided
      if (input) {
        process.stdin.write(input);
        process.stdin.end();
      }

      process.on('close', (code) => {
        const executionTime = Date.now() - startTime;
        resolve({
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          exitCode: code,
          executionTime
        });
      });

      process.on('error', (error) => {
        reject(new Error(`Execution failed: ${error.message}`));
      });

      // Timeout handling
      setTimeout(() => {
        if (!process.killed) {
          process.kill('SIGKILL');
          reject(new Error('Code execution timed out'));
        }
      }, this.timeout);
    });
  }

  // Validate code for security (basic checks)
  validateCode(code, language) {
    const dangerousPatterns = [
      /require\s*\(\s*['"]fs['"]/, // File system access
      /require\s*\(\s*['"]child_process['"]/, // Process execution
      /require\s*\(\s*['"]net['"]/, // Network access
      /import\s+os/, // Python OS module
      /import\s+subprocess/, // Python subprocess
      /import\s+socket/, // Python socket
      /System\.exit/, // Java system exit
      /Runtime\.getRuntime/, // Java runtime
      /ProcessBuilder/, // Java process builder
      /#include\s*<stdlib\.h>/, // C system functions
      /#include\s*<unistd\.h>/, // C POSIX functions
    ];

    for (const pattern of dangerousPatterns) {
      if (pattern.test(code)) {
        throw new Error('Code contains potentially dangerous operations');
      }
    }

    // Check code length
    if (code.length > 10000) {
      throw new Error('Code is too long (max 10,000 characters)');
    }

    return true;
  }
}

module.exports = CodeExecutor;