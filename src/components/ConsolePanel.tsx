'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';

export function ConsolePanel() {
  const { consoleOutput } = useExecutionStore();

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden">
      <div className="bg-gradient-to-r from-gray-600/20 to-gray-800/20 px-4 py-3 border-b border-gray-700 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Console Output
        </h3>
        <span className="text-xs text-gray-500">
          {consoleOutput.length} message{consoleOutput.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="p-3 min-h-24 max-h-48 overflow-y-auto font-mono text-sm">
        <AnimatePresence mode="popLayout">
          {consoleOutput.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-600 italic text-center py-4"
            >
              Console output will appear here...
            </motion.div>
          ) : (
            consoleOutput.map((output, index) => (
              <motion.div
                key={`${output.timestamp}-${index}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className={`flex items-start gap-2 py-1 ${
                  output.type === 'error'
                    ? 'text-red-400'
                    : output.type === 'warn'
                    ? 'text-yellow-400'
                    : 'text-gray-300'
                }`}
              >
                <span className="text-gray-600 select-none">{'>'}</span>
                <span>{output.value}</span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
