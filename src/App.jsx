import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, Send, PartyPopper } from 'lucide-react';
import confetti from 'canvas-confetti';

const App = () => {
  const [accepted, setAccepted] = useState(false);
  const [noButtonOffset, setNoButtonOffset] = useState({ x: 0, y: 0 });
  const noBtnRef = useRef(null);
  const initialRectRef = useRef(null);

  useEffect(() => {
    if (noBtnRef.current && !initialRectRef.current) {
      initialRectRef.current = noBtnRef.current.getBoundingClientRect();
    }
  }, []);

  const handleYes = () => {
    setAccepted(true);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff4d6d', '#ff758f', '#ffb3c1', '#ffffff']
    });
  };

  const moveNoButton = (e) => {
    if (!noBtnRef.current || !initialRectRef.current) return;

    const rect = noBtnRef.current.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    const distance = Math.sqrt(
      Math.pow(mouseX - btnCenterX, 2) + Math.pow(mouseY - btnCenterY, 2)
    );

    if (distance < 150) {
      teleportNoButton();
    }
  };

  const [isTeleporting, setIsTeleporting] = useState(false);

  const teleportNoButton = () => {
    if (!noBtnRef.current || !initialRectRef.current || isTeleporting) return;

    setIsTeleporting(true);

    // Small delay to allow "vanishing" animation if we had one, 
    // but we'll use motion's animate to handle it.

    const rect = noBtnRef.current.getBoundingClientRect();
    const padding = 60;
    const maxX = window.innerWidth - rect.width - padding;
    const maxY = window.innerHeight - rect.height - padding;

    let nextViewportX, nextViewportY;
    let attempts = 0;
    do {
      nextViewportX = Math.random() * (maxX - padding) + padding;
      nextViewportY = Math.random() * (maxY - padding) + padding;
      attempts++;
    } while (
      attempts < 15 &&
      Math.sqrt(Math.pow(nextViewportX - rect.left, 2) + Math.pow(nextViewportY - rect.top, 2)) < 300
    );

    setNoButtonOffset({
      x: nextViewportX - initialRectRef.current.left,
      y: nextViewportY - initialRectRef.current.top
    });

    // Reset teleporting state after animation
    setTimeout(() => setIsTeleporting(false), 200);
  };

  return (
    <div className="app-container" onMouseMove={!accepted ? moveNoButton : undefined}>
      <BackgroundHearts />

      <AnimatePresence mode="wait">
        {!accepted ? (
          <motion.div
            key="proposal"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.5 } }}
            className="glass-card proposal-container"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="heart-icon-wrapper"
            >
              <Heart size={80} fill="#ff4d6d" color="#ff4d6d" />
            </motion.div>

            <h1>Will you be my valentine?</h1>

            <div className="controls">
              <button className="btn btn-yes" onClick={handleYes}>
                Yes <Sparkles size={20} />
              </button>

              <motion.button
                ref={noBtnRef}
                className="btn btn-no"
                animate={{
                  x: noButtonOffset.x,
                  y: noButtonOffset.y,
                  scale: isTeleporting ? 0 : 1,
                  opacity: isTeleporting ? 0 : 1,
                }}
                transition={{
                  type: 'spring',
                  stiffness: 500,
                  damping: 35,
                  scale: { duration: 0.1 },
                  opacity: { duration: 0.1 }
                }}
                onMouseEnter={teleportNoButton}
                onPointerDown={(e) => {
                  // Catch all touch and click starts
                  e.preventDefault();
                  teleportNoButton();
                }}
                style={{ position: 'relative' }}
              >
                No
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="glass-card success-container"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.3 }}
            >
              <PartyPopper size={100} color="#ff4d6d" className="success-icon" />
            </motion.div>

            <h1 className="success-message">
              Seriously? YES?! <br />
              I'm so Happy! 🎉❤️
            </h1>

            <p className="subtitle">
              Thank you thank you thank you!
            </p>

            <motion.div
              className="love-ui"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              <div className="love-grid">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="love-item"
                    animate={{
                      y: [0, -10, 0],
                      rotate: [0, i % 2 === 0 ? 5 : -5, 0]
                    }}
                    transition={{
                      delay: i * 0.2,
                      repeat: Infinity,
                      duration: 3
                    }}
                  >
                    <Heart size={40} fill={i % 2 === 0 ? "#ff4d6d" : "#ff758f"} color="transparent" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BackgroundHearts = () => {
  const [hearts, setHearts] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newHeart = {
        id: Date.now(),
        left: Math.random() * 100,
        size: Math.random() * 20 + 10,
        duration: Math.random() * 10 + 10,
        delay: Math.random() * 5
      };
      setHearts(prev => [...prev.slice(-15), newHeart]);
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="heart-animation">
      {hearts.map(heart => (
        <Heart
          key={heart.id}
          className="floating-heart"
          size={heart.size}
          style={{
            left: `${heart.left}%`,
            bottom: '-50px',
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`
          }}
          fill="currentColor"
        />
      ))}
    </div>
  );
};

export default App;
