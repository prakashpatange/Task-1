const express = require('express');
const RepositoryAnalyzer = require('../services/repositoryAnalyzer');
const { validateRepositoryUrl } = require('../middleware/security');

const router = express.Router();
const analyzer = new RepositoryAnalyzer();

router.post('/analyze', validateRepositoryUrl, async (req, res) => {
  try {
    const { repoUrl } = req.body;
    
    console.log(`🔍 Analyzing repository: ${repoUrl}`);
    const startTime = Date.now();
    
    const analysis = await analyzer.analyzeRepository(repoUrl);
    
    const duration = Date.now() - startTime;
    console.log(`✅ Analysis completed in ${duration}ms`);
    
    res.json({
      ...analysis,
      analysisTime: duration,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Repository analysis error:', error);
    res.status(500).json({ 
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

router.delete('/cleanup/:id', async (req, res) => {
  try {
    const { id } = req.params;
    analyzer.cleanup(id);
    res.json({ message: 'Repository cleaned up successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;