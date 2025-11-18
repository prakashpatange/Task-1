import React, { useState, useEffect, useRef } from 'react';
import CodeEditor from './CodeEditor';

const LiveCodingSimulator = ({ 
  steps, 
  autoPlay = false, 
  speed: initialSpeed = 1,
  onStepChange = () => {},
  onComplete = () => {} 
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentCode, setCurrentCode] = useState('');
  const [typingPosition, setTypingPosition] = useState(0);
  const [showCursor, setShowCursor] = useState(true);
  const [speed, setSpeed] = useState(initialSpeed);
  
  const intervalRef = useRef(null);
  const cursorIntervalRef = useRef(null);

  useEffect(() => {
    // Initialize with first step
    if (steps.length > 0) {
      setCurrentCode('');
      setTypingPosition(0);
      startTyping();
    }
  }, [currentStep, steps]);

  useEffect(() => {
    // Cursor blinking effect
    cursorIntervalRef.current = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => {
      if (cursorIntervalRef.current) {
        clearInterval(cursorIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isPlaying && currentStep < steps.length) {
      startTyping();
    } else {
      stopTyping();
    }
  }, [isPlaying, speed]);

  const startTyping = () => {
    if (!steps[currentStep]) return;
    
    const targetCode = steps[currentStep].code;
    const typingSpeed = Math.max(10, 50 / speed); // Adjust speed

    intervalRef.current = setInterval(() => {
      setTypingPosition(prev => {
        const newPos = prev + 1;
        const newCode = targetCode.substring(0, newPos);
        setCurrentCode(newCode);

        if (newPos >= targetCode.length) {
          clearInterval(intervalRef.current);
          setTimeout(() => {
            if (isPlaying && currentStep < steps.length - 1) {
              nextStep();
            } else if (currentStep >= steps.length - 1) {
              setIsPlaying(false);
              onComplete();
            }
          }, 2000 / speed);
          return newPos;
        }
        return newPos;
      });
    }, typingSpeed);
  };

  const stopTyping = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      setTypingPosition(0);
      onStepChange(newStep);
    }
  };

  const previousStep = () => {
    if (currentStep > 0) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      setTypingPosition(0);
      setCurrentCode(steps[newStep].code);
      onStepChange(newStep);
    }
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const jumpToStep = (stepIndex) => {
    setCurrentStep(stepIndex);
    setTypingPosition(0);
    setCurrentCode(steps[stepIndex].code);
    onStepChange(stepIndex);
  };

  const getCurrentDisplayCode = () => {
    if (!steps[currentStep]) return '';
    
    const code = currentCode;
    return showCursor && typingPosition < steps[currentStep].code.length 
      ? code + '|' 
      : code;
  };

  if (!steps.length) {
    return <div className="no-steps">No coding steps available</div>;
  }

  const currentStepData = steps[currentStep];

  return (
    <div className="live-coding-simulator">
      <div className="simulator-header">
        <div className="step-info">
          <h3>Step {currentStep + 1}: {currentStepData?.title}</h3>
          <p>{currentStepData?.description}</p>
        </div>
        
        <div className="simulator-controls">
          <button 
            onClick={previousStep} 
            disabled={currentStep === 0}
            className="control-btn"
          >
            ⏮️ Previous
          </button>
          
          <button 
            onClick={togglePlayPause}
            className="control-btn play-pause"
          >
            {isPlaying ? '⏸️ Pause' : '▶️ Play'}
          </button>
          
          <button 
            onClick={nextStep}
            disabled={currentStep === steps.length - 1}
            className="control-btn"
          >
            Next ⏭️
          </button>
          
          <select 
            value={speed} 
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="speed-selector"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
            <option value={3}>3x</option>
          </select>
        </div>
      </div>

      <div className="simulator-content">
        <div className="code-section">
          <div className="editor-container">
            <CodeEditor
              code={getCurrentDisplayCode()}
              language={currentStepData?.language || 'javascript'}
              highlights={currentStepData?.highlights || []}
              readOnly={true}
              theme="vs-dark"
              showLineNumbers={true}
            />
          </div>
          
          <div className="typing-stats">
            <div className="progress-info">
              <span>Progress: {Math.round((typingPosition / currentStepData?.code.length) * 100) || 0}%</span>
              <span>Characters: {typingPosition} / {currentStepData?.code.length || 0}</span>
            </div>
            
            <div className="step-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ 
                    width: `${((currentStep + (typingPosition / (currentStepData?.code.length || 1))) / steps.length) * 100}%` 
                  }}
                />
              </div>
              <span className="step-counter">{currentStep + 1} / {steps.length}</span>
            </div>
          </div>
        </div>

        <div className="steps-sidebar">
          <h4>Tutorial Steps</h4>
          <div className="steps-list">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`step-item ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
                onClick={() => jumpToStep(index)}
              >
                <div className="step-number">
                  {index < currentStep ? '✅' : index === currentStep ? '▶️' : index + 1}
                </div>
                <div className="step-details">
                  <div className="step-title">{step.title}</div>
                  <div className="step-language">{step.language}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .live-coding-simulator {
          background: #0d1117;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #30363d;
        }

        .simulator-header {
          background: #161b22;
          padding: 20px;
          border-bottom: 1px solid #30363d;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .step-info h3 {
          color: #58a6ff;
          margin: 0 0 8px 0;
          font-size: 1.2em;
        }

        .step-info p {
          color: #8b949e;
          margin: 0;
          line-height: 1.4;
        }

        .simulator-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .control-btn {
          padding: 8px 16px;
          background: #21262d;
          color: #f0f6fc;
          border: 1px solid #30363d;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.2s;
        }

        .control-btn:hover:not(:disabled) {
          background: #30363d;
          border-color: #58a6ff;
        }

        .control-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .play-pause {
          background: #238636;
          border-color: #2ea043;
        }

        .play-pause:hover:not(:disabled) {
          background: #2ea043;
        }

        .speed-selector {
          padding: 8px 12px;
          background: #21262d;
          color: #f0f6fc;
          border: 1px solid #30363d;
          border-radius: 6px;
          cursor: pointer;
        }

        .simulator-content {
          display: flex;
          min-height: 500px;
        }

        .code-section {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .editor-container {
          flex: 1;
          min-height: 400px;
        }

        .typing-stats {
          background: #161b22;
          padding: 16px;
          border-top: 1px solid #30363d;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .progress-info {
          display: flex;
          gap: 20px;
          color: #8b949e;
          font-size: 14px;
        }

        .step-progress {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .progress-bar {
          width: 200px;
          height: 6px;
          background: #21262d;
          border-radius: 3px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #1f6feb, #58a6ff);
          transition: width 0.3s ease;
        }

        .step-counter {
          color: #58a6ff;
          font-weight: bold;
          font-size: 14px;
        }

        .steps-sidebar {
          width: 300px;
          background: #161b22;
          border-left: 1px solid #30363d;
          padding: 20px;
          overflow-y: auto;
        }

        .steps-sidebar h4 {
          color: #f0f6fc;
          margin: 0 0 16px 0;
          font-size: 1.1em;
        }

        .steps-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .step-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid transparent;
        }

        .step-item:hover {
          background: #21262d;
          border-color: #30363d;
        }

        .step-item.active {
          background: #1f6feb;
          border-color: #58a6ff;
        }

        .step-item.completed {
          background: rgba(35, 134, 54, 0.1);
          border-color: #238636;
        }

        .step-number {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: bold;
        }

        .step-details {
          flex: 1;
        }

        .step-title {
          color: #f0f6fc;
          font-size: 14px;
          font-weight: 500;
          margin-bottom: 4px;
        }

        .step-language {
          color: #8b949e;
          font-size: 12px;
          text-transform: uppercase;
        }

        .no-steps {
          padding: 40px;
          text-align: center;
          color: #8b949e;
          font-size: 16px;
        }

        @media (max-width: 768px) {
          .simulator-header {
            flex-direction: column;
            align-items: stretch;
          }

          .simulator-content {
            flex-direction: column;
          }

          .steps-sidebar {
            width: 100%;
            max-height: 200px;
          }

          .typing-stats {
            flex-direction: column;
            gap: 12px;
            align-items: stretch;
          }
        }
      `}</style>
    </div>
  );
};

export default LiveCodingSimulator;