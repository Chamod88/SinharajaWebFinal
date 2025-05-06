/* eslint-disable react/prop-types */
// src/components/LoadingScreen.jsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from "../../assets/Logo/new-logo.PNG";

const LoadingScreen = ({ isLoading, setIsLoading }) => {
  const [progress, setProgress] = useState(0);
  const [showLogo, setShowLogo] = useState(true);
  
  useEffect(() => {
    // Simulate loading progress with incremental steps
    const timer = setInterval(() => {
      setProgress(prevProgress => {
        const newProgress = prevProgress + 1;
        // When we reach 100%, wait a bit before hiding the loading screen
        if (newProgress >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setShowLogo(false);
            setTimeout(() => setIsLoading(false), 1000); // Transition out after welcome message
          }, 500);
          return 100;
        }
        return newProgress;
      });
    }, 30); // Adjust speed as needed
    
    return () => clearInterval(timer);
  }, [setIsLoading]);
  
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div 
          className="fixed inset-0 bg-background flex flex-col items-center justify-center z-50"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          <AnimatePresence>
            {showLogo ? (
              <motion.div 
                className="flex flex-col items-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.5 }}
              >
                <img src={Logo} alt="Sinharaja Geo Dome Logo" className="w-32 mb-6" />
                <div className="w-64 h-1 bg-gray-800 rounded-full mb-4 relative overflow-hidden">
                  <motion.div 
                    className="absolute top-0 left-0 h-full bg-secondary"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <p className="text-secondary text-sm font-secondary">Loading... {progress}%</p>
              </motion.div>
            ) : (
              <motion.div 
                className="text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-4xl md:text-5xl font-bold text-secondary mb-2">
                  Welcome to
                </h1>
                <h2 className="text-3xl md:text-4xl text-white mb-4">
                  Sinharaja Geo Dome
                </h2>
                <p className="text-white text-opacity-70 font-secondary text-sm">
                  Your luxury experience begins now
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;