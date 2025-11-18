import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CodeEditor from './CodeEditor';
import './TutorialGenerator.css';

const TutorialGenerator = ({ repositoryData, onGenerated }) => {
  const [tutorial, setTutorial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStep, setSelectedStep] = useState(0);

  useEffect(() => {
    generateTutorial();
  }, [repositoryData]);

  const generateTutorial = async () => {
    try {
      const response = await axios.post(`http://localhost:${process.env.REACT_APP_SERVER_PORT || 3002}/api/tutorial/generate`, {
        repositoryAnalysis: repositoryData
      }, {
        timeout: 120000
      });
      
      setTutorial(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Tutorial generation failed:', error);
      setLoading(false);
    }
  };

  const handleGenerateVideo = () => {
    onGenerated(tutorial);
  };

  if (loading) {
    return (
      <div className="tutorial-loading">
        <div className="ai-animation">
          <div className="brain-icon">🧠</div>
          <div className="thinking-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
        <h3 className="loading-title">AI is crafting your tutorial</h3>
        <p className="loading-subtitle">Analyzing code patterns and generating step-by-step explanations...</p>
        <div className="ai-progress">
          <div className="progress-step active">
            <span className="step-icon">🔍</span>
            <span>Analyzing Code</span>
          </div>
          <div className="progress-step">
            <span className="step-icon">🧠</span>
            <span>Generating Steps</span>
          </div>
          <div className="progress-step">
            <span className="step-icon">✨</span>
            <span>Creating Tutorial</span>
          </div>
        </div>
      </div>
    );
  }

  if (!tutorial) {
    return (
      <div className="tutorial-error">
        <p>Failed to generate tutorial. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="tutorial-generator">
      <div className="tutorial-header">
        <div className="header-decoration">
          <div className="decoration-line"></div>
          <span className="decoration-icon">🎆</span>
          <div className="decoration-line"></div>
        </div>
        <h2>
          <span className="tutorial-emoji">📚</span>
          {tutorial.title}
        </h2>
        <p className="overview">{tutorial.overview}</p>
        <div className="tutorial-stats">
          <div className="stat-card">
            <span className="stat-icon">📝</span>
            <div className="stat-info">
              <span className="stat-number">{tutorial.steps.length}</span>
              <span className="stat-label">Steps</span>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">⏱️</span>
            <div className="stat-info">
              <span className="stat-number">~{Math.floor(tutorial.duration / 60)}</span>
              <span className="stat-label">Minutes</span>
            </div>
          </div>
          <div className="stat-card">
            <span className="stat-icon">💻</span>
            <div className="stat-info">
              <span className="stat-number">{repositoryData.languages.length}</span>
              <span className="stat-label">Languages</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tutorial-content">
        <div className="steps-sidebar">
          <div className="sidebar-header">
            <h3>
              <span className="sidebar-icon">📋</span>
              Tutorial Steps
            </h3>
            <div className="progress-indicator">
              <span className="current-step">{selectedStep + 1}</span>
              <span className="step-divider">/</span>
              <span className="total-steps">{tutorial.steps.length}</span>
            </div>
          </div>
          <div className="steps-list">
            {tutorial.steps.map((step, index) => (
              <div
                key={step.id}
                className={`step-item ${selectedStep === index ? 'active' : ''} ${index < selectedStep ? 'completed' : ''}`}
                onClick={() => setSelectedStep(index)}
              >
                <div className="step-indicator">
                  <div className="step-number">
                    {index < selectedStep ? '✓' : step.id}
                  </div>
                  {index < tutorial.steps.length - 1 && <div className="step-connector"></div>}
                </div>
                <div className="step-info">
                  <h4>{step.title}</h4>
                  <div className="step-meta">
                    <span className="step-duration">
                      <span className="duration-icon">⏱️</span>
                      {step.duration}s
                    </span>
                    <span className="step-language">
                      <span className="lang-icon">💻</span>
                      {step.language}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="step-content">
          {tutorial.steps[selectedStep] && (
            <>
              <div className="step-header">
                <h3>Step {tutorial.steps[selectedStep].id}: {tutorial.steps[selectedStep].title}</h3>
                <p>{tutorial.steps[selectedStep].description}</p>
              </div>
              
              <div className="code-editor">
                <CodeEditor
                  code={tutorial.steps[selectedStep].code}
                  language={tutorial.steps[selectedStep].language}
                  highlights={tutorial.steps[selectedStep].highlights}
                  readOnly={true}
                  animateTyping={false}
                />
              </div>

              <div className="highlights">
                <h4>Key Points:</h4>
                {tutorial.steps[selectedStep].highlights.map((highlight, index) => (
                  <div key={index} className="highlight-item">
                    <span className={`highlight-type ${highlight.type}`}>
                      {highlight.type}
                    </span>
                    <span className="highlight-name">{highlight.name}</span>
                    <span className="highlight-line">Line {highlight.line}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="tutorial-actions">
        <div className="action-header">
          <h3>Ready to create your video?</h3>
          <p>Transform this tutorial into an interactive video experience</p>
        </div>
        <button onClick={handleGenerateVideo} className="btn-primary generate-video-btn">
          <span className="btn-icon">🎥</span>
          <span className="btn-text">Generate Video Tutorial</span>
          <div className="btn-shine"></div>
        </button>
      </div>
    </div>
  );
};

export default TutorialGenerator;