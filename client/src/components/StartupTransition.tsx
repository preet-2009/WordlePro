import { useState, useEffect } from 'react';

interface StartupTransitionProps {
  onComplete: () => void;
}

export default function StartupTransition({ onComplete }: StartupTransitionProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 1000); // Wait for fade-out animation
    }, 3000); // Show for 3 seconds

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={`startup-container ${!isVisible ? 'fade-out' : ''}`}>
      <div className="startup-text">
        Made by PreetCRE
      </div>
    </div>
  );
}