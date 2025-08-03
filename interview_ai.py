#!/usr/bin/env python3

import os
import json
import logging
import webbrowser
from datetime import datetime
from threading import Timer
from flask import Flask, render_template, request, jsonify
from groq import Groq

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s | %(levelname)s | %(message)s',
    datefmt='%H:%M:%S'
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
app.config.update(
    SECRET_KEY=os.environ.get('SECRET_KEY', 'ai-interview-assistant-2024'),
    JSON_SORT_KEYS=False,
    JSONIFY_PRETTYPRINT_REGULAR=True
)


GROQ_API_KEY = os.environ.get('GROQ_API_KEY')
groq_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None



class ModernInterviewEngine:
    """
    Advanced AI-powered interview engine with intelligent question generation
    and sophisticated response evaluation capabilities.
    """
    
    def __init__(self):
        self.question_templates = {
            'technical': [
                "Design and explain a {topic} system that can handle high traffic and scale efficiently.",
                "How would you optimize {topic} performance in a production environment?",
                "Explain the trade-offs and best practices when implementing {topic}.",
                "Walk me through debugging a complex {topic} issue in a distributed system.",
                "Compare different approaches to {topic} and justify your preferred solution."
            ],
            'behavioral': [
                "Describe a challenging situation where you had to {situation} and the outcome.",
                "Tell me about a time when you successfully {situation} under pressure.",
                "Give me a specific example of how you {situation} in a team environment.",
                "Walk me through your approach when you need to {situation} quickly.",
                "Share an experience where {situation} didn't go as planned and how you handled it."
            ],
            'mixed': []  # Will combine both types
        }
        
        self.technical_domains = [
            "microservices architecture", "distributed systems", "database optimization",
            "API design and security", "cloud infrastructure", "machine learning pipelines",
            "real-time data processing", "containerization and orchestration",
            "system monitoring and observability", "performance optimization",
            "security best practices", "scalable web applications"
        ]
        
        self.behavioral_scenarios = [
            "lead a cross-functional project", "resolve conflicts between team members",
            "learn a completely new technology stack", "give constructive feedback to peers",
            "handle a critical production incident", "prioritize competing urgent requests",
            "mentor junior team members", "adapt to sudden requirement changes",
            "present technical concepts to non-technical stakeholders",
            "make decisions with incomplete information"
        ]
    
    def generate_interview_questions(self, role, company, interview_type, experience_level, num_questions=5):
        """Generate personalized interview questions using AI or intelligent templates."""
        try:
            num_questions = int(num_questions)
            
            if groq_client:
                return self._generate_ai_powered_questions(
                    role, company, interview_type, experience_level, num_questions
                )
            else:
                return self._generate_intelligent_template_questions(
                    interview_type, num_questions, role, experience_level
                )
                
        except Exception as e:
            logger.error(f"Question generation failed: {e}")
            return self._generate_fallback_questions(num_questions)
    
    def _generate_ai_powered_questions(self, role, company, interview_type, experience_level, num_questions):
        """Generate questions using advanced AI with contextual understanding."""
        try:
            context_prompt = f"""
            You are an expert technical interviewer creating {num_questions} {interview_type} interview questions 
            for a {experience_level} {role} position at {company}.
            
            Requirements:
            - Questions should be relevant to {role} responsibilities and {company}'s tech stack
            - Difficulty should match {experience_level} expectations
            - Include practical, scenario-based questions
            - Focus on problem-solving and real-world applications
            - Ensure questions test both technical depth and practical experience
            
            Return ONLY a JSON array with this exact format:
            [
                {{
                    "question": "Your detailed question here...",
                    "category": "System Design|Coding|Behavioral|Architecture",
                    "difficulty": "Easy|Medium|Hard",
                    "focus_area": "specific skill or concept being tested"
                }}
            ]
            """
            
            response = groq_client.chat.completions.create(
                messages=[{"role": "user", "content": context_prompt}],
                model="llama3-8b-8192",
                temperature=0.7,
                max_tokens=1500
            )
            
            content = response.choices[0].message.content.strip()
            

            start_idx = content.find('[')
            end_idx = content.rfind(']') + 1
            
            if start_idx != -1 and end_idx != -1:
                json_content = content[start_idx:end_idx]
                questions = json.loads(json_content)
                

                return self._validate_and_enhance_questions(questions)
            else:
                raise ValueError("Invalid AI response format")
                
        except Exception as e:
            logger.warning(f"AI question generation failed: {e}. Using intelligent templates.")
            return self._generate_intelligent_template_questions(
                interview_type, num_questions, role, experience_level
            )
    
    def _generate_intelligent_template_questions(self, interview_type, num_questions, role, experience_level):
        """Generate questions using intelligent templates with role-specific customization."""
        import random
        
        questions = []
        templates = self.question_templates.get(interview_type, self.question_templates['behavioral'])
        
        if interview_type == 'technical':
            domains = random.sample(self.technical_domains, min(num_questions, len(self.technical_domains)))
            for domain in domains:
                template = random.choice(templates)
                difficulty = self._determine_difficulty(experience_level)
                questions.append({
                    'question': template.format(topic=domain),
                    'category': 'Technical',
                    'difficulty': difficulty,
                    'focus_area': domain
                })
        
        elif interview_type == 'behavioral':
            scenarios = random.sample(self.behavioral_scenarios, min(num_questions, len(self.behavioral_scenarios)))
            for scenario in scenarios:
                template = random.choice(templates)
                questions.append({
                    'question': template.format(situation=scenario),
                    'category': 'Behavioral',
                    'difficulty': 'Medium',
                    'focus_area': 'Leadership & Communication'
                })
        
        else:  # mixed
            tech_count = num_questions // 2
            behavioral_count = num_questions - tech_count
            
            tech_questions = self._generate_intelligent_template_questions('technical', tech_count, role, experience_level)
            behavioral_questions = self._generate_intelligent_template_questions('behavioral', behavioral_count, role, experience_level)
            
            questions = tech_questions + behavioral_questions
            random.shuffle(questions)
        
        return questions[:num_questions]
    
    def _determine_difficulty(self, experience_level):
        """Determine question difficulty based on experience level."""
        difficulty_map = {
            'entry': 'Easy',
            'mid-level': 'Medium', 
            'senior': 'Hard',
            'lead': 'Hard'
        }
        return difficulty_map.get(experience_level, 'Medium')
    
    def _validate_and_enhance_questions(self, questions):
        """Validate and enhance AI-generated questions."""
        enhanced_questions = []
        
        for q in questions:
            if isinstance(q, dict) and 'question' in q:
                enhanced_q = {
                    'question': q.get('question', '').strip(),
                    'category': q.get('category', 'General'),
                    'difficulty': q.get('difficulty', 'Medium'),
                    'focus_area': q.get('focus_area', 'Problem Solving')
                }
                
                if len(enhanced_q['question']) > 20:  # Ensure question is substantial
                    enhanced_questions.append(enhanced_q)
        
        return enhanced_questions
    
    def _generate_fallback_questions(self, num_questions):
        """Generate basic fallback questions when all else fails."""
        fallback_questions = [
            {
                'question': 'Tell me about your most challenging technical project and how you overcame obstacles.',
                'category': 'Experience',
                'difficulty': 'Medium',
                'focus_area': 'Problem Solving'
            },
            {
                'question': 'How do you approach learning new technologies and staying current in your field?',
                'category': 'Growth',
                'difficulty': 'Easy',
                'focus_area': 'Continuous Learning'
            },
            {
                'question': 'Describe a time when you had to work with a difficult team member or stakeholder.',
                'category': 'Behavioral',
                'difficulty': 'Medium',
                'focus_area': 'Communication'
            },
            {
                'question': 'Walk me through your process for debugging a complex technical issue.',
                'category': 'Technical',
                'difficulty': 'Medium',
                'focus_area': 'Problem Solving'
            },
            {
                'question': 'How do you prioritize tasks when everything seems urgent?',
                'category': 'Behavioral',
                'difficulty': 'Easy',
                'focus_area': 'Time Management'
            }
        ]
        
        import random
        return random.sample(fallback_questions, min(num_questions, len(fallback_questions)))
    
    def evaluate_response(self, question, answer, interview_type, question_category=None):
        """Evaluate user response with advanced AI analysis or intelligent scoring."""
        try:
            if not answer or len(answer.strip()) < 10:
                return {
                    'score': 3,
                    'strengths': ['Response provided'],
                    'improvements': ['Provide more detailed and specific answers', 'Include concrete examples'],
                    'overall_feedback': 'Your response is too brief. Try to provide more detailed explanations with specific examples.'
                }
            
            if groq_client:
                return self._ai_powered_evaluation(question, answer, interview_type, question_category)
            else:
                return self._intelligent_template_evaluation(answer, interview_type)
                
        except Exception as e:
            logger.error(f"Response evaluation failed: {e}")
            return self._basic_evaluation(answer)
    
    def _ai_powered_evaluation(self, question, answer, interview_type, question_category):
        """Advanced AI-powered response evaluation."""
        try:
            evaluation_prompt = f"""
            Evaluate this interview response as an expert interviewer:
            
            Question: {question}
            Answer: {answer}
            Interview Type: {interview_type}
            Category: {question_category or 'General'}
            
            Provide detailed feedback in this JSON format:
            {{
                "score": 7,
                "strengths": ["specific strength 1", "specific strength 2"],
                "improvements": ["specific improvement 1", "specific improvement 2"],
                "overall_feedback": "detailed constructive feedback paragraph"
            }}
            
            Scoring criteria (1-10):
            - Clarity and structure of response
            - Depth of technical knowledge (if applicable)
            - Use of specific examples and metrics
            - Problem-solving approach
            - Communication effectiveness
            """
            
            response = groq_client.chat.completions.create(
                messages=[{"role": "user", "content": evaluation_prompt}],
                model="llama3-8b-8192",
                temperature=0.3,
                max_tokens=800
            )
            
            content = response.choices[0].message.content.strip()
            
            start_idx = content.find('{')
            end_idx = content.rfind('}') + 1
            
            if start_idx != -1 and end_idx != -1:
                json_content = content[start_idx:end_idx]
                evaluation = json.loads(json_content)
                
                return self._validate_evaluation(evaluation)
            else:
                raise ValueError("Invalid AI evaluation format")
                
        except Exception as e:
            logger.warning(f"AI evaluation failed: {e}. Using intelligent template evaluation.")
            return self._intelligent_template_evaluation(answer, interview_type)
    
    def _intelligent_template_evaluation(self, answer, interview_type):
        """Intelligent template-based evaluation with multiple criteria."""
        import random
        
        word_count = len(answer.split())
        sentence_count = len([s for s in answer.split('.') if s.strip()])
        
        base_score = 5
        
        if word_count >= 100:
            base_score += 2
        elif word_count >= 50:
            base_score += 1
        elif word_count < 20:
            base_score -= 1
        
        if sentence_count >= 3:
            base_score += 1
        
        quality_indicators = ['example', 'experience', 'result', 'challenge', 'solution', 'learned', 'improved']
        found_indicators = sum(1 for indicator in quality_indicators if indicator in answer.lower())
        base_score += min(found_indicators, 2)
        
        final_score = max(4, min(base_score, 9))
        
        strengths = []
        improvements = []
        
        if word_count >= 50:
            strengths.append("Comprehensive and detailed response")
        if found_indicators >= 2:
            strengths.append("Good use of specific examples and experiences")
        if sentence_count >= 3:
            strengths.append("Well-structured answer with clear flow")
        
        if word_count < 50:
            improvements.append("Provide more detailed explanations and examples")
        if found_indicators < 2:
            improvements.append("Include specific examples and quantifiable results")
        if interview_type == 'technical' and 'technical' not in answer.lower():
            improvements.append("Include more technical details and methodologies")
        
        if not strengths:
            strengths = ["Clear communication", "Relevant response to the question"]
        if not improvements:
            improvements = ["Consider adding more specific examples", "Expand on the impact of your actions"]
        
        feedback_templates = [
            f"Strong response showing good understanding. Score: {final_score}/10. Focus on adding more specific metrics and outcomes.",
            f"Well-articulated answer with room for improvement. Score: {final_score}/10. Consider providing more concrete examples.",
            f"Good foundation in your response. Score: {final_score}/10. Enhance with more detailed explanations and results."
        ]
        
        return {
            'score': final_score,
            'strengths': strengths[:3],  # Limit to 3 strengths
            'improvements': improvements[:3],  # Limit to 3 improvements
            'overall_feedback': random.choice(feedback_templates)
        }
    
    def _validate_evaluation(self, evaluation):
        """Validate and sanitize AI evaluation response."""
        validated = {
            'score': max(1, min(int(evaluation.get('score', 5)), 10)),
            'strengths': evaluation.get('strengths', ['Clear communication'])[:3],
            'improvements': evaluation.get('improvements', ['Add more specific examples'])[:3],
            'overall_feedback': evaluation.get('overall_feedback', 'Good response with room for improvement.')
        }
        
        if not validated['strengths']:
            validated['strengths'] = ['Response addresses the question']
        if not validated['improvements']:
            validated['improvements'] = ['Consider adding more detail']
        
        return validated
    
    def _basic_evaluation(self, answer):
        """Basic fallback evaluation."""
        word_count = len(answer.split())
        score = 7 if word_count >= 30 else 5 if word_count >= 15 else 4
        
        return {
            'score': score,
            'strengths': ['Response provided', 'Addresses the question'],
            'improvements': ['Add more specific examples', 'Include quantifiable results'],
            'overall_feedback': f'Your response shows effort. Consider expanding with more details and examples for a stronger answer.'
        }


