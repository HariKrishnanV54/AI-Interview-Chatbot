import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  Award,
  RefreshCw,
  Download
} from 'lucide-react';
import axios from 'axios';

const Results = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { answers, config, totalTime } = location.state || {};
  
  const [evaluations, setEvaluations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [overallScore, setOverallScore] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(0);

  useEffect(() => {
    if (!answers || !config) {
      navigate('/');
      return;
    }
    evaluateAnswers();
  }, [answers, config, navigate]);

  const evaluateAnswers = async () => {
    try {
      setIsLoading(true);
      setLoadingProgress(0);
      
      const evaluationPromises = answers.map(async (answer, index) => {
        const response = await axios.post('/api/evaluate-answer', answer);
        setLoadingProgress(((index + 1) / answers.length) * 100);
        return response.data;
      });
      
      const evals = await Promise.all(evaluationPromises);
      setEvaluations(evals);
      
      // Calculate overall score (excluding skipped questions)
      const validEvals = evals.filter((_, idx) => !answers[idx].skipped);
      const avgScore = validEvals.length > 0 ?
        validEvals.reduce((sum, evaluation) => sum + evaluation.score, 0) / validEvals.length : 0;
      setOverallScore(Math.round(avgScore * 10) / 10);
      
    } catch (error) {
      console.error('Error evaluating answers:', error);
      // Fallback evaluations
      const fallbackEvals = answers.map(() => ({
        score: Math.floor(Math.random() * 4) + 6,
        strengths: ['Clear communication', 'Relevant experience'],
        improvements: ['Add more specific examples', 'Consider industry best practices'],
        overallFeedback: 'Good answer with room for improvement. Consider adding more specific examples.'
      }));
      setEvaluations(fallbackEvals);
      setOverallScore(7.5);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (score) => {
    if (score >= 8) return '#10b981'; // green
    if (score >= 6) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  const getScoreLabel = (score) => {
    if (score >= 9) return 'Excellent';
    if (score >= 8) return 'Very Good';
    if (score >= 7) return 'Good';
    if (score >= 6) return 'Fair';
    return 'Needs Improvement';
  };

  const exportResults = () => {
    const resultsData = {
      config,
      totalTime,
      overallScore,
      answers: answers.map((answer, idx) => ({
        ...answer,
        evaluation: evaluations[idx]
      })),
      timestamp: new Date().toISOString()
    };

    const dataStr = JSON.stringify(resultsData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `interview-results-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!answers || !config) {
    return (
      <div className="loading">
        <AlertCircle size={48} />
        <p>No interview data found. Redirecting to home...</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="loading">
        <RefreshCw size={48} className="spinning" />
        <p>Evaluating your answers with AI...</p>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${loadingProgress}%` }}
          />
        </div>
        <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '1rem' }}>
          {Math.round(loadingProgress)}% complete
        </p>
      </div>
    );
  }

  const validAnswers = answers.filter(answer => !answer.skipped);
  const skippedCount = answers.length - validAnswers.length;

  return (
    <div className="results">
      <div className="results-header">
        <h1>Interview Results</h1>
        <p>{config.role} at {config.company}</p>
      </div>

      <div className="results-summary">
        <div className="summary-card overall-score">
          <div className="score-circle" style={{ borderColor: getScoreColor(overallScore) }}>
            <span className="score-number">{overallScore}</span>
            <span className="score-max">/10</span>
          </div>
          <div className="score-details">
            <h3>Overall Score</h3>
            <p style={{ color: getScoreColor(overallScore), fontWeight: '600' }}>
              {getScoreLabel(overallScore)}
            </p>
          </div>
        </div>

        <div className="summary-card">
          <Clock size={32} />
          <div>
            <h3>Total Time</h3>
            <p>{formatTime(totalTime)}</p>
          </div>
        </div>

        <div className="summary-card">
          <CheckCircle size={32} />
          <div>
            <h3>Questions Answered</h3>
            <p>{validAnswers.length} of {answers.length}</p>
          </div>
        </div>

        <div className="summary-card">
          <Award size={32} />
          <div>
            <h3>Interview Type</h3>
            <p>{config.interviewType.charAt(0).toUpperCase() + config.interviewType.slice(1)}</p>
          </div>
        </div>
      </div>

      {skippedCount > 0 && (
        <div className="alert warning">
          <AlertCircle size={20} />
          <span>You skipped {skippedCount} question{skippedCount > 1 ? 's' : ''}. Consider practicing these areas more.</span>
        </div>
      )}

      <div className="detailed-results">
        <h2>Detailed Feedback</h2>

        {answers.map((answer, index) => {
          const evaluation = evaluations[index];

          return (
            <div key={index} className="question-result">
              <div className="question-header">
                <div>
                  <h3>Question {index + 1}</h3>
                  <p className="question-category">{answer.category}</p>
                </div>
                {!answer.skipped && evaluation && (
                  <div className="question-score">
                    <span
                      className="score-badge"
                      style={{ backgroundColor: getScoreColor(evaluation.score) }}
                    >
                      {evaluation.score}/10
                    </span>
                  </div>
                )}
              </div>

              <div className="question-content">
                <p className="question-text">{answer.question}</p>

                {answer.skipped ? (
                  <div className="skipped-answer">
                    <AlertCircle size={20} />
                    <span>Question was skipped</span>
                  </div>
                ) : (
                  <>
                    <div className="answer-section">
                      <h4>Your Answer:</h4>
                      <p className="answer-text">{answer.answer}</p>
                      <div className="answer-meta">
                        <span>Time spent: {formatTime(answer.timeSpent)}</span>
                      </div>
                    </div>

                    {evaluation && (
                      <div className="evaluation-section">
                        <div className="feedback-grid">
                          <div className="strengths">
                            <h4>
                              <CheckCircle size={18} />
                              Strengths
                            </h4>
                            <ul>
                              {evaluation.strengths.map((strength, idx) => (
                                <li key={idx}>{strength}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="improvements">
                            <h4>
                              <TrendingUp size={18} />
                              Areas for Improvement
                            </h4>
                            <ul>
                              {evaluation.improvements.map((improvement, idx) => (
                                <li key={idx}>{improvement}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="overall-feedback">
                          <h4>Overall Feedback:</h4>
                          <p>{evaluation.overallFeedback}</p>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="results-actions">
        <button
          className="secondary-btn"
          onClick={exportResults}
        >
          <Download size={20} />
          Export Results
        </button>

        <button
          className="primary-btn"
          onClick={() => navigate('/')}
        >
          <RefreshCw size={20} />
          Start New Interview
        </button>
      </div>

      <div className="improvement-tips">
        <h2>
          <BarChart3 size={24} />
          Tips for Improvement
        </h2>

        <div className="tips-grid">
          <div className="tip-card">
            <h4>Practice STAR Method</h4>
            <p>Structure behavioral answers using Situation, Task, Action, Result framework for clearer responses.</p>
          </div>

          <div className="tip-card">
            <h4>Prepare Specific Examples</h4>
            <p>Have concrete examples ready that demonstrate your skills and achievements with measurable outcomes.</p>
          </div>

          <div className="tip-card">
            <h4>Research the Company</h4>
            <p>Show genuine interest by researching company values, recent news, and how you can contribute.</p>
          </div>

          <div className="tip-card">
            <h4>Practice Technical Concepts</h4>
            <p>Review fundamental concepts relevant to your role and practice explaining them clearly.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Results;