
import { useState, useEffect } from 'react';

function AntonymPractice() {
  const [pairs, setPairs] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWords() {
      setLoading(true);
      try {
        const res = await fetch('http://localhost:3001/words');
        const data = await res.json();
        setPairs(data.filter(w => w.word && w.antonym));
      } catch (err) {
        setPairs([]);
      }
      setLoading(false);
    }
    fetchWords();
  }, []);

  const checkAnswer = () => {
    if (answer.trim().toLowerCase() === (pairs[current]?.antonym || '').toLowerCase()) {
      setFeedback('Correct!');
    } else {
      setFeedback(`Incorrect. The antonym is "${pairs[current]?.antonym || ''}".`);
    }
  };

  const nextPair = () => {
    setCurrent((prev) => (prev + 1) % pairs.length);
    setAnswer('');
    setFeedback('');
  };

  if (loading) {
    return <div className="spelling-app"><h1>Antonym Practice</h1><div>Loading...</div></div>;
  }

  if (!pairs.length) {
    return <div className="spelling-app"><h1>Antonym Practice</h1><div>No words available for practice.</div></div>;
  }

  return (
    <div className="spelling-app">
      <h1>Antonym Practice</h1>
      <div className="input-section">
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>
          <strong>Word:</strong> {pairs[current].word}
        </div>
        <input
          type="text"
          value={answer}
          onChange={e => setAnswer(e.target.value)}
          placeholder="Enter the antonym"
          style={{ width: '300px', height: '40px', fontSize: '1.2rem' }}
        />
        <button onClick={checkAnswer} style={{ marginLeft: '1rem' }}>
          Check
        </button>
        <button onClick={nextPair} style={{ marginLeft: '1rem' }}>
          Next
        </button>
      </div>
      {feedback && (
        <div style={{ marginTop: '1rem', fontSize: '1.2rem', color: feedback === 'Correct!' ? 'green' : 'red' }}>
          {feedback}
        </div>
      )}
    </div>
  );
}

export default AntonymPractice;
