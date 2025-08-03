import React from 'react';
import { TrendingUp, Clock, Target, Award } from 'lucide-react';

const PerformanceDashboard = ({ answers, evaluations, totalTime }) => {
  const avgScore = evaluations.length > 0 ? 
    evaluations.reduce((sum, eval) => sum + eval.score, 0) / evaluations.length : 0;
  
  const avgTimePerQuestion = answers.length > 0 ? 
    totalTime / answers.length : 0;

  const completionRate = answers.filter(a => !a.skipped).length / answers.length * 100;

  return (
    <div className="performance-dashboard">
      <div className="metric-card">
        <Award className="metric-icon" />
        <div className="metric-value">{avgScore.toFixed(1)}/10</div>
        <div className="metric-label">Average Score</div>
      </div>
      
      <div className="metric-card">
        <Clock className="metric-icon" />
        <div className="metric-value">{Math.round(avgTimePerQuestion)}s</div>
        <div className="metric-label">Avg Time/Question</div>
      </div>
      
      <div className="metric-card">
        <Target className="metric-icon" />
        <div className="metric-value">{completionRate.toFixed(0)}%</div>
        <div className="metric-label">Completion Rate</div>
      </div>
      
      <div className="metric-card">
        <TrendingUp className="metric-icon" />
        <div className="metric-value">{answers.length}</div>
        <div className="metric-label">Questions Answered</div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;