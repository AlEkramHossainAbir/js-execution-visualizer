'use client';

import { motion } from 'framer-motion';
import { useExecutionStore } from '@/lib/store';
import { codeExamples, getExamplesByCategory } from '@/lib/codeExamples';
import { useState } from 'react';
import { CodeExample } from '@/types';

interface ExampleSelectorProps {
  className?: string;
}

export function ExampleSelector({ className = '' }: ExampleSelectorProps) {
  const { loadExample, currentExample, generateSteps, reset } = useExecutionStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('beginner');

  const categories = [
    { id: 'beginner', label: 'Beginner', icon: '🌱', color: 'green' },
    { id: 'intermediate', label: 'Intermediate', icon: '🌿', color: 'yellow' },
    { id: 'advanced', label: 'Advanced', icon: '🌳', color: 'red' },
    { id: 'prototype', label: 'Prototypes', icon: '🔗', color: 'purple' },
  ];

  const examples = getExamplesByCategory(selectedCategory);

  const handleSelectExample = (example: CodeExample) => {
    reset();
    loadExample(example);
    setTimeout(() => generateSteps(), 100);
  };

  return (
    <div className={`bg-gray-900 rounded-xl border border-gray-700 overflow-hidden ${className}`}>
      <div className="bg-gradient-to-r from-indigo-600/20 to-purple-600/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          Code Examples
        </h3>
      </div>

      {/* Category tabs */}
      <div className="flex border-b border-gray-700 overflow-x-auto">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`flex-1 min-w-fit px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === category.id
                ? 'bg-gray-800 text-white border-b-2 border-indigo-500'
                : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
            }`}
          >
            <span className="mr-1">{category.icon}</span>
            {category.label}
          </button>
        ))}
      </div>

      {/* Examples list */}
      <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
        {examples.map((example) => (
          <motion.button
            key={example.id}
            whileHover={{ scale: 1.01, x: 2 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => handleSelectExample(example)}
            className={`w-full text-left p-3 rounded-lg transition-colors ${
              currentExample?.id === example.id
                ? 'bg-indigo-600/20 border border-indigo-500/50'
                : 'bg-gray-800/50 border border-gray-700/50 hover:bg-gray-800 hover:border-gray-600'
            }`}
          >
            <div className="flex items-start justify-between mb-1">
              <h4 className={`text-sm font-medium ${
                currentExample?.id === example.id ? 'text-indigo-300' : 'text-gray-300'
              }`}>
                {example.title}
              </h4>
              {currentExample?.id === example.id && (
                <span className="text-xs px-1.5 py-0.5 bg-indigo-500/30 text-indigo-400 rounded">
                  Active
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 mb-2 line-clamp-2">
              {example.description}
            </p>
            <div className="flex flex-wrap gap-1">
              {example.concepts.slice(0, 3).map((concept, idx) => (
                <span
                  key={idx}
                  className="text-xs px-1.5 py-0.5 bg-gray-700/50 text-gray-400 rounded"
                >
                  {concept}
                </span>
              ))}
              {example.concepts.length > 3 && (
                <span className="text-xs px-1.5 py-0.5 text-gray-500">
                  +{example.concepts.length - 3}
                </span>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Expected output preview */}
      {currentExample && (
        <div className="px-4 py-3 border-t border-gray-700 bg-gray-800/30">
          <div className="text-xs text-gray-500 mb-1">Expected Output:</div>
          <div className="font-mono text-xs text-gray-400">
            {currentExample.expectedOutput.map((output, idx) => (
              <span key={idx}>
                {output}
                {idx < currentExample.expectedOutput.length - 1 && ' → '}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
