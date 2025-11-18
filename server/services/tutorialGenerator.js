const OpenAI = require('openai');
const path = require('path');
const database = require('../models/database');
const CodeExecutor = require('./codeExecutor');
const TerminalCapture = require('./terminalCapture');

class TutorialGenerator {
  constructor() {
    this.openai = process.env.OPENAI_API_KEY ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    }) : null;
    this.codeExecutor = new CodeExecutor();
    this.terminalCapture = new TerminalCapture();
  }

  async generateTutorial(repositoryAnalysis) {
    const { structure, readme, languages } = repositoryAnalysis;
    
    const tutorial = {
      id: repositoryAnalysis.id,
      repositoryId: repositoryAnalysis.id,
      title: this.generateTitle(readme, repositoryAnalysis.name),
      overview: await this.generateOverview(readme, languages),
      steps: await this.generateSteps(structure),
      duration: this.estimateDuration(structure)
    };
    
    // Save tutorial to database (skip if database not available)
    try {
      await database.saveTutorial(tutorial);
    } catch (dbError) {
      console.log('Database save failed, continuing without persistence');
    }
    
    return tutorial;
  }

  generateTitle(readme, repoName) {
    const lines = readme.split('\n');
    const titleLine = lines.find(line => line.startsWith('# '));
    if (titleLine) {
      return `Tutorial: ${titleLine.replace('# ', '')}`;
    }
    return repoName ? `Tutorial: ${repoName}` : 'Code Tutorial';
  }

  async generateOverview(readme, languages) {
    if (!this.openai) {
      return `This comprehensive tutorial explores ${languages.join(', ')} development patterns, covering key concepts, best practices, and real-world implementation techniques. You'll learn how to structure code effectively and understand the architectural decisions behind this project.`;
    }

    const prompt = `
      Create an engaging tutorial overview for a coding tutorial video based on this repository:
      
      Languages: ${languages.join(', ')}
      README: ${readme.substring(0, 1000)}
      
      Write a compelling 2-3 sentence overview that explains what developers will learn from this tutorial. Focus on practical skills and key concepts.
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ 
          role: "system", 
          content: "You are an expert programming instructor creating engaging tutorial content."
        }, { 
          role: "user", 
          content: prompt 
        }],
        max_tokens: 200,
        temperature: 0.7
      });
      
      return response.choices[0].message.content.trim();
    } catch (error) {
      console.log('OpenAI API error:', error.message);
      return `This comprehensive tutorial explores ${languages.join(', ')} development patterns, covering key concepts, best practices, and real-world implementation techniques.`;
    }
  }

  async generateSteps(structure) {
    const steps = [];
    const importantFiles = this.selectImportantFiles(structure);
    
    for (let i = 0; i < importantFiles.length; i++) {
      const file = importantFiles[i];
      const fileData = structure[file];
      
      const step = {
        id: i + 1,
        title: `Understanding ${path.basename(file)}`,
        description: await this.generateStepDescription(file, fileData),
        code: this.truncateCode(fileData.content),
        language: fileData.language,
        highlights: this.generateHighlights(fileData),
        duration: this.estimateStepDuration(fileData.content),
        execution: await this.executeCodeSample(fileData),
        errorDemo: await this.generateErrorDemo(fileData)
      };
      
      steps.push(step);
    }
    
    return steps;
  }

  async generateStepDescription(filename, fileData) {
    if (!this.openai) {
      const funcCount = fileData.functions.length;
      const classCount = fileData.classes.length;
      return `This ${fileData.language} file (${filename}) implements ${funcCount > 0 ? `${funcCount} key functions` : 'core functionality'}${classCount > 0 ? ` and ${classCount} classes` : ''}, demonstrating essential ${fileData.language} programming patterns and best practices.`;
    }

    const prompt = `
      Create a clear, educational description for this code file in a tutorial context:
      
      File: ${filename}
      Language: ${fileData.language}
      Functions: ${fileData.functions.length > 0 ? fileData.functions.join(', ') : 'None'}
      Classes: ${fileData.classes.length > 0 ? fileData.classes.join(', ') : 'None'}
      
      Code preview:
      ${fileData.content.substring(0, 600)}
      
      Write 1-2 sentences explaining what this file does and what developers will learn from it.
    `;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ 
          role: "system", 
          content: "You are creating educational content for a coding tutorial. Be clear, concise, and focus on learning outcomes."
        }, { 
          role: "user", 
          content: prompt 
        }],
        max_tokens: 150,
        temperature: 0.6
      });
      
      return response.choices[0].message.content.trim();
    } catch (error) {
      console.log('OpenAI API error for step description:', error.message);
      const funcCount = fileData.functions.length;
      const classCount = fileData.classes.length;
      return `This ${fileData.language} file demonstrates ${funcCount > 0 ? `${funcCount} key functions` : 'core functionality'}${classCount > 0 ? ` and ${classCount} classes` : ''}, showcasing important programming concepts and implementation patterns.`;
    }
  }

  generateHighlights(fileData) {
    const highlights = [];
    
    // Add function highlights
    fileData.functions.forEach(func => {
      const regex = new RegExp(`(function\\s+${func}|const\\s+${func}|def\\s+${func})`, 'g');
      const match = regex.exec(fileData.content);
      if (match) {
        highlights.push({
          type: 'function',
          name: func,
          line: this.getLineNumber(fileData.content, match.index)
        });
      }
    });
    
    // Add class highlights
    fileData.classes.forEach(cls => {
      const regex = new RegExp(`class\\s+${cls}`, 'g');
      const match = regex.exec(fileData.content);
      if (match) {
        highlights.push({
          type: 'class',
          name: cls,
          line: this.getLineNumber(fileData.content, match.index)
        });
      }
    });
    
    return highlights;
  }

  getLineNumber(content, index) {
    return content.substring(0, index).split('\n').length;
  }

  estimateStepDuration(content) {
    const lines = content.split('\n').length;
    return Math.max(30, Math.min(120, lines * 2)); // 30-120 seconds based on code length
  }

  selectImportantFiles(structure) {
    const files = Object.keys(structure);
    const priorities = {
      'index.js': 10, 'main.js': 10, 'app.js': 9, 'server.js': 9,
      'package.json': 8, 'README.md': 7, 'config.js': 6
    };
    
    return files
      .filter(file => !file.includes('node_modules') && !file.includes('.git'))
      .sort((a, b) => {
        const scoreA = priorities[path.basename(a)] || 1;
        const scoreB = priorities[path.basename(b)] || 1;
        return scoreB - scoreA;
      })
      .slice(0, 6); // Limit to 6 most important files
  }

  truncateCode(code) {
    const lines = code.split('\n');
    if (lines.length > 100) {
      return lines.slice(0, 100).join('\n') + '\n\n// ... (truncated for tutorial)';
    }
    return code;
  }

  estimateDuration(structure) {
    const totalLines = Object.values(structure).reduce((sum, file) => {
      return sum + file.content.split('\n').length;
    }, 0);
    
    return Math.max(300, Math.min(1800, totalLines * 2)); // 5-30 minutes
  }

  async executeCodeSample(fileData) {
    try {
      // Extract a simple executable snippet
      const executableCode = this.extractExecutableCode(fileData.content, fileData.language);
      if (!executableCode) return null;

      const result = await this.codeExecutor.executeCode(executableCode, fileData.language);
      return {
        code: executableCode,
        output: result.output,
        success: result.success,
        error: result.error
      };
    } catch (error) {
      return null;
    }
  }

  async generateErrorDemo(fileData) {
    try {
      const executableCode = this.extractExecutableCode(fileData.content, fileData.language);
      if (!executableCode) return null;

      const errorResult = await this.codeExecutor.demonstrateError(executableCode, fileData.language);
      return {
        code: errorResult.code || executableCode,
        error: errorResult.error,
        explanation: this.generateErrorExplanation(errorResult.error, fileData.language)
      };
    } catch (error) {
      return null;
    }
  }

  extractExecutableCode(content, language) {
    // Extract simple, executable code snippets based on language
    const patterns = {
      javascript: /function\s+\w+\s*\([^)]*\)\s*{[^}]+}/g,
      python: /def\s+\w+\s*\([^)]*\):[\s\S]*?(?=\n\S|\n$)/g,
      java: /public\s+static\s+void\s+main\s*\([^)]*\)\s*{[^}]+}/g
    };

    const pattern = patterns[language];
    if (!pattern) return null;

    const matches = content.match(pattern);
    return matches ? matches[0] : null;
  }

  generateErrorExplanation(error, language) {
    const commonErrors = {
      javascript: {
        'SyntaxError': 'Missing semicolon or bracket - check your syntax',
        'ReferenceError': 'Variable not defined - check variable names',
        'TypeError': 'Wrong data type used - check your operations'
      },
      python: {
        'SyntaxError': 'Invalid Python syntax - check indentation and colons',
        'NameError': 'Variable not defined - check variable names',
        'IndentationError': 'Incorrect indentation - Python requires consistent spacing'
      }
    };

    const langErrors = commonErrors[language] || {};
    for (const [errorType, explanation] of Object.entries(langErrors)) {
      if (error.includes(errorType)) {
        return explanation;
      }
    }

    return 'Common coding error - review the syntax and logic';
  }
}

module.exports = TutorialGenerator;