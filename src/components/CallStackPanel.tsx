'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';
import { StackFrame } from '@/types';

export function CallStackPanel() {
  const { callStack } = useExecutionStore();

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden h-full">
      <div className="bg-gradient-to-r from-purple-600/20 to-purple-800/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-purple-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Call Stack
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          {callStack.length} frame{callStack.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {callStack.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-6 text-gray-500 text-sm"
            >
              <div className="text-2xl mb-2">📭</div>
              Stack is empty
            </motion.div>
          ) : (
            [...callStack].reverse().map((frame, index) => (
              <motion.div
                key={frame.id}
                initial={{ opacity: 0, x: -20, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                layout
                className={`relative rounded-lg p-3 ${
                  index === 0
                    ? 'bg-gradient-to-r from-purple-600/30 to-purple-700/20 border border-purple-500/50'
                    : 'bg-gray-800/50 border border-gray-700/50'
                }`}
              >
                {index === 0 && (
                  <motion.div
                    className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 bg-purple-500 rounded-full"
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono text-sm font-semibold ${
                      index === 0 ? 'text-purple-300' : 'text-gray-400'
                    }`}>
                      {frame.functionName}()
                    </span>
                    {index === 0 && (
                      <span className="text-xs px-1.5 py-0.5 bg-purple-500/30 text-purple-300 rounded">
                        executing
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">
                    Line {frame.line}
                  </span>
                </div>
                
                {frame.localVariables.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-700/50">
                    <div className="text-xs text-gray-500 mb-1">Local Variables:</div>
                    <div className="flex flex-wrap gap-1">
                      {frame.localVariables.map((variable, vIdx) => (
                        <span
                          key={vIdx}
                          className="text-xs px-1.5 py-0.5 bg-gray-700/50 text-gray-300 rounded font-mono"
                        >
                          {variable.name}: {JSON.stringify(variable.value)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
      
      {/* Stack growth indicator */}
      <div className="px-4 py-2 border-t border-gray-700 bg-gray-800/30">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Stack depth</span>
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`w-1.5 h-3 rounded-sm transition-colors ${
                  i < callStack.length ? 'bg-purple-500' : 'bg-gray-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
