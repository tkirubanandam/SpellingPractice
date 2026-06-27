import { Button } from '@mui/material';
import { useState, useEffect } from 'react';

function SpeechToSpelling() {
  const [spokenWord, setSpokenWord] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');
  const [playLetters, setPlayLetters] = useState(false);

  const playLetterSound = (letter) => {
    // Use speech synthesis for each letter
    const synth = window.speechSynthesis;
    const utter = new window.SpeechSynthesisUtterance(letter);
    utter.rate = 2;
    synth.speak(utter);
  };
  

  useEffect(() => {
    if (spokenWord && playLetters) {
      // Play the whole word instantly
      const synth = window.speechSynthesis;
      const utter = new window.SpeechSynthesisUtterance(spokenWord.split('').join(' '));
      utter.rate = .7;
      synth.speak(utter);
      setPlayLetters(false);
    }
  }, [spokenWord, playLetters]);
  const handleListen = () => {
    setError('');
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setError('Speech recognition is not supported in this browser.');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setIsListening(true);
    recognition.start();
    recognition.onresult = (event) => {
      let result = event.results[0][0].transcript.trim();
      // Only capture the first word
      result = result.split(/\s+/)[0];
      setSpokenWord(result);
      setIsListening(false);
    };
    recognition.onerror = (event) => {
      setError('Error: ' + event.error);
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
  };
  

  return (
    <div className="spelling-app">
      <h1>Speech to Spelling</h1>
      <div className="input-section">
        <button onClick={handleListen} disabled={isListening}>
          {isListening ? 'Listening...' : 'Say Something'}
        </button>
      </div>
      {spokenWord && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '40vh',
        }}>
          <div className="rainbow-spelling" style={{ fontSize: '4rem', fontWeight: 'bold', margin: '2rem 0', textAlign: 'center', letterSpacing: '0.2em' }}>
            <strong style={{ fontSize: '2.5rem', display: 'block', marginBottom: '1.5rem', color: '#185a9d', textShadow: '2px 2px 8px #43cea2' }}>Spelling:</strong>
            <span className="rainbow-letters">
              {spokenWord.split('').map((char, i) => (
                <span
                  key={i}
                  className="rainbow-letter"
                  style={{
                    animationDelay: `${i * 0.1}s`,
                    fontSize: '4rem',
                    margin: '0 0.3rem',
                    padding: '0.5rem 1rem',
                    borderRadius: '1.2rem',
                    background: 'linear-gradient(90deg, #43cea2, #185a9d)',
                    color: '#fff',
                    boxShadow: '0 2px 12px rgba(24,90,157,0.15)',
                    display: 'inline-block',
                    position: 'relative',
                  }}>
                  {char === ' ' ? '\u00A0' : char}
                  <span style={{
                    position: 'absolute',
                    top: '-1.5rem',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '1.5rem',
                    color: '#ffd700',
                    textShadow: '1px 1px 6px #185a9d',
                  }}>★</span>
                </span>
              ))}
            </span>
          </div>
          <Button variant="contained" size="large" sx={{ mt: 2, fontSize: '1.2rem', borderRadius: '2rem', px: 4 }} onClick={() => setPlayLetters(true)}>
            Sound Out Letters
          </Button>
        </div>
      )}
      {error && <div style={{ color: 'red', marginTop: '1rem' }}>{error}</div>}
    </div>
  );
}
// ...existing code...

export default SpeechToSpelling;
