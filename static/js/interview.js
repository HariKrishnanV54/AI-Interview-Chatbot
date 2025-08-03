class InterviewSession {
    constructor() {
        this.sessionData = null;
        this.currentQuestionIndex = 0;
        this.recognition = null;
        this.isRecording = false;

        this.initializeElements();
        this.loadSession();
        this.initializeVoiceRecognition();
        this.bindEvents();
    }
    
    initializeElements() {
        this.backBtn = document.getElementById('backBtn');
        this.sessionTitle = document.getElementById('sessionTitle');
        this.sessionDetails = document.getElementById('sessionDetails');
        this.questionProgress = document.getElementById('questionProgress');
        
        this.questionCategory = document.getElementById('questionCategory');
        this.questionDifficulty = document.getElementById('questionDifficulty');
        this.currentQuestion = document.getElementById('currentQuestion');
        
        this.voiceBtn = document.getElementById('voiceBtn');
        this.voiceStatus = document.getElementById('voiceStatus');
        this.answerInput = document.getElementById('answerInput');
        this.wordCount = document.getElementById('wordCount');
        this.submitBtn = document.getElementById('submitBtn');
        this.skipBtn = document.getElementById('skipBtn');
        
        this.feedbackModal = document.getElementById('feedbackModal');
        this.completionModal = document.getElementById('completionModal');
        this.loadingOverlay = document.getElementById('loadingOverlay');
    }
    
    loadSession() {
        const sessionJson = localStorage.getItem('interviewSession');
        if (!sessionJson) {
            window.location.href = '/';
            return;
        }
        
        this.sessionData = JSON.parse(sessionJson);
        this.currentQuestionIndex = this.sessionData.currentQuestionIndex || 0;
        
        const info = this.sessionData.sessionInfo;
        this.sessionTitle.textContent = `${info.interview_type.charAt(0).toUpperCase() + info.interview_type.slice(1)} Interview`;
        this.sessionDetails.textContent = `${info.role} at ${info.company} • ${info.experience_level} level`;
        
        this.displayCurrentQuestion();
    }
    
    displayCurrentQuestion() {
        if (this.currentQuestionIndex >= this.sessionData.questions.length) {
            this.completeInterview();
            return;
        }
        
        const question = this.sessionData.questions[this.currentQuestionIndex];
        
        this.questionCategory.textContent = question.category || 'General';
        this.questionDifficulty.textContent = question.difficulty || 'Medium';
        this.currentQuestion.textContent = question.question;
        
        this.questionProgress.textContent = 
            `Question ${this.currentQuestionIndex + 1} of ${this.sessionData.questions.length}`;
        
        this.answerInput.value = '';
        this.updateWordCount();
    }
    
    initializeVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';
            
            this.recognition.onstart = () => {
                this.isRecording = true;
                this.voiceBtn.classList.add('recording');
                this.voiceBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Recording';
                this.voiceStatus.classList.remove('hidden');
            };
            
            this.recognition.onresult = (event) => {
                let finalTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    }
                }
                
                if (finalTranscript) {
                    this.answerInput.value += finalTranscript + ' ';
                    this.updateWordCount();
                }
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.stopVoiceRecognition();
                InterviewUtils.showToast('Voice recognition error. Please try again.', 'error');
            };
            
            this.recognition.onend = () => {
                this.stopVoiceRecognition();
            };
        } else {
            this.voiceBtn.style.display = 'none';
            console.warn('Speech recognition not supported');
        }
    }
    
    startVoiceRecognition() {
        if (this.recognition && !this.isRecording) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Failed to start voice recognition:', error);
                InterviewUtils.showToast('Failed to start voice recognition', 'error');
            }
        }
    }
    
    stopVoiceRecognition() {
        if (this.recognition && this.isRecording) {
            this.recognition.stop();
        }
        
        this.isRecording = false;
        this.voiceBtn.classList.remove('recording');
        this.voiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Voice Input';
        this.voiceStatus.classList.add('hidden');
    }
    
    updateWordCount() {
        const words = this.answerInput.value.trim().split(/\s+/).filter(word => word.length > 0);
        this.wordCount.textContent = words.length;
    }
    

    
    bindEvents() {
        this.backBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to exit the interview? Your progress will be lost.')) {
                localStorage.removeItem('interviewSession');
                window.location.href = '/';
            }
        });
        
        this.voiceBtn.addEventListener('click', () => {
            if (this.isRecording) {
                this.stopVoiceRecognition();
            } else {
                this.startVoiceRecognition();
            }
        });
        
        this.answerInput.addEventListener('input', () => {
            this.updateWordCount();
        });
        
        this.submitBtn.addEventListener('click', () => {
            this.submitAnswer();
        });
        
        this.skipBtn.addEventListener('click', () => {
            this.skipQuestion();
        });
        
        document.getElementById('closeFeedback')?.addEventListener('click', () => {
            this.feedbackModal.classList.add('hidden');
        });
        
        document.getElementById('nextQuestionBtn')?.addEventListener('click', () => {
            this.feedbackModal.classList.add('hidden');
            this.nextQuestion();
        });
        
        document.getElementById('newSessionBtn')?.addEventListener('click', () => {
            localStorage.removeItem('interviewSession');
            window.location.href = '/';
        });
        
        document.getElementById('homeBtn')?.addEventListener('click', () => {
            localStorage.removeItem('interviewSession');
            window.location.href = '/';
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                this.submitAnswer();
            }
        });
    }
    
    async submitAnswer() {
        const answer = this.answerInput.value.trim();
        
        if (!answer) {
            InterviewUtils.showToast('Please provide an answer before submitting.', 'error');
            return;
        }
        
        if (answer.length < 10) {
            InterviewUtils.showToast('Please provide a more detailed answer.', 'error');
            return;
        }
        
        this.stopVoiceRecognition();
        this.showLoading(true, 'Evaluating your response...', 'Our AI is analyzing your answer and preparing feedback');
        
        try {
            const question = this.sessionData.questions[this.currentQuestionIndex];
            
            const response = await fetch('/api/evaluate-response', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    question: question.question,
                    answer: answer,
                    interview_type: this.sessionData.sessionInfo.interview_type
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.sessionData.responses.push({
                    question: question.question,
                    answer: answer,
                    evaluation: result.evaluation,
                    timestamp: new Date().toISOString()
                });
                
                localStorage.setItem('interviewSession', JSON.stringify(this.sessionData));
                
                this.showFeedback(result.evaluation);
            } else {
                throw new Error(result.error || 'Failed to evaluate response');
            }
            
        } catch (error) {
            console.error('Evaluation error:', error);
            InterviewUtils.showToast(error.message || 'Failed to evaluate response. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }
    
    skipQuestion() {
        if (confirm('Are you sure you want to skip this question?')) {
            this.nextQuestion();
        }
    }
    
    nextQuestion() {
        this.currentQuestionIndex++;
        this.sessionData.currentQuestionIndex = this.currentQuestionIndex;
        localStorage.setItem('interviewSession', JSON.stringify(this.sessionData));
        
        this.displayCurrentQuestion();
    }
    
    showFeedback(evaluation) {
        document.getElementById('scoreValue').textContent = evaluation.score;
        
        const strengthsList = document.getElementById('strengthsList');
        strengthsList.innerHTML = '';
        evaluation.strengths.forEach(strength => {
            const li = document.createElement('li');
            li.textContent = strength;
            strengthsList.appendChild(li);
        });
        
        const improvementsList = document.getElementById('improvementsList');
        improvementsList.innerHTML = '';
        evaluation.improvements.forEach(improvement => {
            const li = document.createElement('li');
            li.textContent = improvement;
            improvementsList.appendChild(li);
        });
        
        document.getElementById('overallFeedback').textContent = evaluation.overall_feedback;
        
        this.feedbackModal.classList.remove('hidden');
    }
    
    completeInterview() {
        const responses = this.sessionData.responses;
        const avgScore = responses.length > 0
            ? (responses.reduce((sum, r) => sum + r.evaluation.score, 0) / responses.length).toFixed(1)
            : '0';

        document.getElementById('avgScore').textContent = avgScore;
        document.getElementById('questionsAnswered').textContent =
            `${responses.length}/${this.sessionData.questions.length}`;
        
        this.completionModal.classList.remove('hidden');
    }
    
    showLoading(show, title = 'Processing...', message = 'Please wait') {
        if (show) {
            document.getElementById('loadingTitle').textContent = title;
            document.getElementById('loadingMessage').textContent = message;
            this.loadingOverlay.classList.remove('hidden');
        } else {
            this.loadingOverlay.classList.add('hidden');
        }
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);

    const toggleText = document.querySelector('.theme-toggle-text');
    if (toggleText) {
        toggleText.textContent = newTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }

    if (window.InterviewUtils) {
        window.InterviewUtils.showToast(`Switched to ${newTheme} mode`, 'success');
    }
}

function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    const toggleText = document.querySelector('.theme-toggle-text');
    if (toggleText) {
        toggleText.textContent = savedTheme === 'dark' ? 'Light Mode' : 'Dark Mode';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();

    new InterviewSession();
});
