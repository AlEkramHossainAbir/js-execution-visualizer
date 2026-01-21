'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';
import { useState } from 'react';

export function VariablesPanel() {
  const { getCurrentStep, callStack } = useExecutionStore();
  const currentStep = getCurrentStep();
  const [expandedScope, setExpandedScope] = useState<string>('global');

  // Extract variables from step changes
  const globalVariables = currentStep?.changes.variables || [];

  // Mock global scope variables for demonstration
  const scopes = [
    {
      name: 'Global Scope',
      id: 'global',
      variables: globalVariables.map(v => ({
        name: v.variable.name,
        value: v.variable.value,
        type: v.variable.type,
        initialized: v.variable.initialized,
        hoisted: v.variable.hoisted,
      })),
    },
    ...callStack.map(frame => ({
      name: `${frame.functionName}() Scope`,
      id: frame.id,
      variables: frame.localVariables.map(v => ({
        name: v.name,
        value: v.value,
        type: v.type,
        initialized: v.initialized,
        hoisted: v.hoisted,
      })),
    })),
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'var': return '📦';
      case 'let': return '📌';
      case 'const': return '🔒';
      case 'function': return '⚡';
      case 'parameter': return '📥';
      default: return '📄';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'var': return 'text-yellow-400';
      case 'let': return 'text-blue-400';
      case 'const': return 'text-purple-400';
      case 'function': return 'text-green-400';
      case 'parameter': return 'text-pink-400';
      default: return 'text-gray-400';
    }
  };

  const formatValue = (value: unknown): string => {
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'string') return `"${value}"`;
    if (typeof value === 'function') return '[Function]';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden h-full">
      <div className="bg-gradient-to-r from-sky-600/20 to-sky-800/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-sky-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
          </svg>
          Variables & Scope
        </h3>
      </div>

      <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
        {scopes.map((scope) => (
          <div key={scope.id} className="rounded-lg overflow-hidden">
            <button
              onClick={() => setExpandedScope(expandedScope === scope.id ? '' : scope.id)}
              className={`w-full flex items-center justify-between p-2 text-left transition-colors ${
                expandedScope === scope.id
                  ? 'bg-gray-800'
                  : 'bg-gray-800/50 hover:bg-gray-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <motion.svg
                  animate={{ rotate: expandedScope === scope.id ? 90 : 0 }}
                  className="w-4 h-4 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </motion.svg>
                <span className="text-sm font-medium text-gray-300">{scope.name}</span>
              </div>
              <span className="text-xs text-gray-500">
                {scope.variables.length} var{scope.variables.length !== 1 ? 's' : ''}
              </span>
            </button>

            <AnimatePresence>
              {expandedScope === scope.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-2 space-y-1 bg-gray-850">
                    {scope.variables.length === 0 ? (
                      <div className="text-xs text-gray-600 italic py-2 text-center">
                        No variables in this scope
                      </div>
                    ) : (
                      scope.variables.map((variable, idx) => (
                        <motion.div
                          key={`${scope.id}-${variable.name}-${idx}`}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`flex items-center justify-between p-2 rounded ${
                            !variable.initialized ? 'bg-red-900/20' : 'bg-gray-700/30'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{getTypeIcon(variable.type)}</span>
                            <span className={`text-xs font-mono ${getTypeColor(variable.type)}`}>
                              {variable.type}
                            </span>
                            <span className="text-sm text-white font-mono">
                              {variable.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-mono ${
                              variable.value === undefined || variable.value === '<uninitialized>'
                                ? 'text-gray-500 italic'
                                : 'text-cyan-400'
                            }`}>
                              {formatValue(variable.value)}
                            </span>
                            {variable.hoisted && !variable.initialized && (
                              <span className="text-xs px-1.5 py-0.5 bg-amber-500/20 text-amber-400 rounded">
                                hoisted
                              </span>
                            )}
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="p-3 border-t border-gray-700 bg-gray-800/30">
        <div className="text-xs text-gray-500 mb-2">Variable Types:</div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="text-yellow-400">📦 var</span>
          <span className="text-blue-400">📌 let</span>
          <span className="text-purple-400">🔒 const</span>
          <span className="text-green-400">⚡ function</span>
        </div>
      </div>
    </div>
  );
}
