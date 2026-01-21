'use client';

import { motion } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';
import { useEffect, useRef, useCallback } from 'react';

export function ControlPanel() {
  const {
    isPlaying,
    playbackSpeed,
    currentStepIndex,
    generateSteps,
    nextStep,
    prevStep,
    goToStep,
    play,
    pause,
    reset,
    setPlaybackSpeed,
    getSteps,
    getTotalSteps,
    getProgress,
  } = useExecutionStore();

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const steps = getSteps();
  const totalSteps = getTotalSteps();
  const progress = getProgress();

  // Initialize steps on mount
  useEffect(() => {
    generateSteps();
  }, [generateSteps]);

  // Auto-play functionality
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        const steps = getSteps();
        const currentIdx = useExecutionStore.getState().currentStepIndex;
        
        if (currentIdx < steps.length - 1) {
          nextStep();
        } else {
          pause();
        }
      }, 1500 / playbackSpeed);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, playbackSpeed, nextStep, pause, getSteps]);

  const handlePlayPause = useCallback(() => {
    if (steps.length === 0) {
      generateSteps();
    }
    
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, steps.length, generateSteps, play, pause]);

  const handleStepForward = useCallback(() => {
    if (steps.length === 0) {
      generateSteps();
    }
    nextStep();
  }, [steps.length, generateSteps, nextStep]);

  const handleReset = useCallback(() => {
    reset();
    generateSteps();
  }, [reset, generateSteps]);

  const handleSliderChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    goToStep(value);
  }, [goToStep]);

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 p-4">
      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Progress</span>
          <span>
            {currentStepIndex + 1} / {totalSteps || 1}
          </span>
        </div>
        <div className="relative">
          <input
            type="range"
            min={-1}
            max={totalSteps - 1}
            value={currentStepIndex}
            onChange={handleSliderChange}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider-thumb"
            style={{
              background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${progress}%, #374151 ${progress}%, #374151 100%)`
            }}
          />
        </div>
      </div>

      {/* Main controls */}
      <div className="flex items-center justify-center gap-3 mb-4">
        {/* Reset */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleReset}
          className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
          title="Reset"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </motion.button>

        {/* Step back */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={prevStep}
          disabled={currentStepIndex < 0}
          className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Previous Step"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </motion.button>

        {/* Play/Pause */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handlePlayPause}
          className="p-4 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/25 transition-all"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </motion.button>

        {/* Step forward */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStepForward}
          disabled={currentStepIndex >= totalSteps - 1}
          className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Next Step"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </motion.button>

        {/* Next Tick (Event Loop) */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStepForward}
          className="p-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/30 transition-colors"
          title="Next Event Loop Tick"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
          </svg>
        </motion.button>
      </div>

      {/* Speed control */}
      <div className="flex items-center justify-center gap-4">
        <span className="text-xs text-gray-500">Speed:</span>
        <div className="flex gap-1">
          {[0.5, 1, 1.5, 2].map((speed) => (
            <motion.button
              key={speed}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setPlaybackSpeed(speed)}
              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                playbackSpeed === speed
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {speed}x
            </motion.button>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-4 pt-4 border-t border-gray-700 flex justify-center gap-2">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            handleReset();
            generateSteps();
          }}
          className="flex-1 py-2 px-4 bg-gradient-to-r from-green-600/20 to-emerald-600/20 hover:from-green-600/30 hover:to-emerald-600/30 border border-green-500/30 rounded-lg text-sm text-green-400 font-medium transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          </svg>
          Run Step-by-Step
        </motion.button>
      </div>
    </div>
  );
}