interview_engine = ModernInterviewEngine()


@app.route('/')
def index():
    """Modern landing page with enhanced UI."""
    return render_template('index.html')

@app.route('/interview')
def interview_session():
    """Advanced interview session interface."""
    return render_template('interview.html')

@app.route('/api/health')
def health_check():
    """System health and status endpoint."""
    return jsonify({
        'status': 'healthy',
        'version': '2.0.0',
        'ai_enabled': groq_client is not None,
        'features': ['question_generation', 'response_evaluation', 'voice_input'],
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/generate-questions', methods=['POST'])
def api_generate_questions():
    """Advanced question generation API endpoint."""
    try:
        data = request.get_json()
        
        role = data.get('role', 'Software Engineer').strip()
        company = data.get('company', 'Tech Company').strip()
        interview_type = data.get('interview_type', 'technical').lower()
        experience_level = data.get('experience_level', 'mid-level').lower()
        num_questions = int(data.get('num_questions', 5))
        
        if not role or not company:
            return jsonify({
                'success': False,
                'error': 'Role and company are required fields.'
            }), 400
        
        if num_questions < 1 or num_questions > 15:
            return jsonify({
                'success': False,
                'error': 'Number of questions must be between 1 and 15.'
            }), 400
        
        questions = interview_engine.generate_interview_questions(
            role, company, interview_type, experience_level, num_questions
        )
        
        if not questions:
            return jsonify({
                'success': False,
                'error': 'Failed to generate questions. Please try again.'
            }), 500
        
        return jsonify({
            'success': True,
            'questions': questions,
            'session_info': {
                'role': role,
                'company': company,
                'interview_type': interview_type,
                'experience_level': experience_level,
                'total_questions': len(questions),
                'ai_powered': groq_client is not None,
                'timestamp': datetime.now().isoformat()
            }
        })
        
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': f'Invalid input: {str(e)}'
        }), 400
    except Exception as e:
        logger.error(f"Question generation error: {e}")
        return jsonify({
            'success': False,
            'error': 'An unexpected error occurred. Please try again.'
        }), 500

