import React, { useState, useEffect } from 'react';
import RepositoryInput from './components/RepositoryInput';
import TutorialGenerator from './components/TutorialGenerator';
import VideoPlayer from './components/VideoPlayer';
import ProgressTracker from './components/ProgressTracker';
import './App.css';

function App() {
  const [currentStep, setCurrentStep] = useState('input');
  const [repositoryData, setRepositoryData] = useState(null);
  const [tutorialData, setTutorialData] = useState(null);
  const [videoData, setVideoData] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleRepositoryAnalyzed = (data) => {
    setRepositoryData(data);
    setCurrentStep('tutorial');
  };

  const handleTutorialGenerated = (data) => {
    setTutorialData(data);
    setCurrentStep('video');
  };

  const handleVideoGenerated = (data) => {
    setVideoData(data);
    setCurrentStep('complete');
  };

  const getStepIndex = (step) => {
    const stepMap = {
      'input': 0,
      'tutorial': 1,
      'video': 2,
      'complete': 3
    };
    return stepMap[step] || 0;
  };

  const resetApp = () => {
    setCurrentStep('input');
    setRepositoryData(null);
    setTutorialData(null);
    setVideoData(null);
  };

  return (
    <div className={`App ${isLoaded ? 'loaded' : ''}`}>
      <div className="floating-particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className={`particle particle-${i % 4}`} />
        ))}
      </div>
      
      <header className="App-header">
        <div className="header-content">
          <h1>
            <span className="gradient-text">✨ Code Tutorial</span>
            <br />
            <span className="gradient-text-secondary">Video Automator</span>
          </h1>
          <p className="subtitle">Transform your repositories into stunning interactive tutorials</p>
        </div>
        <ProgressTracker 
          currentStep={getStepIndex(currentStep)}
          showDetails={true}
        />
      </header>

      <main className="App-main">
        {currentStep === 'input' && (
          <RepositoryInput onAnalyzed={handleRepositoryAnalyzed} />
        )}
        
        {currentStep === 'tutorial' && (
          <TutorialGenerator 
            repositoryData={repositoryData}
            onGenerated={handleTutorialGenerated}
          />
        )}
        
        {currentStep === 'video' && (
          <VideoPlayer 
            tutorialData={tutorialData}
            onGenerated={handleVideoGenerated}
          />
        )}
        
        {currentStep === 'complete' && (
          <div className="completion">
            <div className="celebration-animation">
              <div className="confetti"></div>
              <div className="confetti"></div>
              <div className="confetti"></div>
            </div>
            
            <h2>🎉 Tutorial Video Generated Successfully!</h2>
            <p className="completion-subtitle">Your interactive coding tutorial is ready to inspire developers!</p>
            
            <div className="results">
              <div className="success-stats">
                <div className="stat-item">
                  <div className="stat-icon-wrapper">
                    <span className="stat-icon">⏱️</span>
                  </div>
                  <span className="stat-label">Duration</span>
                  <span className="stat-value">{Math.floor((videoData?.duration || 300) / 60)} minutes</span>
                </div>
                <div className="stat-item">
                  <div className="stat-icon-wrapper">
                    <span className="stat-icon">📝</span>
                  </div>
                  <span className="stat-label">Steps</span>
                  <span className="stat-value">{videoData?.steps || tutorialData?.steps?.length || 5}</span>
                </div>
                <div className="stat-item">
                  <div className="stat-icon-wrapper">
                    <span className="stat-icon">🎯</span>
                  </div>
                  <span className="stat-label">Format</span>
                  <span className="stat-value">Interactive</span>
                </div>
                <div className="stat-item">
                  <div className="stat-icon-wrapper">
                    <span className="stat-icon">💎</span>
                  </div>
                  <span className="stat-label">Quality</span>
                  <span className="stat-value">Premium</span>
                </div>
              </div>
              
              <div className="video-actions">
                <a 
                  href={`http://localhost:${process.env.REACT_APP_SERVER_PORT || 3002}/videos/${tutorialData?.id}.html`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary action-btn primary"
                >
                  <span className="btn-icon">🚀</span>
                  Open Interactive Tutorial
                </a>
                <button onClick={resetApp} className="btn-secondary action-btn secondary">
                  <span className="btn-icon">✨</span>
                  Create Another Tutorial
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;