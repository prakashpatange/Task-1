import React from 'react';

const ProgressTracker = ({ 
  currentStep, 
  steps, 
  showDetails = false,
  onStepClick = null 
}) => {
  const stepNames = [
    'Repository Analysis',
    'Tutorial Generation', 
    'Video Creation',
    'Complete'
  ];

  const getStepStatus = (index) => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'active';
    return 'pending';
  };

  const getStepIcon = (index, status) => {
    if (status === 'completed') return '✅';
    if (status === 'active') return '🔄';
    return '⏳';
  };

  return (
    <div className="progress-tracker">
      <div className="progress-line">
        <div 
          className="progress-fill" 
          style={{ width: `${(currentStep / (stepNames.length - 1)) * 100}%` }}
        />
      </div>
      
      <div className="steps-container">
        {stepNames.map((stepName, index) => {
          const status = getStepStatus(index);
          const isClickable = onStepClick && status !== 'pending';
          
          return (
            <div
              key={index}
              className={`step-item ${status} ${isClickable ? 'clickable' : ''}`}
              onClick={isClickable ? () => onStepClick(index) : undefined}
            >
              <div className="step-circle">
                <span className="step-icon">
                  {getStepIcon(index, status)}
                </span>
                <span className="step-number">{index + 1}</span>
              </div>
              
              <div className="step-content">
                <div className="step-title">{stepName}</div>
                {showDetails && (
                  <div className="step-details">
                    {status === 'completed' && (
                      <span className="step-time">✓ Completed</span>
                    )}
                    {status === 'active' && (
                      <span className="step-time">In Progress...</span>
                    )}
                    {status === 'pending' && (
                      <span className="step-time">Waiting...</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .progress-tracker {
          position: relative;
          padding: 20px 0;
        }

        .progress-line {
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          height: 4px;
          background: #21262d;
          border-radius: 2px;
          transform: translateY(-50%);
          z-index: 1;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #1f6feb, #58a6ff);
          border-radius: 2px;
          transition: width 0.8s ease-in-out;
        }

        .steps-container {
          display: flex;
          justify-content: space-between;
          position: relative;
          z-index: 2;
        }

        .step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          max-width: 120px;
          transition: transform 0.2s ease;
        }

        .step-item.clickable {
          cursor: pointer;
        }

        .step-item.clickable:hover {
          transform: translateY(-2px);
        }

        .step-circle {
          position: relative;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;
          transition: all 0.3s ease;
        }

        .step-item.pending .step-circle {
          background: #21262d;
          border: 2px solid #30363d;
          color: #7d8590;
        }

        .step-item.active .step-circle {
          background: #1f6feb;
          border: 2px solid #58a6ff;
          color: white;
          animation: pulse 2s infinite;
        }

        .step-item.completed .step-circle {
          background: #238636;
          border: 2px solid #2ea043;
          color: white;
        }

        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 0 0 rgba(31, 111, 235, 0.7);
          }
          50% {
            box-shadow: 0 0 0 10px rgba(31, 111, 235, 0);
          }
        }

        .step-icon {
          font-size: 18px;
          position: absolute;
        }

        .step-number {
          font-size: 14px;
          font-weight: bold;
          opacity: 0.7;
        }

        .step-item.active .step-icon {
          animation: spin 2s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .step-content {
          min-height: 40px;
        }

        .step-title {
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 4px;
          line-height: 1.2;
        }

        .step-item.pending .step-title {
          color: #7d8590;
        }

        .step-item.active .step-title {
          color: #58a6ff;
        }

        .step-item.completed .step-title {
          color: #2ea043;
        }

        .step-details {
          font-size: 12px;
          opacity: 0.8;
        }

        .step-time {
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 11px;
        }

        .step-item.completed .step-time {
          background: rgba(35, 134, 54, 0.2);
          color: #2ea043;
        }

        .step-item.active .step-time {
          background: rgba(31, 111, 235, 0.2);
          color: #58a6ff;
        }

        .step-item.pending .step-time {
          background: rgba(125, 133, 144, 0.2);
          color: #7d8590;
        }

        @media (max-width: 768px) {
          .steps-container {
            flex-direction: column;
            gap: 20px;
          }

          .progress-line {
            width: 4px;
            height: 100%;
            left: 25px;
            top: 0;
            transform: none;
          }

          .progress-fill {
            width: 100%;
          }

          .step-item {
            flex-direction: row;
            text-align: left;
            max-width: none;
            padding-left: 60px;
          }

          .step-circle {
            position: absolute;
            left: 0;
            margin-bottom: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default ProgressTracker;