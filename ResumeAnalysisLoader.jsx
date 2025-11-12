import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';

const ResumeAnalysisLoader = () => {
  const [progress, setProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [particles, setParticles] = useState([]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const phases = [
    'Searching...',
    'Looking this up...',
    'Putting it all together...',
    'Almost done...'
  ];

  // Progress animation
  useEffect(() => {
    const duration = 8000;
    const interval = 50;
    const increment = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + increment;
      });
    }, interval);

    return () => clearInterval(timer);
  }, []);

  // Phase transitions
  useEffect(() => {
    const phaseTimer = setInterval(() => {
      setCurrentPhase(prev => (prev + 1) % phases.length);
    }, 2000);

    return () => clearInterval(phaseTimer);
  }, []);

  // Generate floating particles
  useEffect(() => {
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 3 + Math.random() * 2,
      size: 2 + Math.random() * 4
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-black via-zinc-900 to-black flex items-center justify-center z-[9999] overflow-hidden">
      {/* Animated particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-orange-500/40 blur-sm"
          style={{
            left: `${particle.left}%`,
            bottom: '-10%',
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            animation: `float ${particle.duration}s ease-in infinite`,
            animationDelay: `${particle.delay}s`
          }}
        />
      ))}

      {/* Main content */}
      <div className="relative z-10 text-center px-6 max-w-2xl w-full">
        {/* Orange sparkle icon */}
        <div className="relative inline-block mb-8">
          <div className="absolute inset-0 animate-ping opacity-20">
            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-orange-500 via-orange-400 to-amber-500" />
          </div>
          <div className="relative w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-orange-600 via-orange-500 to-amber-600 flex items-center justify-center shadow-2xl shadow-orange-500/50">
            <Sparkles className="w-12 h-12 text-black animate-pulse" />
          </div>
        </div>

        {/* Animated gradient text */}
        <h2 className="text-4xl md:text-5xl font-bold mb-6 animate-fade-in">
          <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-amber-400 bg-clip-text text-transparent animate-gradient">
            Generating...
          </span>
        </h2>

        {/* Phase text with fade transitions */}
        <div className="relative h-8 mb-12">
          {phases.map((phase, index) => (
            <p
              key={index}
              className={`absolute inset-0 text-orange-300 text-lg transition-opacity duration-500 ${
                index === currentPhase ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {phase}
            </p>
          ))}
        </div>

        {/* Orange-themed loading bars */}
        <div className="space-y-3 mb-8">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="h-2 bg-zinc-800/60 rounded-full overflow-hidden backdrop-blur-sm border border-orange-900/30"
              style={{
                width: `${100 - index * 15}%`,
                marginLeft: index % 2 === 0 ? '0' : 'auto',
                animationDelay: `${index * 0.2}s`
              }}
            >
              <div
                className="h-full rounded-full animate-shimmer"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(249, 115, 22, 0.8), rgba(251, 146, 60, 0.9), rgba(251, 191, 36, 0.8), transparent)',
                  backgroundSize: '200% 100%',
                  animationDelay: `${index * 0.15}s`
                }}
              />
            </div>
          ))}
        </div>

        {/* Pulsating orange glow effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-orange-600/20 via-orange-500/30 to-amber-500/20 rounded-full blur-3xl animate-pulse-slow -z-10" />

        {/* Tip section */}
        <div className="mt-8 p-4 bg-zinc-900/60 backdrop-blur-md border border-orange-500/20 rounded-2xl">
          <p className="text-sm text-orange-200">
            <span className="font-semibold text-orange-400">💡 Pro Tip:</span> Quantify your achievements with metrics 
            (e.g., "Boosted performance by 40%") for maximum impact
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-100vh) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        @keyframes pulse-slow {
          0%, 100% {
            opacity: 0.3;
            transform: translate(-50%, -50%) scale(1);
          }
          50% {
            opacity: 0.5;
            transform: translate(-50%, -50%) scale(1.1);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-shimmer {
          animation: shimmer 2s ease-in-out infinite;
        }

        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }

        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ResumeAnalysisLoader;
