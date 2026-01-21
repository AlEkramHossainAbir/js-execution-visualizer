'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';

export function HeapPanel() {
  const { heap } = useExecutionStore();
  const heapObjects = Array.from(heap.values());

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden h-full">
      <div className="bg-gradient-to-r from-cyan-600/20 to-cyan-800/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-cyan-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
          </svg>
          Heap / Memory
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          {heapObjects.length} object{heapObjects.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {heapObjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-6 text-gray-500 text-sm"
            >
              <div className="text-2xl mb-2">🗄️</div>
              No objects in heap
            </motion.div>
          ) : (
            heapObjects.map((obj) => (
              <motion.div
                key={obj.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                layout
                className="bg-gray-800 rounded-lg p-3 border border-gray-700"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      obj.type === 'function' 
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : obj.type === 'object'
                        ? 'bg-cyan-500/20 text-cyan-400'
                        : obj.type === 'array'
                        ? 'bg-green-500/20 text-green-400'
                        : obj.type === 'promise'
                        ? 'bg-pink-500/20 text-pink-400'
                        : 'bg-purple-500/20 text-purple-400'
                    }`}>
                      {obj.type}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">
                      @{obj.id.slice(0, 8)}
                    </span>
                  </div>
                </div>

                {/* Object properties */}
                {obj.properties.size > 0 && (
                  <div className="space-y-1 mb-2">
                    {Array.from(obj.properties.entries()).map(([key, value]) => (
                      <div key={key} className="flex items-center text-xs">
                        <span className="text-gray-400 w-20 truncate">{key}:</span>
                        <span className="text-cyan-300 font-mono truncate">
                          {typeof value === 'string' ? `"${value}"` : JSON.stringify(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Function code preview */}
                {obj.type === 'function' && obj.functionCode && (
                  <div className="mt-2 p-2 bg-gray-900 rounded text-xs text-gray-400 font-mono overflow-hidden">
                    <div className="truncate">{obj.functionCode.split('\n')[0]}</div>
                  </div>
                )}

                {/* Prototype link */}
                {obj.prototype && (
                  <div className="mt-2 pt-2 border-t border-gray-700 flex items-center gap-2">
                    <span className="text-xs text-gray-500">[[Prototype]]:</span>
                    <motion.div
                      className="flex items-center gap-1"
                      whileHover={{ x: 3 }}
                    >
                      <svg className="w-3 h-3 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                      <span className="text-xs text-cyan-400 font-mono">{obj.prototype}</span>
                    </motion.div>
                  </div>
                )}

                {/* Closure visualization */}
                {obj.closure && obj.closure.size > 0 && (
                  <div className="mt-2 pt-2 border-t border-gray-700">
                    <div className="text-xs text-purple-400 mb-1">[[Closure]]:</div>
                    <div className="flex flex-wrap gap-1">
                      {Array.from(obj.closure.entries()).map(([name, variable]) => (
                        <span
                          key={name}
                          className="text-xs px-1.5 py-0.5 bg-purple-500/20 text-purple-300 rounded font-mono"
                        >
                          {name}: {JSON.stringify(variable.value)}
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
    </div>
  );
}
