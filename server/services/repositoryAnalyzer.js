const simpleGit = require('simple-git');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const database = require('../models/database');

class RepositoryAnalyzer {
  constructor() {
    this.tempDir = path.join(__dirname, '../temp');
    fs.ensureDirSync(this.tempDir);
  }

  async analyzeRepository(repoUrl) {
    // Check if repository was recently analyzed (skip database for now)
    try {
      const existing = await database.getRepository(repoUrl);
      if (existing && this.isRecentAnalysis(existing.analyzed_at)) {
        return {
          id: existing.id,
          url: existing.url,
          name: existing.name,
          description: existing.description,
          structure: existing.structure,
          commits: existing.commits,
          languages: existing.languages,
          readme: ''
        };
      }
    } catch (dbError) {
      console.log('Database not available, proceeding without cache');
    }

    const repoId = uuidv4();
    const repoPath = path.join(this.tempDir, repoId);
    
    try {
      // Validate repository URL
      if (!this.isValidRepoUrl(repoUrl)) {
        throw new Error('Invalid repository URL format');
      }

      const git = simpleGit();
      await git.clone(repoUrl, repoPath, ['--depth', '1']);
      
      const analysis = {
        id: repoId,
        url: repoUrl,
        name: this.extractRepoName(repoUrl),
        description: await this.extractDescription(repoPath),
        structure: await this.analyzeStructure(repoPath),
        commits: await this.getCommitHistory(repoPath),
        readme: await this.extractReadme(repoPath),
        languages: await this.detectLanguages(repoPath)
      };
      
      // Save to database (skip if database not available)
      try {
        await database.saveRepository(analysis);
      } catch (dbError) {
        console.log('Database save failed, continuing without persistence');
      }
      
      return analysis;
    } catch (error) {
      throw new Error(`Repository analysis failed: ${error.message}`);
    } finally {
      // Cleanup temporary directory with retry
      await this.safeCleanup(repoPath);
    }
  }

  async analyzeStructure(repoPath) {
    const structure = {};
    const files = await this.getCodeFiles(repoPath);
    
    for (const file of files) {
      const content = await fs.readFile(file, 'utf8');
      const relativePath = path.relative(repoPath, file);
      
      structure[relativePath] = {
        content,
        language: this.getLanguage(file),
        functions: this.extractFunctions(content, this.getLanguage(file)),
        classes: this.extractClasses(content, this.getLanguage(file))
      };
    }
    
    return structure;
  }

  async getCodeFiles(dir) {
    const files = [];
    const extensions = ['.js', '.py', '.java', '.cpp', '.c', '.ts', '.jsx', '.tsx'];
    
    const traverse = async (currentDir) => {
      const items = await fs.readdir(currentDir);
      
      for (const item of items) {
        const fullPath = path.join(currentDir, item);
        const stat = await fs.stat(fullPath);
        
        if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
          await traverse(fullPath);
        } else if (stat.isFile() && extensions.includes(path.extname(item))) {
          files.push(fullPath);
        }
      }
    };
    
    await traverse(dir);
    return files;
  }

  async getCommitHistory(repoPath) {
    const git = simpleGit(repoPath);
    const log = await git.log(['--oneline', '-10']);
    return log.all.map(commit => ({
      hash: commit.hash,
      message: commit.message,
      date: commit.date
    }));
  }

  async extractReadme(repoPath) {
    const readmeFiles = ['README.md', 'readme.md', 'README.txt', 'readme.txt'];
    
    for (const filename of readmeFiles) {
      const filePath = path.join(repoPath, filename);
      if (await fs.pathExists(filePath)) {
        return await fs.readFile(filePath, 'utf8');
      }
    }
    
    return '';
  }

  async detectLanguages(repoPath) {
    const languages = new Set();
    const files = await this.getCodeFiles(repoPath);
    
    files.forEach(file => {
      languages.add(this.getLanguage(file));
    });
    
    return Array.from(languages);
  }

  getLanguage(filePath) {
    const ext = path.extname(filePath);
    const langMap = {
      '.js': 'javascript',
      '.jsx': 'javascript',
      '.ts': 'typescript',
      '.tsx': 'typescript',
      '.py': 'python',
      '.java': 'java',
      '.cpp': 'cpp',
      '.c': 'c'
    };
    return langMap[ext] || 'text';
  }

  extractFunctions(content, language) {
    const patterns = {
      javascript: /function\s+(\w+)\s*\([^)]*\)|const\s+(\w+)\s*=\s*\([^)]*\)\s*=>/g,
      python: /def\s+(\w+)\s*\([^)]*\):/g,
      java: /(public|private|protected)?\s*(static)?\s*\w+\s+(\w+)\s*\([^)]*\)/g
    };
    
    const pattern = patterns[language];
    if (!pattern) return [];
    
    const matches = [];
    let match;
    while ((match = pattern.exec(content)) !== null) {
      matches.push(match[1] || match[2] || match[3]);
    }
    
    return matches;
  }

  extractClasses(content, language) {
    const patterns = {
      javascript: /class\s+(\w+)/g,
      python: /class\s+(\w+)/g,
      java: /(public|private)?\s*class\s+(\w+)/g
    };
    
    const pattern = patterns[language];
    if (!pattern) return [];
    
    const matches = [];
    let match;
    while ((match = pattern.exec(content)) !== null) {
      matches.push(match[1] || match[2]);
    }
    
    return matches;
  }

  isValidRepoUrl(url) {
    const githubPattern = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/;
    const gitlabPattern = /^https:\/\/gitlab\.com\/[\w.-]+\/[\w.-]+(\.git)?$/;
    return githubPattern.test(url) || gitlabPattern.test(url);
  }

  extractRepoName(url) {
    const parts = url.replace('.git', '').split('/');
    return parts[parts.length - 1];
  }

  async extractDescription(repoPath) {
    const packageJsonPath = path.join(repoPath, 'package.json');
    if (await fs.pathExists(packageJsonPath)) {
      try {
        const packageJson = await fs.readJSON(packageJsonPath);
        return packageJson.description || '';
      } catch (error) {
        // Ignore JSON parse errors
      }
    }
    return '';
  }

  isRecentAnalysis(analyzedAt) {
    const oneHour = 60 * 60 * 1000;
    return new Date() - new Date(analyzedAt) < oneHour;
  }

  async safeCleanup(repoPath) {
    if (!fs.existsSync(repoPath)) return;
    
    try {
      await fs.remove(repoPath);
    } catch (error) {
      // Retry after a short delay
      setTimeout(async () => {
        try {
          await fs.remove(repoPath);
        } catch (retryError) {
          console.log(`Cleanup warning: ${retryError.message}`);
        }
      }, 1000);
    }
  }

  cleanup(repoId) {
    const repoPath = path.join(this.tempDir, repoId);
    this.safeCleanup(repoPath);
  }
}

module.exports = RepositoryAnalyzer;