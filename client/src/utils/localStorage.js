export const saveInterviewResult = (result) => {
  const history = getInterviewHistory();
  const newResult = {
    ...result,
    id: Date.now(),
    timestamp: new Date().toISOString()
  };
  
  history.push(newResult);
  localStorage.setItem('interviewHistory', JSON.stringify(history));
  return newResult;
};

export const getInterviewHistory = () => {
  try {
    return JSON.parse(localStorage.getItem('interviewHistory') || '[]');
  } catch {
    return [];
  }
};

export const getProgressStats = () => {
  const history = getInterviewHistory();
  if (history.length === 0) return null;
  
  const scores = history.map(h => h.overallScore);
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
  const improvement = scores.length > 1 ? 
    scores[scores.length - 1] - scores[0] : 0;
  
  return {
    totalInterviews: history.length,
    averageScore: avgScore,
    improvement,
    lastInterview: history[history.length - 1]
  };
};