import React, { useState, useEffect } from 'react';
import axios from 'axios';
import LiveCodingSimulator from './LiveCodingSimulator';
import './VideoPlayer.css';

const VideoPlayer = ({ tutorialData, onGenerated }) => {
  const [videoData, setVideoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    generateVideo();
  }, [tutorialData]);

  const generateVideo = async () => {
    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 20, 90));
      }, 500);

      const response = await axios.post(`http://localhost:${process.env.REACT_APP_SERVER_PORT || 3002}/api/video/generate`, {
        tutorial: tutorialData
      }, {
        timeout: 180000
      });
      
      clearInterval(progressInterval);
      setProgress(100);
      setVideoData(response.data);
      setLoading(false);
      
      setTimeout(() => {
        onGenerated(response.data);
      }, 500);
    } catch (error) {
      console.error('Video generation failed:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="video-generation">
        <div className="generation-header">
          <div className="video-icon-animation">
            <span className="video-icon">🎥</span>
            <div className="recording-indicator"></div>
          </div>
          <h2>
            <span className="gradient-text">Generating Video Tutorial</span>
          </h2>
          <p className="generation-subtitle">Creating your interactive coding experience...</p>
        </div>
        
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            >
              <div className="progress-shine"></div>
            </div>
          </div>
          <span className="progress-text">{progress}%</span>
        </div>
        
        <div className="generation-steps">
          <div className={`generation-step ${progress >= 20 ? 'completed' : progress > 0 ? 'active' : 'pending'}`}>
            <div className="step-indicator">
              <span className="step-icon">📝</span>
              <div className="step-progress"></div>
            </div>
            <div className="step-content">
              <h4>Creating HTML Template</h4>
              <p>Building the interactive structure</p>
            </div>
          </div>
          <div className={`generation-step ${progress >= 40 ? 'completed' : progress >= 20 ? 'active' : 'pending'}`}>
            <div className="step-indicator">
              <span className="step-icon">🎨</span>
              <div className="step-progress"></div>
            </div>
            <div className="step-content">
              <h4>Applying Syntax Highlighting</h4>
              <p>Adding beautiful code colors</p>
            </div>
          </div>
          <div className={`generation-step ${progress >= 60 ? 'completed' : progress >= 40 ? 'active' : 'pending'}`}>
            <div className="step-indicator">
              <span className="step-icon">📹</span>
              <div className="step-progress"></div>
            </div>
            <div className="step-content">
              <h4>Recording Interactions</h4>
              <p>Capturing step-by-step animations</p>
            </div>
          </div>
          <div className={`generation-step ${progress >= 80 ? 'completed' : progress >= 60 ? 'active' : 'pending'}`}>
            <div className="step-indicator">
              <span className="step-icon">🎬</span>
              <div className="step-progress"></div>
            </div>
            <div className="step-content">
              <h4>Processing Frames</h4>
              <p>Optimizing visual experience</p>
            </div>
          </div>
          <div className={`generation-step ${progress >= 100 ? 'completed' : progress >= 80 ? 'active' : 'pending'}`}>
            <div className="step-indicator">
              <span className="step-icon">✅</span>
              <div className="step-progress"></div>
            </div>
            <div className="step-content">
              <h4>Finalizing Tutorial</h4>
              <p>Adding finishing touches</p>
            </div>
          </div>
        </div>

        <div className="tutorial-preview">
          <div className="preview-header">
            <h3>
              <span className="preview-icon">🔍</span>
              Tutorial Preview
            </h3>
          </div>
          <div className="preview-card">
            <div className="preview-title">
              <span className="title-icon">📚</span>
              <span className="title-text">{tutorialData.title}</span>
            </div>
            <div className="preview-stats">
              <div className="preview-stat">
                <span className="stat-icon">📝</span>
                <div className="stat-info">
                  <span className="stat-number">{tutorialData.steps.length}</span>
                  <span className="stat-label">Steps</span>
                </div>
              </div>
              <div className="preview-stat">
                <span className="stat-icon">⏱️</span>
                <div className="stat-info">
                  <span className="stat-number">~{Math.floor(tutorialData.duration / 60)}</span>
                  <span className="stat-label">Minutes</span>
                </div>
              </div>
              <div className="preview-stat">
                <span className="stat-icon">🎯</span>
                <div className="stat-info">
                  <span className="stat-number">Interactive</span>
                  <span className="stat-label">Format</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="video-complete">
      <div className="completion-celebration">
        <div className="success-animation">
          <div className="success-ring"></div>
          <div className="success-ring delay-1"></div>
          <div className="success-checkmark">✓</div>
        </div>
      </div>
      
      <div className="video-header">
        <h2>
          <span className="success-icon">🎆</span>
          Interactive Tutorial Ready!
        </h2>
        <p className="success-subtitle">Your coding tutorial has been transformed into an engaging interactive experience</p>
        
        <div className="video-stats">
          <div className="video-stat">
            <span className="stat-icon">⏱️</span>
            <div className="stat-content">
              <span className="stat-value">{Math.floor((videoData?.duration || tutorialData.duration) / 60)}</span>
              <span className="stat-label">Minutes</span>
            </div>
          </div>
          <div className="video-stat">
            <span className="stat-icon">📝</span>
            <div className="stat-content">
              <span className="stat-value">{videoData?.steps || tutorialData.steps.length}</span>
              <span className="stat-label">Steps</span>
            </div>
          </div>
          <div className="video-stat">
            <span className="stat-icon">🎯</span>
            <div className="stat-content">
              <span className="stat-value">Interactive</span>
              <span className="stat-label">Format</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="video-preview">
        <LiveCodingSimulator 
          steps={tutorialData.steps}
          autoPlay={true}
          speed={1}
          onStepChange={(step) => console.log('Step changed:', step)}
          onComplete={() => console.log('Tutorial completed!')}
        />
      </div>
      
      <div className="video-actions">
        <a 
          href={`http://localhost:${process.env.REACT_APP_SERVER_PORT || 3002}/videos/${tutorialData.id}.html`}
          target="_blank"
          rel="noopener noreferrer"
          className="action-btn primary"
        >
          🚀 Open Full Tutorial
        </a>
        <button 
          onClick={() => window.location.reload()}
          className="action-btn secondary"
        >
          🔄 Create Another
        </button>
      </div>
    </div>
  );
};

export default VideoPlayer;