'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';

export function ExplanationPanel() {
  const { currentStepIndex, isPlaying, getSteps, callStack, heap } = useExecutionStore();
  
  const steps = getSteps();
  const currentStep = steps[currentStepIndex];
  
  if (!currentStep) {
    return (
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 h-full">
        <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
          <span className="text-xl">📖</span>
          Step-by-Step Explanation
        </h3>
        <div className="flex items-center justify-center h-32 text-gray-500">
          <p>Run code to see step-by-step explanations</p>
        </div>
      </div>
    );
  }

  const getPhaseColor = (phase: string) => {
    switch (phase) {
      case 'creation':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/50';
      case 'execution':
        return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'async':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
    }
  };

  const getPhaseIcon = (phase: string) => {
    switch (phase) {
      case 'creation':
        return '🏗️';
      case 'execution':
        return '⚡';
      case 'async':
        return '🔄';
      default:
        return '📌';
    }
  };

  const getActionIcon = (action: string | undefined) => {
    switch (action) {
      case 'push':
        return '⬆️';
      case 'pop':
        return '⬇️';
      case 'update':
        return '🔄';
      case 'create':
        return '📝';
      case 'add':
        return '➕';
      case 'complete':
        return '✅';
      case 'enqueue':
        return '📥';
      case 'dequeue':
        return '📤';
      default:
        return '•';
    }
  };

  // Derive action from changes
  const action = currentStep.changes.stack || 
                 currentStep.changes.heap?.action || 
                 currentStep.changes.webAPI?.action ||
                 currentStep.changes.queue?.action ||
                 'execute';

  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 h-full overflow-hidden flex flex-col">
      <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
        <span className="text-xl">📖</span>
        Step-by-Step Explanation
        <span className="ml-auto text-sm text-gray-500">
          Step {currentStepIndex + 1} of {steps.length}
        </span>
      </h3>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="flex-1 overflow-y-auto custom-scrollbar space-y-4"
        >
          {/* Phase Badge */}
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium border ${getPhaseColor(
                currentStep.phase
              )}`}
            >
              {getPhaseIcon(currentStep.phase)} {currentStep.phase.charAt(0).toUpperCase() + currentStep.phase.slice(1)} Phase
            </span>
            <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-800 text-gray-300 border border-gray-700">
              {getActionIcon(action)} {action}
            </span>
          </div>

          {/* Main Explanation */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gray-800/50 rounded-lg p-4 border border-gray-700"
          >
            <p className="text-gray-200 text-lg leading-relaxed">
              {currentStep.detailedExplanation || currentStep.description}
            </p>
          </motion.div>

          {/* Code Highlight */}
          {currentStep.lineNumber > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-gray-800/30 rounded-lg p-3 border border-gray-700/50"
            >
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="text-yellow-500">📍</span>
                Line{' '}
                <span className="text-yellow-400 font-mono">
                  {currentStep.lineNumber}
                </span>
                <span className="text-gray-600 mx-2">|</span>
                <code className="text-blue-400 font-mono text-xs truncate max-w-[200px]">
                  {currentStep.code}
                </code>
              </div>
            </motion.div>
          )}

          {/* Visual Indicators */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-3"
          >
            {/* Call Stack Status */}
            <div className="bg-orange-500/10 rounded-lg p-3 border border-orange-500/30">
              <div className="flex items-center gap-2 text-orange-400 text-sm mb-1">
                <span>📚</span> Call Stack
              </div>
              <div className="text-white font-medium">
                {callStack.length === 0 ? (
                  <span className="text-gray-500">Empty</span>
                ) : (
                  <span>{callStack.length} frame{callStack.length !== 1 ? 's' : ''}</span>
                )}
              </div>
            </div>

            {/* Memory Status */}
            <div className="bg-cyan-500/10 rounded-lg p-3 border border-cyan-500/30">
              <div className="flex items-center gap-2 text-cyan-400 text-sm mb-1">
                <span>💾</span> Heap Objects
              </div>
              <div className="text-white font-medium">
                {heap.size === 0 ? (
                  <span className="text-gray-500">Empty</span>
                ) : (
                  <span>{heap.size} object{heap.size !== 1 ? 's' : ''}</span>
                )}
              </div>
            </div>
          </motion.div>

          {/* Current Context Info */}
          {callStack.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-purple-500/10 rounded-lg p-3 border border-purple-500/30"
            >
              <div className="flex items-center gap-2 text-purple-400 text-sm mb-2">
                <span>🎯</span> Current Execution Context
              </div>
              <div className="text-white font-mono text-sm">
                {callStack[callStack.length - 1]?.name || 'Global'}
              </div>
              {callStack[callStack.length - 1]?.variables && (
                <div className="mt-2 text-xs text-gray-400">
                  Variables:{' '}
                  {Object.keys(callStack[callStack.length - 1].variables).length || 0}
                </div>
              )}
            </motion.div>
          )}

          {/* Tip Box */}
          {currentStep.phase === 'creation' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/30"
            >
              <div className="flex items-start gap-2">
                <span className="text-yellow-500">💡</span>
                <div>
                  <div className="text-yellow-400 text-sm font-medium mb-1">Did you know?</div>
                  <p className="text-gray-300 text-sm">
                    During the creation phase, JavaScript &quot;hoists&quot; declarations. Variables declared with
                    <code className="mx-1 px-1 py-0.5 bg-gray-800 rounded text-purple-400">var</code>
                    are initialized to <code className="px-1 py-0.5 bg-gray-800 rounded text-orange-400">undefined</code>,
                    while <code className="mx-1 px-1 py-0.5 bg-gray-800 rounded text-blue-400">let</code> and
                    <code className="ml-1 px-1 py-0.5 bg-gray-800 rounded text-green-400">const</code>
                    remain in the Temporal Dead Zone (TDZ).
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep.changes.stack === 'push' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-green-500/10 rounded-lg p-3 border border-green-500/30"
            >
              <div className="flex items-start gap-2">
                <span className="text-green-500">💡</span>
                <div>
                  <div className="text-green-400 text-sm font-medium mb-1">Function Call</div>
                  <p className="text-gray-300 text-sm">
                    When a function is called, a new execution context is created and pushed onto the call stack.
                    This context has its own variable environment and scope chain.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Playing indicator */}
          {isPlaying && (
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="flex items-center justify-center gap-2 text-blue-400 py-2"
            >
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              <span className="text-sm">Auto-playing...</span>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
