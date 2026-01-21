'use client';

import { motion } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';

export function TimelineScrubber() {
  const {
    currentStepIndex,
    getSteps,
    goToStep,
  } = useExecutionStore();

  const steps = getSteps();

  if (steps.length === 0) return null;

  // Group steps by phase
  const phaseGroups = steps.reduce((acc, step, index) => {
    const phase = step.phase;
    if (!acc[phase]) {
      acc[phase] = { start: index, end: index, count: 0 };
    }
    acc[phase].end = index;
    acc[phase].count++;
    return acc;
  }, {} as Record<string, { start: number; end: number; count: number }>);

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'creation': return 'bg-blue-500';
      case 'execution': return 'bg-green-500';
      case 'async': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getPhaseLabel = (phase: string) => {
    switch (phase) {
      case 'creation': return 'Creation Phase';
      case 'execution': return 'Execution Phase';
      case 'async': return 'Event Loop';
      default: return phase;
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 p-4">
      <h3 className="text-sm font-semibold text-gray-400 mb-3 flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Execution Timeline
      </h3>

      {/* Timeline bar */}
      <div className="relative h-8 bg-gray-800 rounded-lg overflow-hidden mb-2">
        {/* Phase segments */}
        {Object.entries(phaseGroups).map(([phase, data]) => {
          const widthPercent = ((data.end - data.start + 1) / steps.length) * 100;
          const leftPercent = (data.start / steps.length) * 100;

          return (
            <div
              key={phase}
              className={`absolute top-0 bottom-0 ${getPhaseColor(phase)} opacity-30`}
              style={{
                left: `${leftPercent}%`,
                width: `${widthPercent}%`,
              }}
            />
          );
        })}

        {/* Step markers */}
        <div className="absolute inset-0 flex items-center">
          {steps.map((step, index) => {
            const leftPercent = (index / (steps.length - 1)) * 100;
            const isActive = index === currentStepIndex;
            const isPast = index <= currentStepIndex;

            return (
              <motion.button
                key={step.id}
                className={`absolute w-2 h-4 rounded-sm transition-all ${
                  isActive
                    ? 'bg-white scale-125 z-10'
                    : isPast
                    ? getPhaseColor(step.phase)
                    : 'bg-gray-600'
                }`}
                style={{ left: `calc(${leftPercent}% - 4px)` }}
                onClick={() => goToStep(index)}
                whileHover={{ scale: 1.5 }}
                title={step.description}
              />
            );
          })}
        </div>

        {/* Current position indicator */}
        {currentStepIndex >= 0 && (
          <motion.div
            className="absolute top-0 bottom-0 w-0.5 bg-white"
            animate={{
              left: `${(currentStepIndex / (steps.length - 1)) * 100}%`,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
      </div>

      {/* Phase labels */}
      <div className="flex gap-4 text-xs">
        {Object.entries(phaseGroups).map(([phase, data]) => (
          <div key={phase} className="flex items-center gap-1.5">
            <div className={`w-2 h-2 rounded-full ${getPhaseColor(phase)}`} />
            <span className="text-gray-500">{getPhaseLabel(phase)}</span>
            <span className="text-gray-600">({data.count})</span>
          </div>
        ))}
      </div>

      {/* Step details */}
      {currentStepIndex >= 0 && steps[currentStepIndex] && (
        <div className="mt-3 pt-3 border-t border-gray-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Step {currentStepIndex + 1} of {steps.length}
            </span>
            <span className={`px-2 py-0.5 rounded ${
              steps[currentStepIndex].phase === 'creation'
                ? 'bg-blue-500/20 text-blue-400'
                : steps[currentStepIndex].phase === 'execution'
                ? 'bg-green-500/20 text-green-400'
                : 'bg-purple-500/20 text-purple-400'
            }`}>
              {getPhaseLabel(steps[currentStepIndex].phase)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
