const express = require('express');
const TutorialGenerator = require('../services/tutorialGenerator');

const router = express.Router();
const generator = new TutorialGenerator();

router.post('/generate', async (req, res) => {
  try {
    const { repositoryAnalysis } = req.body;
    
    if (!repositoryAnalysis) {
      return res.status(400).json({ error: 'Repository analysis is required' });
    }
    
    if (!repositoryAnalysis.structure || !repositoryAnalysis.languages) {
      return res.status(400).json({ error: 'Invalid repository analysis data' });
    }
    
    console.log(`🎥 Generating tutorial for: ${repositoryAnalysis.name || repositoryAnalysis.url}`);
    const startTime = Date.now();
    
    const tutorial = await generator.generateTutorial(repositoryAnalysis);
    
    const duration = Date.now() - startTime;
    console.log(`✅ Tutorial generated in ${duration}ms`);
    
    res.json({
      ...tutorial,
      generationTime: duration,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Tutorial generation error:', error);
    res.status(500).json({ 
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;