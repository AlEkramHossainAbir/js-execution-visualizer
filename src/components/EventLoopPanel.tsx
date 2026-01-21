'use client';

import { motion } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';

export function EventLoopPanel() {
  const { eventLoop, callStack, microtaskQueue, macrotaskQueue } = useExecutionStore();

  const phases = [
    { id: 'callStack', label: 'Call Stack', color: 'purple', description: 'Execute synchronous code' },
    { id: 'checkMicrotasks', label: 'Microtasks', color: 'emerald', description: 'Process all microtasks' },
    { id: 'render', label: 'Render', color: 'blue', description: 'Update the DOM if needed' },
    { id: 'checkMacrotasks', label: 'Macrotask', color: 'amber', description: 'Execute one macrotask' },
  ];

  const getCurrentPhaseIndex = () => {
    return phases.findIndex(p => p.id === eventLoop.phase);
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-600/20 to-indigo-800/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Event Loop
          {eventLoop.isRunning && (
            <motion.span
              animate={{ opacity: [1, 0.5, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full"
            >
              Active
            </motion.span>
          )}
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Tick #{eventLoop.currentTick}
        </p>
      </div>

      <div className="p-4">
        {/* Loop visualization */}
        <div className="relative">
          {/* Circular loop */}
          <div className="relative w-48 h-48 mx-auto">
            {/* Background circle */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                className="text-gray-700"
              />
              
              {/* Animated progress arc */}
              {eventLoop.isRunning && (
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="url(#loopGradient)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="251.2"
                  initial={{ strokeDashoffset: 251.2 }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
              )}
              
              <defs>
                <linearGradient id="loopGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#818cf8" />
                  <stop offset="50%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
            </svg>

            {/* Phase indicators */}
            {phases.map((phase, index) => {
              const angle = (index * 90 - 90) * (Math.PI / 180);
              const x = 50 + 40 * Math.cos(angle);
              const y = 50 + 40 * Math.sin(angle);
              const isActive = eventLoop.phase === phase.id;

              return (
                <motion.div
                  key={phase.id}
                  className="absolute"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  animate={isActive ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ duration: 0.5, repeat: isActive ? Infinity : 0 }}
                >
                  <div
                    className={`w-4 h-4 rounded-full border-2 ${
                      isActive
                        ? `bg-${phase.color}-500 border-${phase.color}-400`
                        : 'bg-gray-800 border-gray-600'
                    }`}
                    style={{
                      backgroundColor: isActive ? 
                        phase.color === 'purple' ? '#a855f7' :
                        phase.color === 'emerald' ? '#10b981' :
                        phase.color === 'blue' ? '#3b82f6' :
                        '#f59e0b' : undefined
                    }}
                  />
                </motion.div>
              );
            })}

            {/* Center info */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-xs text-gray-500 mb-1">Current Phase</div>
                <div className={`text-sm font-semibold ${
                  eventLoop.phase === 'callStack' ? 'text-purple-400' :
                  eventLoop.phase === 'checkMicrotasks' ? 'text-emerald-400' :
                  eventLoop.phase === 'render' ? 'text-blue-400' :
                  eventLoop.phase === 'checkMacrotasks' ? 'text-amber-400' :
                  'text-gray-400'
                }`}>
                  {phases.find(p => p.id === eventLoop.phase)?.label || 'Idle'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Phase descriptions */}
        <div className="mt-4 space-y-2">
          {phases.map((phase, index) => {
            const isActive = eventLoop.phase === phase.id;
            const isPast = getCurrentPhaseIndex() > index;

            return (
              <motion.div
                key={phase.id}
                className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                  isActive ? 'bg-gray-800' : ''
                }`}
                animate={isActive ? { x: [0, 5, 0] } : {}}
                transition={{ duration: 0.3 }}
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isActive
                    ? phase.color === 'purple' ? 'bg-purple-500/30 text-purple-300' :
                      phase.color === 'emerald' ? 'bg-emerald-500/30 text-emerald-300' :
                      phase.color === 'blue' ? 'bg-blue-500/30 text-blue-300' :
                      'bg-amber-500/30 text-amber-300'
                    : isPast
                    ? 'bg-gray-700 text-gray-400'
                    : 'bg-gray-800 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className={`text-xs font-medium ${
                    isActive ? 'text-white' : 'text-gray-500'
                  }`}>
                    {phase.label}
                  </div>
                  <div className="text-xs text-gray-600">
                    {phase.description}
                  </div>
                </div>
                {isActive && (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className={`w-2 h-2 rounded-full ${
                      phase.color === 'purple' ? 'bg-purple-500' :
                      phase.color === 'emerald' ? 'bg-emerald-500' :
                      phase.color === 'blue' ? 'bg-blue-500' :
                      'bg-amber-500'
                    }`}
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Status summary */}
        <div className="mt-4 pt-4 border-t border-gray-700 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-xs text-gray-500">Stack</div>
            <div className={`text-lg font-bold ${callStack.length > 0 ? 'text-purple-400' : 'text-gray-600'}`}>
              {callStack.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Micro</div>
            <div className={`text-lg font-bold ${microtaskQueue.length > 0 ? 'text-emerald-400' : 'text-gray-600'}`}>
              {microtaskQueue.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-gray-500">Macro</div>
            <div className={`text-lg font-bold ${macrotaskQueue.length > 0 ? 'text-amber-400' : 'text-gray-600'}`}>
              {macrotaskQueue.length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