@app.route('/api/evaluate-response', methods=['POST'])
def api_evaluate_response():
    """Advanced response evaluation API endpoint."""
    try:
        data = request.get_json()
        
        question = data.get('question', '').strip()
        answer = data.get('answer', '').strip()
        interview_type = data.get('interview_type', 'technical').lower()
        question_category = data.get('question_category', None)
        
        if not question:
            return jsonify({
                'success': False,
                'error': 'Question is required for evaluation.'
            }), 400
        
        if not answer:
            return jsonify({
                'success': False,
                'error': 'Please provide an answer to evaluate.'
            }), 400
        
        if len(answer) < 5:
            return jsonify({
                'success': False,
                'error': 'Answer is too short. Please provide a more detailed response.'
            }), 400
        
        evaluation = interview_engine.evaluate_response(
            question, answer, interview_type, question_category
        )
        
        return jsonify({
            'success': True,
            'evaluation': evaluation,
            'metadata': {
                'word_count': len(answer.split()),
                'character_count': len(answer),
                'ai_powered': groq_client is not None,
                'timestamp': datetime.now().isoformat()
            }
        })
        
    except Exception as e:
        logger.error(f"Response evaluation error: {e}")
        return jsonify({
            'success': False,
            'error': 'Failed to evaluate response. Please try again.'
        }), 500


