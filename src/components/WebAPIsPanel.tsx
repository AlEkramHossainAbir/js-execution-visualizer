'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';

export function WebAPIsPanel() {
  const { webAPIs } = useExecutionStore();

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden h-full">
      <div className="bg-gradient-to-r from-orange-600/20 to-orange-800/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-orange-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
          Web APIs
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Browser-provided async operations
        </p>
      </div>

      <div className="p-3 space-y-2 min-h-24">
        <AnimatePresence mode="popLayout">
          {webAPIs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-4 text-gray-500 text-sm"
            >
              <div className="text-2xl mb-2">🌐</div>
              No active Web APIs
            </motion.div>
          ) : (
            webAPIs.map((api) => (
              <motion.div
                key={api.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                layout
                className={`rounded-lg p-3 border ${
                  api.status === 'completed'
                    ? 'bg-green-900/20 border-green-500/30'
                    : 'bg-gray-800 border-gray-700'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                      api.type === 'setTimeout'
                        ? 'bg-blue-500/20 text-blue-400'
                        : api.type === 'fetch'
                        ? 'bg-purple-500/20 text-purple-400'
                        : 'bg-orange-500/20 text-orange-400'
                    }`}>
                      {api.type}
                    </span>
                    {api.delay !== undefined && (
                      <span className="text-xs text-gray-500">
                        {api.delay}ms
                      </span>
                    )}
                  </div>
                  
                  <span className={`text-xs ${
                    api.status === 'completed' ? 'text-green-400' : 'text-orange-400'
                  }`}>
                    {api.status === 'completed' ? '✓ Complete' : '⏳ Running'}
                  </span>
                </div>

                <div className="text-xs font-mono text-gray-400 truncate">
                  {api.callback}
                </div>

                {/* Timer progress bar */}
                {api.type === 'setTimeout' && api.status === 'running' && (
                  <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-orange-500 to-orange-400"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: (api.delay || 0) / 1000, ease: 'linear' }}
                    />
                  </div>
                )}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
