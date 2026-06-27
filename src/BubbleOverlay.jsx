import React, { useRef, useState, useEffect } from 'react';
import { Box, Button } from '@mui/material';

// Utility to generate evenly spaced but random positions
function getEvenlySpacedRandomPositions(count, min = 5, max = 95) {
  const step = (max - min) / (count - 1);
  let positions = Array.from({ length: count }, (_, i) => min + i * step);
  // Shuffle positions for randomness
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  return positions;
}

const BubbleOverlay = ({ letters, onPop, onClose, answer }) => {
  const boxHeight = 400;
  const leftPositions = getEvenlySpacedRandomPositions(letters.length);
  const [bubbles, setBubbles] = useState(Array.from({ length: letters.length }, (_, i) => ({
    id: i,
    left: leftPositions[i],
    delay: Math.random() * 2,
    popped: false,
    animKey: Math.random(),
  })));
  const overlayRef = useRef();

  useEffect(() => {
    if (bubbles.every(b => b.popped)) {
      onClose && onClose();
    }
  }, [bubbles, onClose]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!overlayRef.current) return;
      if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      setBubbles(bubs => {
        const idx = bubs.findIndex((b, i) => !b.popped && letters[i].toLowerCase() === key);
        if (idx === -1) return bubs;
        const newBubs = bubs.slice();
        newBubs[idx] = { ...newBubs[idx], popped: true };
        return newBubs;
      });
      // Only call onPop if a bubble was actually popped
      const idx = bubbles.findIndex((b, i) => !b.popped && letters[i].toLowerCase() === key);
      if (idx !== -1) {
        onPop && onPop(letters[idx]);
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [letters, onPop, bubbles]);

  const handlePop = (id, letter) => {
    setBubbles(bubs => bubs.map(b => b.id === id ? { ...b, popped: true } : b));
    onPop && onPop(letter);
  };

  const handleAnimationEnd = (id) => {
    setBubbles(bubs => bubs.map(b =>
      b.id === id && !b.popped
        ? { ...b, left: Math.random() * 80 + 10, animKey: Math.random() }
        : b
    ));
  };

  // SVG for a rubber ducky
  const DuckSVG = () => (
    <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="44" rx="22" ry="12" fill="#FFD600" />
      <ellipse cx="44" cy="32" rx="10" ry="8" fill="#FFD600" />
      <ellipse cx="32" cy="32" rx="16" ry="12" fill="#FFD600" />
      <ellipse cx="24" cy="28" rx="4" ry="3" fill="#FFD600" />
      <ellipse cx="48" cy="36" rx="3" ry="2" fill="#FFD600" />
      <ellipse cx="52" cy="38" rx="2" ry="1.5" fill="#FFD600" />
      <ellipse cx="30" cy="24" rx="6" ry="4" fill="#FFD600" />
      <ellipse cx="36" cy="22" rx="4" ry="2.5" fill="#FFD600" />
      <ellipse cx="38" cy="20" rx="2" ry="1.2" fill="#FFD600" />
      <ellipse cx="40" cy="18" rx="1.2" ry="0.8" fill="#FFD600" />
      <ellipse cx="41.5" cy="17" rx="0.7" ry="0.5" fill="#000" />
      <ellipse cx="43" cy="19" rx="1.2" ry="0.6" fill="#FF8C00" />
    </svg>
  );

  return (
    <Box ref={overlayRef} sx={{
      position: 'fixed',
      left: 0,
      top: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 2000,
      pointerEvents: 'auto',
      background: 'rgba(43,206,162,0.58)',
      overflow: 'hidden',
    }}>
      {bubbles.map((b, i) => !b.popped && (
        <Box
          key={b.id + '-' + b.animKey}
          sx={{
            position: 'absolute',
            left: `${b.left}%`,
            bottom: 0,
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'transparent',
            boxShadow: '0 2px 12px #185a9d44',
            cursor: 'pointer',
            animation: `bubbleUpBox 10s linear ${b.delay}s forwards`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: '#185a9d',
            userSelect: 'none',
          }}
          onClick={e => {
            e.stopPropagation();
            setBubbles(bubs => {
              if (bubs[i].popped) return bubs;
              const newBubs = bubs.slice();
              newBubs[i] = { ...newBubs[i], popped: true };
              return newBubs;
            });
            // Use a ref to prevent multiple onPop calls per click
            if (!window.__bubblePopLock) {
              window.__bubblePopLock = true;
              setTimeout(() => {
                onPop && onPop(letters[i]);
                window.__bubblePopLock = false;
              }, 0);
            }
          }}
          onAnimationEnd={() => handleAnimationEnd(b.id)}
        >
          <DuckSVG />
          <span style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '1.5rem',
            fontWeight: 700,
            color: '#185a9d',
            pointerEvents: 'none',
          }}>{letters[i]}</span>
        </Box>
      ))}
      <Button sx={{ position: 'fixed', top: 24, right: 32, zIndex: 2100 }} variant="contained" color="secondary" onClick={onClose}>Close</Button>
      <style>{`
        @keyframes bubbleUpBox {
          0% { bottom: 0; opacity: 1; }
          80% { opacity: 1; }
          100% { bottom: 92vh; opacity: 0; }
        }
      `}</style>
    </Box>
  );
};

export default BubbleOverlay;
