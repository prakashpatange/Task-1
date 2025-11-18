import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './RepositoryInput.css';

const RepositoryInput = ({ onAnalyzed }) => {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');

  const validateUrl = (url) => {
    const githubPattern = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+(\.git)?$/;
    const gitlabPattern = /^https:\/\/gitlab\.com\/[\w.-]+\/[\w.-]+(\.git)?$/;
    return githubPattern.test(url) || gitlabPattern.test(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setProgress(0);

    if (!validateUrl(repoUrl)) {
      setError('Please enter a valid GitHub or GitLab repository URL');
      setLoading(false);
      return;
    }

    try {
      setStatus('Cloning repository...');
      setProgress(25);
      
      const response = await axios.post(`http://localhost:${process.env.REACT_APP_SERVER_PORT || 3002}/api/repository/analyze`, {
        repoUrl
      }, {
        timeout: 60000
      });
      
      setStatus('Analysis complete!');
      setProgress(100);
      setTimeout(() => onAnalyzed(response.data), 500);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Failed to analyze repository';
      setError(errorMsg);
      setProgress(0);
    } finally {
      setLoading(false);
    }
  };

  const sampleRepos = [
    'https://github.com/facebook/react',
    'https://github.com/microsoft/vscode',
    'https://github.com/nodejs/node'
  ];

  return (
    <div className="repository-input">
      <div className="input-header">
        <h2>
          <span className="icon">🔍</span>
          Enter Repository URL
        </h2>
        <p className="input-description">
          Paste any GitHub or GitLab repository URL to generate an interactive coding tutorial
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <div className="input-wrapper">
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
              required
              disabled={loading}
              className={repoUrl ? 'has-value' : ''}
            />
            <div className="input-border"></div>
          </div>
          <button type="submit" disabled={loading || !repoUrl} className="analyze-btn">
            <span className="btn-content">
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  Analyzing...
                </>
              ) : (
                <>
                  <span className="btn-icon">🚀</span>
                  Analyze Repository
                </>
              )}
            </span>
          </button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}

      <div className="sample-repos">
        <h3>
          <span className="sample-icon">✨</span>
          Try Sample Repositories
        </h3>
        <div className="sample-grid">
          {sampleRepos.map((url, index) => {
            const repoName = url.split('/').slice(-2).join('/');
            const icons = ['⚛️', '💻', '🟢'];
            return (
              <button
                key={index}
                className={`sample-btn sample-btn-${index}`}
                onClick={() => setRepoUrl(url)}
                disabled={loading}
              >
                <span className="sample-repo-icon">{icons[index]}</span>
                <span className="sample-repo-name">{repoName}</span>
                <span className="sample-repo-arrow">→</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading && (
        <div className="loading-status">
          <div className="loading-animation">
            <div className="pulse-ring"></div>
            <div className="pulse-ring delay-1"></div>
            <div className="pulse-ring delay-2"></div>
            <div className="spinner-modern"></div>
          </div>
          <h3 className="loading-title">Analyzing Repository</h3>
          <p className="loading-description">{status || 'Extracting code structure and generating insights...'}</p>
          {progress > 0 && (
            <div className="progress-container">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }}>
                  <div className="progress-shine"></div>
                </div>
              </div>
              <span className="progress-text">{progress}%</span>
            </div>
          )}
          <div className="loading-steps">
            <div className={`loading-step ${progress >= 25 ? 'completed' : progress > 0 ? 'active' : ''}`}>
              <span className="step-icon">📁</span>
              <span>Cloning Repository</span>
            </div>
            <div className={`loading-step ${progress >= 50 ? 'completed' : progress >= 25 ? 'active' : ''}`}>
              <span className="step-icon">🔍</span>
              <span>Analyzing Structure</span>
            </div>
            <div className={`loading-step ${progress >= 75 ? 'completed' : progress >= 50 ? 'active' : ''}`}>
              <span className="step-icon">🧠</span>
              <span>Processing Code</span>
            </div>
            <div className={`loading-step ${progress >= 100 ? 'completed' : progress >= 75 ? 'active' : ''}`}>
              <span className="step-icon">✅</span>
              <span>Finalizing</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RepositoryInput;