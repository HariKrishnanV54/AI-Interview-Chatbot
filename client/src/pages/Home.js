import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Settings, Target, Brain, FileText, Zap } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState({
    role: '',
    company: '',
    interviewType: 'technical',
    difficulty: 'intermediate'
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleStart = async () => {
    if (config.role && config.company) {
      setIsLoading(true);
      // Small delay to show loading state
      setTimeout(() => {
        navigate('/interview', { state: config });
      }, 500);
    }
  };

  const handleInputChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const sampleRoles = [
    'Software Engineer',
    'Product Manager',
    'Data Scientist',
    'UX Designer',
    'DevOps Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer'
  ];

  const sampleCompanies = [
    'Google',
    'Microsoft',
    'Amazon',
    'Meta',
    'Apple',
    'Netflix',
    'Tesla',
    'Startup'
  ];

  return (
    <div className="home">
      <div className="hero">
        <h1>AI-Powered Interview Preparation</h1>
        <p>Practice technical and behavioral interviews with personalized AI feedback to ace your next job interview</p>
      </div>

      <div className="config-card">
        <h2>
          <Settings size={24} />
          Interview Configuration
        </h2>
        
        <div className="form-group">
          <label htmlFor="role">Target Role *</label>
          <input
            id="role"
            type="text"
            placeholder="e.g., Software Engineer, Product Manager"
            value={config.role}
            onChange={(e) => handleInputChange('role', e.target.value)}
            list="roles"
          />
          <datalist id="roles">
            {sampleRoles.map(role => (
              <option key={role} value={role} />
            ))}
          </datalist>
        </div>

        <div className="form-group">
          <label htmlFor="company">Target Company *</label>
          <input
            id="company"
            type="text"
            placeholder="e.g., Google, Microsoft, Startup"
            value={config.company}
            onChange={(e) => handleInputChange('company', e.target.value)}
            list="companies"
          />
          <datalist id="companies">
            {sampleCompanies.map(company => (
              <option key={company} value={company} />
            ))}
          </datalist>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="interviewType">Interview Type</label>
            <select
              id="interviewType"
              value={config.interviewType}
              onChange={(e) => handleInputChange('interviewType', e.target.value)}
            >
              <option value="technical">Technical Interview</option>
              <option value="behavioral">Behavioral Interview</option>
              <option value="mixed">Mixed Interview</option>
              <option value="coding">Coding Challenge</option>
              <option value="system_design">System Design</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="difficulty">Difficulty Level</label>
            <select
              id="difficulty"
              value={config.difficulty}
              onChange={(e) => handleInputChange('difficulty', e.target.value)}
            >
              <option value="entry">Entry Level</option>
              <option value="intermediate">Intermediate</option>
              <option value="senior">Senior Level</option>
              <option value="expert">Expert Level</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="questionCount">Number of Questions</label>
          <select
            id="questionCount"
            value={config.questionCount || 5}
            onChange={(e) => handleInputChange('questionCount', parseInt(e.target.value))}
          >
            <option value={3}>3 Questions (Quick Practice)</option>
            <option value={5}>5 Questions (Standard)</option>
            <option value={8}>8 Questions (Extended)</option>
            <option value={10}>10 Questions (Comprehensive)</option>
          </select>
        </div>

        <button 
          className="start-btn"
          onClick={handleStart}
          disabled={!config.role || !config.company || isLoading}
        >
          {isLoading ? (
            <>
              <div className="loading-spinner"></div>
              Preparing Interview...
            </>
          ) : (
            <>
              <Play size={20} />
              Start Interview
            </>
          )}
        </button>

        {(!config.role || !config.company) && (
          <p style={{ 
            textAlign: 'center', 
            marginTop: '1rem', 
            color: '#666', 
            fontSize: '0.9rem' 
          }}>
            Please fill in both role and company to start
          </p>
        )}
      </div>

      <div className="features">
        <div className="feature">
          <Target size={48} />
          <h3>Targeted Questions</h3>
          <p>AI generates role-specific questions tailored to your target position and company culture</p>
        </div>
        
        <div className="feature">
          <Brain size={48} />
          <h3>Smart Evaluation</h3>
          <p>Get detailed feedback on your answers with personalized improvement suggestions and scoring</p>
        </div>
        
        <div className="feature">
          <FileText size={48} />
          <h3>Comprehensive Results</h3>
          <p>Track your performance with detailed analytics and actionable insights for interview success</p>
        </div>
      </div>

      <div className="features">
        <div className="feature">
          <Zap size={48} />
          <h3>Voice Recognition</h3>
          <p>Practice speaking your answers with built-in voice recognition for a realistic interview experience</p>
        </div>
        
        <div className="feature">
          <Settings size={48} />
          <h3>Customizable Difficulty</h3>
          <p>Choose from entry-level to senior-level questions based on your experience and target role</p>
        </div>
        
        <div className="feature">
          <Target size={48} />
          <h3>Multiple Interview Types</h3>
          <p>Practice technical, behavioral, or mixed interviews to prepare for any interview format</p>
        </div>
      </div>
    </div>
  );
};

export default Home;