'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';

export function TaskQueuesPanel() {
  const { microtaskQueue, macrotaskQueue } = useExecutionStore();

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden h-full">
      <div className="bg-gradient-to-r from-pink-600/20 to-pink-800/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-pink-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          Task Queues
        </h3>
      </div>

      <div className="p-3 space-y-4">
        {/* Microtask Queue */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
              Microtask Queue
            </h4>
            <span className="text-xs text-gray-500">
              (Promises, queueMicrotask)
            </span>
          </div>
          
          <div className="space-y-1.5 min-h-12">
            <AnimatePresence mode="popLayout">
              {microtaskQueue.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-2 text-gray-600 text-xs italic"
                >
                  Empty
                </motion.div>
              ) : (
                microtaskQueue.map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50, transition: { duration: 0.2 } }}
                    layout
                    className="flex items-center gap-2 bg-emerald-900/20 border border-emerald-500/30 rounded-lg px-3 py-2"
                  >
                    <span className="text-xs text-emerald-400 font-mono">
                      {index + 1}.
                    </span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${
                      task.source === 'promise'
                        ? 'bg-pink-500/20 text-pink-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {task.source}
                    </span>
                    <span className="text-xs text-gray-400 font-mono truncate flex-1">
                      {task.callback}
                    </span>
                    {index === 0 && (
                      <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-xs text-emerald-400"
                      >
                        ← next
                      </motion.div>
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Macrotask Queue */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <h4 className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
              Macrotask Queue
            </h4>
            <span className="text-xs text-gray-500">
              (setTimeout, setInterval)
            </span>
          </div>
          
          <div className="space-y-1.5 min-h-12">
            <AnimatePresence mode="popLayout">
              {macrotaskQueue.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-2 text-gray-600 text-xs italic"
                >
                  Empty
                </motion.div>
              ) : (
                macrotaskQueue.map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50, transition: { duration: 0.2 } }}
                    layout
                    className="flex items-center gap-2 bg-amber-900/20 border border-amber-500/30 rounded-lg px-3 py-2"
                  >
                    <span className="text-xs text-amber-400 font-mono">
                      {index + 1}.
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400">
                      {task.source}
                    </span>
                    <span className="text-xs text-gray-400 font-mono truncate flex-1">
                      {task.callback}
                    </span>
                    {index === 0 && microtaskQueue.length === 0 && (
                      <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-xs text-amber-400"
                      >
                        ← next
                      </motion.div>
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Priority indicator */}
        <div className="pt-2 border-t border-gray-700">
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <span className="text-emerald-400">Microtasks</span>
            <span>run before</span>
            <span className="text-amber-400">Macrotasks</span>
          </div>
        </div>
      </div>
    </div>
  );
}
