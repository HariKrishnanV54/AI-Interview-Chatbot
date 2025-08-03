const AICoach = ({ currentAnswer, question }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeAnswer = async () => {
    setIsAnalyzing(true);
    // Real-time analysis of answer quality
    const response = await axios.post('/api/analyze-realtime', {
      question,
      partialAnswer: currentAnswer
    });
    setSuggestions(response.data.suggestions);
    setIsAnalyzing(false);
  };

  return (
    <div className="ai-coach">
      <h4>💡 AI Coach Suggestions</h4>
      {suggestions.map((suggestion, idx) => (
        <div key={idx} className="suggestion">
          {suggestion}
        </div>
      ))}
    </div>
  );
};