def open_browser_delayed():
    """Open browser after server startup delay."""
    import time
    time.sleep(2)
    try:
        webbrowser.open('http://localhost:5000')
        logger.info("🌐 Browser opened automatically")
    except Exception as e:
        logger.warning(f"Could not open browser automatically: {e}")

def print_startup_banner():
    """Display modern startup banner."""
    print("\n" + "="*60)
    print("🤖 AI-POWERED INTERVIEW PREPARATION ASSISTANT v2.0")
    print("="*60)
    print(f"🚀 Server: http://localhost:5000")
    print(f"🧠 AI Mode: {'Enabled (Groq)' if groq_client else 'Demo Mode'}")
    print(f"⚡ Features: Question Generation | Response Evaluation | Voice Input")
    print(f"🎨 Interface: Modern Glass Morphism Design")
    print("="*60)
    print("📖 Usage:")
    print("   • Fill out the interview setup form")
    print("   • Practice with AI-generated questions")
    print("   • Get detailed feedback on your responses")
    print("   • Track your progress and improvement")
    print("="*60)
    if not groq_client:
        print("💡 Tip: Set GROQ_API_KEY environment variable for full AI features")
        print("="*60)
    print()

if __name__ == '__main__':
    print_startup_banner()
    
    Timer(1.5, open_browser_delayed).start()
    
    try:
        app.run(
            host='0.0.0.0',
            port=int(os.environ.get('PORT', 5000)),
            debug=os.environ.get('FLASK_ENV') == 'development',
            use_reloader=False  # Disable reloader to prevent double browser opening
        )
    except KeyboardInterrupt:
        print("\n👋 Interview Assistant stopped. Thanks for using our app!")
    except Exception as e:
        logger.error(f"Failed to start server: {e}")
        print(f"\n❌ Error starting server: {e}")
        print("💡 Make sure port 5000 is available and try again.")
