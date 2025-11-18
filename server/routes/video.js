const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const VideoGenerator = require('../services/videoGenerator');

const router = express.Router();
const videoGen = new VideoGenerator();

router.post('/generate', async (req, res) => {
  try {
    const { tutorial } = req.body;
    
    if (!tutorial) {
      return res.status(400).json({ error: 'Tutorial data is required' });
    }
    
    if (!tutorial.steps || !Array.isArray(tutorial.steps) || tutorial.steps.length === 0) {
      return res.status(400).json({ error: 'Tutorial must contain valid steps' });
    }
    
    console.log(`🎥 Generating video for tutorial: ${tutorial.title}`);
    const startTime = Date.now();
    
    const video = await videoGen.generateVideo(tutorial);
    
    const duration = Date.now() - startTime;
    console.log(`✅ Video generated in ${duration}ms`);
    
    res.json({
      ...video,
      generationTime: duration,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Video generation error:', error);
    res.status(500).json({ 
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Get video status
router.get('/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const videoPath = path.join(__dirname, '../public/videos', `${id}.json`);
    
    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({ error: 'Video not found' });
    }
    
    const videoData = await fs.readJSON(videoPath);
    res.json(videoData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;