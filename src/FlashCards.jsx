
  import React, { useState } from 'react';

  function getRandomFacts(count = 30) {
    const facts = [];
    for (let i = 0; i < count; i++) {
      const a = Math.floor(Math.random() * 13);
      const b = Math.floor(Math.random() * 13);
      facts.push({ a, b, answer: a * b });
    }
    return facts;
  }

  export default function FlashCards() {
    // initialize facts once so hooks order stays stable
    const [facts] = useState(() => getRandomFacts(30));
    const [index, setIndex] = useState(0);
    const [showAnswer, setShowAnswer] = useState(false);

    if (!facts || facts.length === 0) {
      return <div style={{ textAlign: 'center', marginTop: '2rem' }}>No facts available.</div>;
    }

    const fact = facts[index];
    return (
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <h2>Multiplication Flash Cards</h2>
        <div
          style={{
            minWidth: '220px',
            minHeight: '120px',
            background: 'white',
            color: '#185a9d',
            borderRadius: '1.5rem',
            boxShadow: '0 2px 12px rgba(24,90,157,0.15)',
            fontSize: '2.2rem',
            fontWeight: 600,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto',
            marginBottom: '1.5rem',
            padding: '2rem 2.5rem'
          }}
        >
          {fact.a} × {fact.b}
          {showAnswer && <div style={{ fontSize: '1.5rem', color: '#43cea2', marginTop: '1rem' }}>= {fact.answer}</div>}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem' }}>
          <button
            onClick={() => {
              setIndex(i => (i === 0 ? facts.length - 1 : i - 1));
              setShowAnswer(false);
            }}
            style={{
              fontSize: '1.1rem',
              padding: '0.5rem 1.5rem',
              borderRadius: '1rem',
              border: 'none',
              background: '#43cea2',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Previous
          </button>

          <button
            onClick={() => setShowAnswer(a => !a)}
            style={{
              fontSize: '1.1rem',
              padding: '0.5rem 1.5rem',
              borderRadius: '1rem',
              border: 'none',
              background: '#ff8a00',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            {showAnswer ? 'Hide' : 'Show'} Answer
          </button>

          <button
            onClick={() => {
              setIndex(i => (i === facts.length - 1 ? 0 : i + 1));
              setShowAnswer(false);
            }}
            style={{
              fontSize: '1.1rem',
              padding: '0.5rem 1.5rem',
              borderRadius: '1rem',
              border: 'none',
              background: '#185a9d',
              color: 'white',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            Next
          </button>
        </div>

        <div style={{ marginTop: '1rem', color: '#185a9d' }}>
          Card {index + 1} of {facts.length}
        </div>
      </div>
    );
  }
