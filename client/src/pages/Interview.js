import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mic, MicOff, Send, SkipForward, Clock, AlertCircle, Brain } from 'lucide-react';
import axios from 'axios';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

const Interview = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const config = location.state;
  
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [answers, setAnswers] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const [questionStartTime, setQuestionStartTime] = useState(null);
  
  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition
  } = useSpeechRecognition();

  useEffect(() => {
    if (!config) {
      navigate('/');
      return;
    }
    generateQuestions();
    setStartTime(new Date());
  }, [config, navigate]);

  useEffect(() => {
    if (transcript) {
      setAnswer(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (questions.length > 0) {
      setQuestionStartTime(new Date());
    }
  }, [currentQuestion, questions]);

  const generateQuestions = async () => {
    try {
      setIsLoading(true);
      const response = await axios.post('/api/generate-questions', config);
      setQuestions(response.data.questions);
    } catch (error) {
      console.error('Error generating questions:', error);
      // Fallback questions if API fails
      const fallbackQuestions = [
        {
          question: "Tell me about yourself and your background.",
          category: "General",
          expectedPoints: ["Background summary", "Relevant experience", "Career goals"]
        },
        {
          question: "Why are you interested in this role?",
          category: "Motivation",
          expectedPoints: ["Role alignment", "Company interest", "Career growth"]
        },
        {
          question: "What are your greatest strengths?",
          category: "Self-Assessment",
          expectedPoints: ["Specific strengths", "Examples", "Relevance to role"]
        }
      ];
      setQuestions(fallbackQuestions);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert('Please provide an answer before proceeding.');
      return;
    }

    const currentQ = questions[currentQuestion];
    const timeSpent = questionStartTime ? 
      Math.round((new Date() - questionStartTime) / 1000) : 0;
    
    const answerData = {
      question: currentQ.question,
      answer: answer.trim(),
      category: currentQ.category,
      timeSpent,
      questionNumber: currentQuestion + 1
    };

    const newAnswers = [...answers, answerData];
    setAnswers(newAnswers);
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setAnswer('');
      resetTranscript();
    } else {
      // Interview complete
      const totalTime = startTime ? 
        Math.round((new Date() - startTime) / 1000) : 0;
      
      navigate('/results', { 
        state: { 
          answers: newAnswers, 
          config,
          totalTime
        } 
      });
    }
  };

  const handleSkip = () => {
    const currentQ = questions[currentQuestion];
    const answerData = {
      question: currentQ.question,
      answer: 'Question skipped',
      category: currentQ.category,
      timeSpent: 0,
      questionNumber: currentQuestion + 1,
      skipped: true
    };

    const newAnswers = [...answers, answerData];
    setAnswers(newAnswers);
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setAnswer('');
      resetTranscript();
    } else {
      const totalTime = startTime ? 
        Math.round((new Date() - startTime) / 1000) : 0;
      
      navigate('/results', { 
        state: { 
          answers: newAnswers, 
          config,
          totalTime
        } 
      });
    }
  };

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
    } else {
      resetTranscript();
      SpeechRecognition.startListening({ 
        continuous: true,
        language: 'en-US'
      });
    }
  };

  if (!config) {
    return (
      <div className="loading">
        <AlertCircle size={48} />
        <p>No interview configuration found. Redirecting to home...</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="loading">
        <Brain size={48} />
        <p>Generating personalized questions for {config.role} at {config.company}...</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="loading">
        <AlertCircle size={48} />
        <p>Failed to generate questions. Please try again.</p>
        <button 
          className="primary-btn"
          onClick={() => navigate('/')}
          style={{ marginTop: '2rem' }}
        >
          Back to Home
        </button>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="interview">
      <div className="interview-header">
        <div>
          <h2>{config.role} at {config.company}</h2>
          <p style={{ color: '#666', marginTop: '0.5rem' }}>
            {config.interviewType.charAt(0).toUpperCase() + config.interviewType.slice(1)} Interview • {config.difficulty.charAt(0).toUpperCase() + config.difficulty.slice(1)} Level
          </p>
        </div>
        <div className="progress">
          <div style={{ marginBottom: '0.5rem' }}>
            Question {currentQuestion + 1} of {questions.length}
          </div>
          <div style={{ 
            width: '200px', 
            height: '6px', 
            background: 'rgba(255,255,255,0.3)', 
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${progress}%`,
              height: '100%',
              background: 'white',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      </div>

      <div className="question-card">
        <div className="question-category">
          {currentQ?.category}
        </div>
        <h3>{currentQ?.question}</h3>
        {currentQ?.expectedPoints && (
          <div style={{ 
            marginTop: '1rem', 
            padding: '1rem', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            fontSize: '0.9rem',
            color: '#666'
          }}>
            <strong>Consider mentioning:</strong>
            <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
              {currentQ.expectedPoints.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="answer-section">
        <div className="answer-controls">
          {browserSupportsSpeechRecognition ? (
            <button
              className={`mic-btn ${listening ? 'listening' : ''}`}
              onClick={toggleListening}
              title={listening ? 'Stop recording' : 'Start voice recording'}
            >
              {listening ? <MicOff size={20} /> : <Mic size={20} />}
              {listening ? 'Stop Recording' : 'Voice Input'}
            </button>
          ) : (
            <div style={{ 
              padding: '0.75rem', 
              background: '#fff3cd', 
              border: '1px solid #ffeaa7',
              borderRadius: '8px',
              fontSize: '0.9rem',
              color: '#856404'
            }}>
              Voice recognition not supported in this browser. Please type your answer.
            </div>
          )}
          
          {listening && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              color: '#ff4757',
              fontSize: '0.9rem',
              fontWeight: '500'
            }}>
              <div className="loading-spinner" style={{ 
                width: '16px', 
                height: '16px',
                borderWidth: '2px'
              }}></div>
              Listening...
            </div>
          )}
        </div>

        <textarea
          className="answer-input"
          placeholder="Type your answer here or use voice recording above..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={8}
        />

        <div className="answer-actions">
          <button
            className="skip-btn"
            onClick={handleSkip}
            title="Skip this question"
          >
            <SkipForward size={20} />
            Skip Question
          </button>
          
          <button
            className="submit-btn"
            onClick={handleSubmitAnswer}
            disabled={!answer.trim()}
          >
            <Send size={20} />
            {currentQuestion < questions.length - 1 ? 'Next Question' : 'Finish Interview'}
          </button>
        </div>

        <div style={{ 
          marginTop: '1rem', 
          textAlign: 'center', 
          fontSize: '0.9rem', 
          color: '#666' 
        }}>
          Take your time to provide thoughtful answers. Quality over speed!
        </div>
      </div>
    </div>
  );
};

export default Interview;