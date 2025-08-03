const request = require('supertest');
const express = require('express');
const cors = require('cors');

// Create a test version of the server
const createTestApp = () => {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Mock sample questions for testing
  const sampleQuestions = {
    technical: [
      {
        question: "Explain the difference between REST and GraphQL APIs.",
        category: "API Design",
        expectedPoints: ["REST uses multiple endpoints", "GraphQL uses single endpoint"]
      }
    ],
    behavioral: [
      {
        question: "Tell me about a time you had to work with a difficult team member.",
        category: "Teamwork",
        expectedPoints: ["Situation description", "Actions taken"]
      }
    ]
  };

  // Test endpoints
  app.post('/api/generate-questions', (req, res) => {
    const { interviewType } = req.body;
    const questions = sampleQuestions[interviewType] || sampleQuestions.technical;
    res.json({ questions: questions.slice(0, 5) });
  });

  app.post('/api/evaluate-answer', (req, res) => {
    const { question, answer } = req.body;
    
    if (!question || !answer) {
      return res.status(400).json({ error: 'Question and answer are required' });
    }

    const evaluation = {
      score: Math.floor(Math.random() * 4) + 6,
      strengths: ["Clear communication", "Relevant experience"],
      improvements: ["Add more specific examples", "Consider industry best practices"],
      overallFeedback: "Good answer with room for improvement."
    };

    res.json(evaluation);
  });

  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'OK', 
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  });

  app.post('/api/save-session', (req, res) => {
    const { sessionData } = req.body;
    
    if (!sessionData) {
      return res.status(400).json({ error: 'Session data is required' });
    }

    res.json({ 
      success: true, 
      sessionId: Date.now().toString(),
      message: 'Session saved successfully' 
    });
  });

  return app;
};

describe('API Endpoints', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
  });

  describe('POST /api/generate-questions', () => {
    test('should generate technical questions', async () => {
      const response = await request(app)
        .post('/api/generate-questions')
        .send({
          role: 'Software Engineer',
          company: 'Google',
          interviewType: 'technical',
          difficulty: 'intermediate'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('questions');
      expect(Array.isArray(response.body.questions)).toBe(true);
      expect(response.body.questions.length).toBeGreaterThan(0);
    });

    test('should generate behavioral questions', async () => {
      const response = await request(app)
        .post('/api/generate-questions')
        .send({
          role: 'Product Manager',
          company: 'Microsoft',
          interviewType: 'behavioral',
          difficulty: 'senior'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('questions');
      expect(Array.isArray(response.body.questions)).toBe(true);
    });
  });

  describe('POST /api/evaluate-answer', () => {
    test('should evaluate an answer successfully', async () => {
      const response = await request(app)
        .post('/api/evaluate-answer')
        .send({
          question: 'What is your greatest strength?',
          answer: 'My greatest strength is problem-solving. I enjoy breaking down complex issues.',
          category: 'Self-Assessment'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('score');
      expect(response.body).toHaveProperty('strengths');
      expect(response.body).toHaveProperty('improvements');
      expect(response.body).toHaveProperty('overallFeedback');
      expect(typeof response.body.score).toBe('number');
      expect(Array.isArray(response.body.strengths)).toBe(true);
      expect(Array.isArray(response.body.improvements)).toBe(true);
    });

    test('should return error for missing question', async () => {
      const response = await request(app)
        .post('/api/evaluate-answer')
        .send({
          answer: 'Some answer',
          category: 'Technical'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    test('should return error for missing answer', async () => {
      const response = await request(app)
        .post('/api/evaluate-answer')
        .send({
          question: 'Some question?',
          category: 'Technical'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/health', () => {
    test('should return health status', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('version');
    });
  });

  describe('POST /api/save-session', () => {
    test('should save session successfully', async () => {
      const sessionData = {
        role: 'Software Engineer',
        company: 'Google',
        score: 8.5,
        answers: []
      };

      const response = await request(app)
        .post('/api/save-session')
        .send({ sessionData });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('sessionId');
      expect(response.body).toHaveProperty('message');
    });

    test('should return error for missing session data', async () => {
      const response = await request(app)
        .post('/api/save-session')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });
  });
});
