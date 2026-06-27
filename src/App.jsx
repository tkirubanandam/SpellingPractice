import { useState, useEffect } from 'react';
import _ from 'lodash';
import { TextField, Button } from '@mui/material';
import AntonymPractice from './AntonymPractice';
import SpeechToSpelling from './SpeechToSpelling';
import SpellingTest from './SpellingTest';
import VolleyballClinic from './VolleyballClinic';

import FlashCards from './FlashCards';

function App() {
  const [user, setUser] = useState(null);
  const [showPasscode, setShowPasscode] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [page, setPage] = useState('main');
  const [word, setWord] = useState('');
  const [spellingList, setSpellingList] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newAntonym, setNewAntonym] = useState('');
  const [newSynonym, setNewSynonym] = useState('');
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [multiWords, setMultiWords] = useState([]);
  const [currentWeek, setCurrentWeek] = useState(false);

  useEffect(() => {
    if (user === 'Thiru') {
      fetchWords();
    }
  }, [user]);

  // Fetch words when flashcards tab is selected for kid users
  useEffect(() => {
    if ((user === 'Mahathi' || user === 'Mithra') && page === 'flashcards') {
      fetchWords();
    }
    // eslint-disable-next-line
  }, [page, user]);

  async function fetchWords() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:3001/words');
      const data = await res.json();
      setWords(data);
    } catch (err) {
      setError('Failed to fetch words');
    }
    setLoading(false);
  }

  async function addWord() {
    if (!newWord.trim()) return;
    setError('');
    try {
      await fetch('http://localhost:3001/words', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: newWord, antonym: newAntonym, synonym: newSynonym, current_week: currentWeek })
      });
      setNewWord('');
      setNewAntonym('');
      setNewSynonym('');
      setCurrentWeek(false);
      fetchWords();
    } catch (err) {
      setError('Failed to add word');
    }
  }

  const speakWord = () => {
    if (word.trim() === '') return;
    const utterance = new window.SpeechSynthesisUtterance(word);
    window.speechSynthesis.speak(utterance);
  };

  if (!user && !showPasscode) {
    return (
      <div className="spelling-app" style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-start', alignItems: 'center', padding: '1rem 2rem' }}>
          <button style={{ fontSize: '1.1rem', padding: '0.5rem 1.5rem', borderRadius: '1rem', background: '#fff', color: '#185a9d', border: 'none', cursor: 'pointer', fontWeight: 600, boxShadow: '0 2px 8px #185a9d' }} disabled>Go to users</button>
        </div>
        <h1>Select User</h1>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '2rem' }}>
          <button
            style={{ fontSize: '1.5rem', padding: '1rem 2rem', border: 'none', borderRadius: '2rem', background: 'linear-gradient(90deg, #ff8a00, #e52e71)', color: 'white', boxShadow: '0 4px 16px rgba(229,46,113,0.15)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onClick={() => setShowPasscode(true)}
          >Thiru (admin)</button>
          <button
            style={{ fontSize: '1.5rem', padding: '1rem 2rem', border: 'none', borderRadius: '2rem', background: 'linear-gradient(90deg, #43cea2, #185a9d)', color: 'white', boxShadow: '0 4px 16px rgba(24,90,157,0.15)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onClick={() => { setUser('Mahathi'); setPage('test'); }}
          >Mahathi (kid)</button>
          <button
            style={{ fontSize: '1.5rem', padding: '1rem 2rem', border: 'none', borderRadius: '2rem', background: 'linear-gradient(90deg, #ff512f, #dd2476)', color: 'white', boxShadow: '0 4px 16px rgba(221,36,118,0.15)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onClick={() => { setUser('Mithra'); setPage('test'); }}
          >Mithra (kid)</button>
        </div>
      </div>
    );
  }

  if (showPasscode && !user) {
    // Handler for passcode submit
    const handlePasscodeSubmit = () => {
      if (passcode === '310313') {
        setUser('Thiru');
        setShowPasscode(false);
        setPasscode('');
        setPasscodeError('');
      } else {
        setPasscodeError('Incorrect passcode.');
      }
    };
    return (
      <div className="spelling-app" style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-start', alignItems: 'center', padding: '1rem 2rem', position: 'absolute', top: 0, left: 0 }}>
          <button style={{ fontSize: '1.1rem', padding: '0.5rem 1.5rem', borderRadius: '1rem', background: '#fff', color: '#185a9d', border: 'none', cursor: 'pointer', fontWeight: 600, boxShadow: '0 2px 8px #185a9d' }} onClick={() => { setShowPasscode(false); setPasscode(''); setPasscodeError(''); }}>Go to users</button>
        </div>
        <h2>Enter Admin Passcode</h2>
        <input
          type="password"
          value={passcode}
          onChange={e => setPasscode(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') handlePasscodeSubmit();
          }}
          style={{ fontSize: '1.5rem', padding: '0.5rem 1rem', borderRadius: '0.5rem', border: '1px solid #185a9d', marginBottom: '1rem' }}
        />
        <button
          style={{ fontSize: '1.2rem', padding: '0.5rem 2rem', borderRadius: '0.5rem', background: '#185a9d', color: 'white', border: 'none', cursor: 'pointer' }}
          onClick={handlePasscodeSubmit}
        >Submit</button>
        {passcodeError && <div style={{ color: 'red', marginTop: '1rem' }}>{passcodeError}</div>}
      </div>
    );
  }

  // Handler for Delete All Words button
  const handleDeleteAllWords = async () => {
    if (window.confirm('Are you sure you want to delete ALL words?')) {
      try {
        const res = await fetch('http://localhost:3001/words', { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          fetchWords();
        } else {
          setError('Failed to delete all words');
        }
      } catch (err) {
        setError('Failed to delete all words');
      }
    }
  };

  if (user) {
    // Home button for all pages
    const homeButton = (
      <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-start', alignItems: 'center', padding: '1rem 2rem' }}>
        <button style={{ fontSize: '1.1rem', padding: '0.5rem 1.5rem', borderRadius: '1rem', background: '#fff', color: '#185a9d', border: 'none', cursor: 'pointer', fontWeight: 600, boxShadow: '0 2px 8px #185a9d' }} onClick={() => { setUser(null); setPage('main'); }}>Go to users</button>
      </div>
    );
    return (
      <div className="spelling-app" style={{ minHeight: '100vh', width: '100vw', background: 'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)' }}>
        {homeButton}
        {user === 'Thiru' ? (
          <>
            <h1>Admin: Add Spelling Words</h1>
            <div>
              <div className="input-section" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <TextField
                  label="Word"
                  variant="outlined"
                  value={newWord}
                  onChange={e => setNewWord(e.target.value)}
                  sx={{ width: '180px' }}
                  multiline
                  onPaste={e => {
                    const pasted = e.clipboardData.getData('Text');
                    if (pasted.includes('\n')) {
                      e.preventDefault();
                      const lines = pasted.split(/\r?\n/).filter(Boolean);
                      // When pasting multiple words, set current_week: true by default
                      setMultiWords(lines.map(w => {
                        let arr = w.split(/[\t,]/g);
                        if (arr.length > 2) {
                          return { word: arr[0], antonym: arr[1], synonym: arr[2], current_week: true };
                        }
                        return { word: w, antonym: '', synonym: '', current_week: true };
                      }));
                      setNewWord('');
                    }
                  }}
                />
                <TextField
                  label="Antonym"
                  variant="outlined"
                  value={newAntonym}
                  onChange={e => setNewAntonym(e.target.value)}
                  sx={{ width: '180px' }}
                />
                <TextField
                  label="Synonym"
                  variant="outlined"
                  value={newSynonym}
                  onChange={e => setNewSynonym(e.target.value)}
                  sx={{ width: '180px' }}
                />
                <TextField
                  label="Current Week"
                  variant="outlined"
                  value={currentWeek ? 'true' : 'false'}
                  onChange={e => setCurrentWeek(e.target.value === 'true')}
                  sx={{ width: '120px' }}
                  select
                  SelectProps={{ native: true }}
                >
                  <option value="false">false</option>
                  <option value="true">true</option>
                </TextField>
                <button onClick={addWord} style={{ fontSize: '1rem', padding: '0.5rem 1.5rem', height: '56px' }}>Add Word</button>
              </div>
              {/* Render multiple textfields if multiWords is set */}
              {multiWords && multiWords.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                    {multiWords.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <TextField
                          label={`Word ${idx + 1}`}
                          variant="outlined"
                          value={item.word}
                          onChange={e => {
                            const arr = [...multiWords];
                            arr[idx].word = e.target.value;
                            setMultiWords(arr);
                          }}
                          sx={{ width: '140px' }}
                        />
                        <TextField
                          label="Antonym"
                          variant="outlined"
                          value={item.antonym}
                          onChange={e => {
                            const arr = [...multiWords];
                            arr[idx].antonym = e.target.value;
                            setMultiWords(arr);
                          }}
                          sx={{ width: '140px' }}
                        />
                        <TextField
                          label="Synonym"
                          variant="outlined"
                          value={item.synonym}
                          onChange={e => {
                            const arr = [...multiWords];
                            arr[idx].synonym = e.target.value;
                            setMultiWords(arr);
                          }}
                          sx={{ width: '140px' }}
                        />
                        <TextField
                          label="Current Week"
                          variant="outlined"
                          value={item.current_week ? 'true' : 'false'}
                          onChange={e => {
                            const arr = [...multiWords];
                            arr[idx].current_week = e.target.value === 'true';
                            setMultiWords(arr);
                          }}
                          sx={{ width: '120px' }}
                          select
                          SelectProps={{ native: true }}
                        >
                          <option value="false">false</option>
                          <option value="true">true</option>
                        </TextField>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={async () => {
                      await fetch('http://localhost:3001/words/bulk', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        // When sending bulk words, include current_week
                        body: JSON.stringify({ words: multiWords })
                      });
                      setMultiWords([]);
                      fetchWords();
                    }}
                    style={{ fontSize: '1rem', padding: '0.5rem 2rem', marginTop: '1rem', height: '40px' }}
                  >Add All</button>
                </div>
              )}
              {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}
              <div style={{ marginBottom: '2rem' }}>
                <button onClick={fetchWords} style={{ fontSize: '1rem', padding: '0.5rem 1.5rem', marginRight: '1rem' }}>Refresh List</button>
                <button onClick={() => setUser(null)} style={{ fontSize: '1rem', padding: '0.5rem 1.5rem' }}>Logout</button>
              </div>
              <div style={{ overflowX: 'auto' }}>
                {loading && <div>Loading...</div>}
                {!loading && _.isEmpty(words) && <div>No words found.</div>}
                {!loading && !_.isEmpty(words) && (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1.1rem' }}>
                    <thead>
                      <tr style={{ background: '#eee' }}>
                        <th style={{ padding: '0.5rem', border: '1px solid #ccc' }}>Word</th>
                        <th style={{ padding: '0.5rem', border: '1px solid #ccc' }}>Antonym</th>
                        <th style={{ padding: '0.5rem', border: '1px solid #ccc' }}>Synonym</th>
                        <th style={{ padding: '0.5rem', border: '1px solid #ccc' }}>Current Week</th>
                        <th style={{ padding: '0.5rem', border: '1px solid #ccc' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {words && words.map((w, idx) => (
                        <tr key={idx}>
                          <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{w.word}</td>
                          <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{w.antonym}</td>
                          <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{w.synonym}</td>
                          <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{w.current_week ? 'true' : 'false'}</td>
                          <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>
                            <button
                              style={{ background: '#e52e71', color: 'white', border: 'none', borderRadius: '0.5rem', padding: '0.3rem 1rem', cursor: 'pointer' }}
                              onClick={async () => {
                                await fetch(`http://localhost:3001/words/${encodeURIComponent(w.word)}`, {
                                  method: 'DELETE'
                                });
                                fetchWords();
                              }}
                            >Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              <Button
                variant="contained"
                color="error"
                sx={{ ml: 2, mb: 2 }}
                onClick={handleDeleteAllWords}
              >
                Delete All Words
              </Button>
            </div>
          </>
        ) : (
          <>
            <nav style={{
              display: 'flex',
              alignItems: 'center',
              background: 'rgba(255,255,255,0.15)',
              borderRadius: '1.5rem',
              padding: '0.5rem 2rem',
              marginBottom: '2rem',
              boxShadow: '0 2px 8px rgba(24,90,157,0.10)',
              width: 'fit-content',
              marginLeft: 'auto',
              marginRight: 'auto'
            }}>
              <button
                onClick={() => setPage('test')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  fontSize: '1.1rem',
                  padding: '0.75rem 1.5rem',
                  marginRight: '0.5rem',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(24,90,157,0.25)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'none'; }}
              >
                Spelling Test
              </button>
              <button
                onClick={() => setPage('flashcards')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  fontSize: '1.1rem',
                  padding: '0.75rem 1.5rem',
                  marginRight: '0.5rem',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(24,90,157,0.25)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'none'; }}
              >
                Flash Cards
              </button>
              <button
                onClick={() => setPage('main')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  fontSize: '1.1rem',
                  padding: '0.75rem 1.5rem',
                  marginRight: '0.5rem',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(24,90,157,0.25)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'none'; }}
              >
                Spelling Practice
              </button>
              <button
                onClick={() => setPage('speech')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  fontSize: '1.1rem',
                  padding: '0.75rem 1.5rem',
                  marginRight: '0.5rem',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(24,90,157,0.25)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'none'; }}
              >
                Speech to Spelling
              </button>
              <button
                onClick={() => setPage('antonym')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  fontSize: '1.1rem',
                  padding: '0.75rem 1.5rem',
                  marginRight: '0.5rem',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(24,90,157,0.25)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'none'; }}
              >
                Antonym Practice
              </button>
              {user === 'Mithra' && (
                <button
                  onClick={() => setPage('volleyball')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#fff',
                    fontSize: '1.1rem',
                    padding: '0.75rem 1.5rem',
                    marginRight: '0.5rem',
                    borderRadius: '1rem',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={e => { e.currentTarget.style.background = 'rgba(24,90,157,0.25)'; }}
                  onMouseOut={e => { e.currentTarget.style.background = 'none'; }}
                >
                  🏐 Volleyball Clinic
                </button>
              )}
              <button
                onClick={() => setUser(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  fontSize: '1.1rem',
                  padding: '0.75rem 1.5rem',
                  marginLeft: '2rem',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  transition: 'background 0.2s'
                }}
                onMouseOver={e => { e.currentTarget.style.background = 'rgba(229,46,113,0.25)'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'none'; }}
              >
                Logout
              </button>
            </nav>
            {page === 'main' ? (
              <div>
                <h1>Spelling Practice</h1>
                <div className="input-section">
                  <input
                    type="text"
                    value={word}
                    onChange={e => setWord(e.target.value)}
                    placeholder="Enter a word"
                  />
                  <button onClick={speakWord} disabled={!word.trim()}>
                    Hear Spelling
                  </button>
                </div>
              </div>
            ) : page === 'flashcards' ? (
              <FlashCards words={words} loading={loading} />
            ) : page === 'speech' ? (
              <SpeechToSpelling />
            ) : page === 'antonym' ? (
              <AntonymPractice user={user} />
            ) : page === 'volleyball' ? (
              <VolleyballClinic />
            ) : page === 'test' ? (
              <SpellingTest user={user} />
            ) : null}
          </>
        )}
      </div>
    );
  }
}

export default App;
