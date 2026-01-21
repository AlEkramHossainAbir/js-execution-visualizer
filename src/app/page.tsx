'use client';

import {
  CodeEditor,
  CallStackPanel,
  HeapPanel,
  WebAPIsPanel,
  TaskQueuesPanel,
  EventLoopPanel,
  ExplanationPanel,
  ConsolePanel,
  ControlPanel,
  ExampleSelector,
  TimelineScrubber,
  VariablesPanel,
} from '@/components';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-xl font-bold text-gray-900"
              >
                JS
              </motion.div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 bg-clip-text text-transparent">
                  JS Execution Visualizer
                </h1>
                <p className="text-xs text-gray-500">
                  See how JavaScript actually runs internally
                </p>
              </div>
            </div>

            {/* View Toggle */}
           
            
            <nav className="hidden lg:flex items-center gap-6">
              <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">
                📚 Docs
              </a>
              <a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">
                🎓 Tutorial
              </a>
              <a 
                href="https://github.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                </svg>
                GitHub
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1920px] mx-auto p-6">
        {/* Top section - Code Editor and Examples */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 mb-6">
          {/* Code Editor - takes 3 columns on xl */}
          <div className="xl:col-span-3">
            <CodeEditor />
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ControlPanel />
              <TimelineScrubber />
            </div>
          </div>
          
          {/* Example Selector - takes 1 column on xl */}
          <div className="space-y-4">
            <ExampleSelector />
            <ConsolePanel />
          </div>
        </div>

        {/* Middle section - Visualization Panels */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
          <CallStackPanel />
          <VariablesPanel />
          <HeapPanel />
          <WebAPIsPanel />
          <TaskQueuesPanel />
        </div>

        {/* Bottom section - Event Loop and Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <EventLoopPanel />
          <div className="lg:col-span-2">
            <ExplanationPanel />
          </div>
        </div>

        {/* Concepts Quick Reference */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ConceptCard
            emoji="📚"
            title="Execution Context"
            description="The environment where JavaScript code is evaluated and executed."
            color="blue"
          />
          <ConceptCard
            emoji="📦"
            title="Call Stack"
            description="LIFO structure that tracks function calls during execution."
            color="purple"
          />
          <ConceptCard
            emoji="🔄"
            title="Event Loop"
            description="Mechanism that handles async operations and callback execution."
            color="green"
          />
          <ConceptCard
            emoji="🔗"
            title="Prototype Chain"
            description="Inheritance mechanism through object prototype references."
            color="amber"
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12">
        <div className="max-w-[1920px] mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-500">
              Built for learning JavaScript execution internals • Not a real JS engine
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                Creation Phase
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                Execution Phase
              </span>
              <span className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                Event Loop
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Concept Card Component
function ConceptCard({ 
  emoji, 
  title, 
  description, 
  color 
}: { 
  emoji: string; 
  title: string; 
  description: string; 
  color: 'blue' | 'purple' | 'green' | 'amber'; 
}) {
  const colorClasses = {
    blue: 'from-blue-600/10 to-blue-800/10 border-blue-500/20 hover:border-blue-500/40',
    purple: 'from-purple-600/10 to-purple-800/10 border-purple-500/20 hover:border-purple-500/40',
    green: 'from-green-600/10 to-green-800/10 border-green-500/20 hover:border-green-500/40',
    amber: 'from-amber-600/10 to-amber-800/10 border-amber-500/20 hover:border-amber-500/40',
  };

  const titleColors = {
    blue: 'text-blue-400',
    purple: 'text-purple-400',
    green: 'text-green-400',
    amber: 'text-amber-400',
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className={`bg-gradient-to-br ${colorClasses[color]} border rounded-xl p-4 transition-colors cursor-pointer`}
    >
      <div className="text-2xl mb-2">{emoji}</div>
      <h4 className={`font-semibold ${titleColors[color]} mb-1`}>{title}</h4>
      <p className="text-xs text-gray-500">{description}</p>
    </motion.div>
  );
}
