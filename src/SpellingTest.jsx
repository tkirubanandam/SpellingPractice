import React, { useState, useEffect, useRef } from 'react';
import { TextField, Button, Typography, Box, Modal } from '@mui/material';
import popSound from './assets/pop.mp3';
import BubbleOverlay from './BubbleOverlay'; // Import BubbleOverlay component
import coolImage from './assets/cool.jpg';
import didItImage from './assets/didIt.jpg';
import happyImage from './assets/happy.jpg';
import isItImage from './assets/isIt.jpg';
import thinkingImage from './assets/thinking.jpg';

// Bubble animation and sound
function playPopSound() {
  const audio = new window.Audio(popSound);
  audio.currentTime = 0;
  audio.play();
}

// Utility to scramble an array
function scrambleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const SpellingTest = ({ user }) => {
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [results, setResults] = useState([]);
  const [testOver, setTestOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState('typing'); // 'typing' or 'bubble'
  const [bubbleAnswer, setBubbleAnswer] = useState('');
  const [showBubbles, setShowBubbles] = useState(false);
  const [timer, setTimer] = useState(0);
  const [feedbackTimer, setFeedbackTimer] = useState(null);
  const timerRef = useRef();
  const feedbackTimerRef = useRef();

  useEffect(() => {
    fetch('http://localhost:3001/words')
      .then(res => res.json())
      .then(data => setWords(data));
  }, []);

  const speakWord = (word) => {
    const synth = window.speechSynthesis;
    const utterWord = new window.SpeechSynthesisUtterance(word);
    // Select a female voice
    const voices = synth.getVoices();
    const femaleVoice = voices.find(v => v.name.includes('Female') || v.name.includes('woman') || v.name.includes('Google UK English Female')) || voices[1];
    if (femaleVoice) utterWord.voice = femaleVoice;
    utterWord.pitch = 1.2;
    utterWord.rate = 0.9;
    synth.speak(utterWord);
  };

  useEffect(() => {
    if (started && words.length && !testOver) {
      speakWord(words[currentIndex]?.word);
    }
  }, [currentIndex, words, testOver, started]);

  const playSuccessSound = () => {
    const audio = new window.Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_115b9b7c8b.mp3'); // Trumpet sound
    audio.currentTime = 0;
    audio.play();
  };

  const playFailureSound = () => {
    const audio = new window.Audio('https://cdn.pixabay.com/audio/2022/02/08/audio_d59c13ad92.mp3'); // Failure buzzer
    audio.currentTime = 0;
    audio.play();
  };

  const handleSubmit = () => {
    // Normalize apostrophes: handle both straight (') and curly (' ') apostrophes and other variants (8217 is Unicode right single quote)
    const normalizeWord = (word) => word.trim().toLowerCase().replace(/['´`\u2019]/g, "'");
    const normalizedAnswer = normalizeWord(answer);
    const normalizedCorrect = normalizeWord(words[currentIndex].word);
    const correct = normalizedAnswer === normalizedCorrect;
    setIsCorrect(correct);
    setShowFeedback(true);
    setResults([...results, {
      word: words[currentIndex].word,
      entered: answer,
      correct
    }]);
    if (correct) {
      playSuccessSound();
      // Auto-close feedback after 2 seconds for correct answers
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => {
        handleContinue();
      }, 2000);
    } else {
      playFailureSound();
    }
  };

  const handleRetry = () => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setShowFeedback(false);
    setIsCorrect(null);
    setAnswer('');
  };

  const handleContinue = () => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setShowFeedback(false);
    setAnswer('');
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setTestOver(true);
      saveTestResults();
    }
  };

  const saveTestResults = () => {
    fetch('http://localhost:3001/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user,
        date: new Date().toISOString().slice(0, 10),
        results
      })
    });
  };

  // Timer effect
  useEffect(() => {
    if (!started || testOver) {
      clearInterval(timerRef.current);
      setTimer(0);
      return;
    }
    timerRef.current = setInterval(() => {
      setTimer(t => t + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [started, testOver]);

  // Speak minutes every 1 minute
  useEffect(() => {
    if (!started || testOver) return;
    if (timer > 0 && timer % 60 === 0) {
      const mins = timer / 60;
      const synth = window.speechSynthesis;
      const utter = new window.SpeechSynthesisUtterance(`${mins} minute${mins > 1 ? 's' : ''} elapsed`);
      // Select a female voice
      const voices = synth.getVoices();
      const femaleVoice = voices.find(v => v.name.includes('Female') || v.name.includes('woman') || v.name.includes('Google UK English Female')) || voices[1];
      if (femaleVoice) utter.voice = femaleVoice;
      utter.pitch = 1.2;
      utter.rate = 0.9;
      synth.speak(utter);
    }
  }, [timer, started, testOver]);

  if (!words.length) return <Typography>Loading words...</Typography>;

  if (!started) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography variant="h4" sx={{ mb: 3, color: '#fff', textShadow: '2px 2px 8px #185a9d' }}>Spelling List for This Test</Typography>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 3,
          marginBottom: 4,
        }}>
          {words.map((w, i) => (
            <Box key={i} sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.2rem',
              fontWeight: 700,
              color: '#fff',
              background: 'linear-gradient(90deg, #43cea2, #185a9d)',
              borderRadius: '1.5rem',
              boxShadow: '0 2px 12px rgba(24,90,157,0.15)',
              padding: '1.2rem',
              marginBottom: '0.5rem',
              textAlign: 'center',
              textTransform: 'capitalize',
              letterSpacing: '0.08em',
              textShadow: '2px 2px 8px #185a9d',
            }}>
              <span>{w.word}</span>
              <Button
                variant="outlined"
                size="large"
                sx={{ ml: 2, fontSize: '2rem', borderRadius: '50%' }}
                onClick={() => speakWord(w.word)}
                aria-label={`Hear ${w.word}`}
              >🔊</Button>
            </Box>
          ))}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
          <Button variant="contained" size="large" sx={{ fontSize: '1.5rem', py: 2, px: 4, borderRadius: '2rem', boxShadow: '0 2px 8px #185a9d' }} onClick={() => setStarted(true)}>Start Test</Button>
          <Button
            variant={mode === 'typing' ? 'contained' : 'outlined'}
            sx={{ ml: 2 }}
            onClick={() => setMode('typing')}
          >Typing</Button>
          <Button
            variant={mode === 'bubble' ? 'contained' : 'outlined'}
            sx={{ ml: 1 }}
            onClick={() => { setMode('bubble'); setBubbleAnswer(''); }}
          >Bubble Pop</Button>
        </Box>
      </Box>
    );
  }

  if (testOver) {
    const points = results.filter(r => r.correct).length;
    return (
      <Box>
        <Typography variant="h4">Test Complete!</Typography>
        <Typography variant="h5" sx={{ color: '#ffd700', mb: 2 }}>
          Reward Points: {points} {points > 0 && <span>🌟</span>}
        </Typography>
        <ul>
          {results.map((r, i) => (
            <li key={i}>
              {r.word}: {r.entered} {r.correct ? '✅ +1 🌟' : '❌'}
            </li>
          ))}
        </ul>
      </Box>
    );
  }

  // Modal popup for spelling entry
  const currentWord = words[currentIndex]?.word || '';
  const letterBubbles = currentWord.split('');

  return (
    <Box>
      <Typography variant="h5">Spell the word you hear:</Typography>
      <Typography variant="h4" color="primary">{`Word ${currentIndex + 1} of ${words.length}`}</Typography>
      <Box sx={{ mb: 2 }}>
        <Button
          variant={mode === 'typing' ? 'contained' : 'outlined'}
          sx={{ mr: 2 }}
          onClick={() => setMode('typing')}
        >Typing</Button>
        <Button
          variant={mode === 'bubble' ? 'contained' : 'outlined'}
          onClick={() => { setMode('bubble'); setBubbleAnswer(''); }}
        >Bubble Pop</Button>
      </Box>
      {/* Layout: spelling test popup left, bubble overlay right (side by side) */}
      <Box sx={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 1300,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        {/* Spelling Test Popup (centered left, styled as popup) */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
        }}>
          <Box sx={{
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: showFeedback ? 0 : 4,
            borderRadius: 2,
            minWidth: 350,
            maxWidth: 500,
            width: 420,
            height: showFeedback ? 500 : 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            left: 0,
            top: 0,
            zIndex: 1301,
            overflow: 'hidden',
          }}>
            {!showFeedback && (
              <>
                <Typography variant="h6" sx={{ mb: 2 }}>Enter the spelling for the word you hear</Typography>
                <Button variant="contained" sx={{ mb: 2 }} onClick={() => speakWord(currentWord)}>🔊 Hear Again</Button>
                {mode === 'typing' ? (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <TextField
                        label="Enter spelling"
                        value={answer}
                        onChange={e => setAnswer(e.target.value)}
                        autoFocus
                        sx={{ width: '250px' }}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSubmit();
                          }
                        }}
                      />
                      <Box sx={{ ml: 2, cursor: 'pointer' }} onClick={() => setShowBubbles(true)}>
                        {/* Bubble SVG icon */}
                        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                          <circle cx="16" cy="16" r="14" fill="#43cea2" stroke="#185a9d" strokeWidth="2" />
                          <circle cx="12" cy="12" r="3" fill="#fff" opacity="0.7" />
                        </svg>
                      </Box>
                    </Box>
                    <Button variant="contained" onClick={handleSubmit}>Submit</Button>
                  </>
                ) : null}
              </>
            )}
            {showFeedback && isCorrect !== null && (
              <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <img 
                  src={isCorrect ? [coolImage, didItImage, happyImage][Math.floor(Math.random() * 3)] : [isItImage, thinkingImage][Math.floor(Math.random() * 2)]} 
                  alt={isCorrect ? 'Correct!' : 'Try again!'} 
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 1 }}
                />
                {!isCorrect && (
                  <Box sx={{ position: 'relative', zIndex: 2, mt: 1, minHeight: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', background: 'rgba(0,0,0,0.5)', padding: '20px', borderRadius: '8px' }}>
                    <Typography sx={{ mb: 2, fontSize: '1rem', color: '#fff' }}>Correct: <strong>{words[currentIndex].word}</strong></Typography>
                    <Button variant="contained" size="large" onClick={handleRetry} sx={{ mt: 1, fontSize: '1rem', py: 1, px: 3 }}>Try Again</Button>
                  </Box>
                )}
              </Box>
            )}
            {/* Show timer in the UI */}
            <Typography variant="h6" sx={{ mb: 2, color: '#185a9d' }}>Time: {Math.floor(timer/60)}:{(timer%60).toString().padStart(2,'0')}</Typography>
          </Box>
        </Box>
        {/* Bubble Overlay (right side) */}
        {showBubbles && (
            <BubbleOverlay
              letters={letterBubbles}
              onPop={letter => {
                playPopSound();
                setAnswer(prev => prev + letter);
              }}
              onClose={() => setShowBubbles(false)}
              answer={answer}
            />
        )}
      </Box>
    </Box>
  );
}

export default SpellingTest;