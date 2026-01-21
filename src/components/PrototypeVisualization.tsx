'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface PrototypeNode {
  id: string;
  name: string;
  type: 'instance' | 'prototype' | 'constructor';
  properties: { name: string; value: string; own: boolean }[];
}

interface PrototypeLink {
  from: string;
  to: string;
  label: string;
}

export function PrototypeVisualization() {
  const [activeNode, setActiveNode] = useState<string | null>(null);

  // Example: Person constructor chain
  const nodes: PrototypeNode[] = [
    {
      id: 'p1',
      name: 'p1',
      type: 'instance',
      properties: [
        { name: 'name', value: '"Alex"', own: true },
        { name: '__proto__', value: '→ Person.prototype', own: true },
      ],
    },
    {
      id: 'person-proto',
      name: 'Person.prototype',
      type: 'prototype',
      properties: [
        { name: 'constructor', value: '→ Person', own: true },
        { name: 'sayHello', value: 'ƒ ()', own: true },
        { name: '__proto__', value: '→ Object.prototype', own: true },
      ],
    },
    {
      id: 'object-proto',
      name: 'Object.prototype',
      type: 'prototype',
      properties: [
        { name: 'constructor', value: '→ Object', own: true },
        { name: 'toString', value: 'ƒ ()', own: true },
        { name: 'hasOwnProperty', value: 'ƒ ()', own: true },
        { name: '__proto__', value: 'null', own: true },
      ],
    },
    {
      id: 'person-func',
      name: 'Person',
      type: 'constructor',
      properties: [
        { name: 'prototype', value: '→ Person.prototype', own: true },
        { name: 'name', value: '"Person"', own: true },
        { name: '__proto__', value: '→ Function.prototype', own: true },
      ],
    },
  ];

  const links: PrototypeLink[] = [
    { from: 'p1', to: 'person-proto', label: '__proto__' },
    { from: 'person-proto', to: 'object-proto', label: '__proto__' },
    { from: 'person-func', to: 'person-proto', label: 'prototype' },
  ];

  const getNodePosition = (id: string) => {
    switch (id) {
      case 'p1': return { x: 50, y: 50 };
      case 'person-proto': return { x: 250, y: 50 };
      case 'object-proto': return { x: 450, y: 50 };
      case 'person-func': return { x: 250, y: 200 };
      default: return { x: 0, y: 0 };
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-700 overflow-hidden">
      <div className="bg-gradient-to-r from-violet-600/20 to-purple-600/20 px-4 py-3 border-b border-gray-700">
        <h3 className="text-sm font-semibold text-violet-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          Prototype Chain Visualization
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Click on nodes to explore properties
        </p>
      </div>

      <div className="p-4">
        {/* Visual diagram */}
        <div className="relative h-80 bg-gray-950 rounded-lg overflow-hidden">
          {/* SVG for arrows */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 10 3.5, 0 7" fill="#8b5cf6" />
              </marker>
            </defs>
            
            {/* __proto__ links */}
            <line
              x1="120"
              y1="70"
              x2="220"
              y2="70"
              stroke="#8b5cf6"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
            <text x="150" y="60" fill="#a78bfa" fontSize="10" fontFamily="monospace">
              __proto__
            </text>
            
            <line
              x1="370"
              y1="70"
              x2="430"
              y2="70"
              stroke="#8b5cf6"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
            <text x="380" y="60" fill="#a78bfa" fontSize="10" fontFamily="monospace">
              __proto__
            </text>
            
            {/* prototype link */}
            <line
              x1="290"
              y1="190"
              x2="290"
              y2="130"
              stroke="#22c55e"
              strokeWidth="2"
              strokeDasharray="4 2"
              markerEnd="url(#arrowhead)"
            />
            <text x="300" y="165" fill="#86efac" fontSize="10" fontFamily="monospace">
              prototype
            </text>
          </svg>

          {/* Instance node */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute left-8 top-10 w-28"
          >
            <div
              className={`bg-blue-900/50 border-2 rounded-lg p-2 cursor-pointer transition-all ${
                activeNode === 'p1' ? 'border-blue-400 shadow-lg shadow-blue-500/25' : 'border-blue-700'
              }`}
              onClick={() => setActiveNode(activeNode === 'p1' ? null : 'p1')}
            >
              <div className="text-xs text-blue-400 font-semibold mb-1">Instance</div>
              <div className="text-sm text-white font-mono">p1</div>
              <div className="text-xs text-blue-300 mt-1">name: "Alex"</div>
            </div>
          </motion.div>

          {/* Person.prototype node */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="absolute left-52 top-10 w-36"
          >
            <div
              className={`bg-purple-900/50 border-2 rounded-lg p-2 cursor-pointer transition-all ${
                activeNode === 'person-proto' ? 'border-purple-400 shadow-lg shadow-purple-500/25' : 'border-purple-700'
              }`}
              onClick={() => setActiveNode(activeNode === 'person-proto' ? null : 'person-proto')}
            >
              <div className="text-xs text-purple-400 font-semibold mb-1">Prototype</div>
              <div className="text-sm text-white font-mono">Person.prototype</div>
              <div className="text-xs text-purple-300 mt-1">sayHello: ƒ ()</div>
            </div>
          </motion.div>

          {/* Object.prototype node */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="absolute right-8 top-10 w-36"
          >
            <div
              className={`bg-amber-900/50 border-2 rounded-lg p-2 cursor-pointer transition-all ${
                activeNode === 'object-proto' ? 'border-amber-400 shadow-lg shadow-amber-500/25' : 'border-amber-700'
              }`}
              onClick={() => setActiveNode(activeNode === 'object-proto' ? null : 'object-proto')}
            >
              <div className="text-xs text-amber-400 font-semibold mb-1">Prototype</div>
              <div className="text-sm text-white font-mono">Object.prototype</div>
              <div className="text-xs text-amber-300 mt-1">toString, ...</div>
            </div>
          </motion.div>

          {/* null */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="absolute right-4 top-20"
          >
            <div className="text-gray-500 text-sm font-mono">→ null</div>
          </motion.div>

          {/* Person constructor */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="absolute left-52 top-44 w-32"
          >
            <div
              className={`bg-green-900/50 border-2 rounded-lg p-2 cursor-pointer transition-all ${
                activeNode === 'person-func' ? 'border-green-400 shadow-lg shadow-green-500/25' : 'border-green-700'
              }`}
              onClick={() => setActiveNode(activeNode === 'person-func' ? null : 'person-func')}
            >
              <div className="text-xs text-green-400 font-semibold mb-1">Constructor</div>
              <div className="text-sm text-white font-mono">Person</div>
              <div className="text-xs text-green-300 mt-1">function</div>
            </div>
          </motion.div>

          {/* Legend */}
          <div className="absolute bottom-2 left-2 flex gap-4 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-500/50 rounded border border-blue-500" />
              <span className="text-gray-500">Instance</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-purple-500/50 rounded border border-purple-500" />
              <span className="text-gray-500">Prototype</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500/50 rounded border border-green-500" />
              <span className="text-gray-500">Constructor</span>
            </div>
          </div>
        </div>

        {/* Property details */}
        {activeNode && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-gray-800 rounded-lg"
          >
            <h4 className="text-sm font-semibold text-white mb-2">
              {nodes.find(n => n.id === activeNode)?.name}
            </h4>
            <div className="space-y-1">
              {nodes.find(n => n.id === activeNode)?.properties.map((prop, idx) => (
                <div key={idx} className="flex items-center text-xs">
                  <span className="text-gray-400 w-32">{prop.name}:</span>
                  <span className="text-purple-300 font-mono">{prop.value}</span>
                  {prop.own && (
                    <span className="ml-2 text-xs text-green-500">(own)</span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Explanation */}
        <div className="mt-4 p-3 bg-violet-900/20 border border-violet-500/30 rounded-lg">
          <h4 className="text-sm font-semibold text-violet-400 mb-2">
            📚 How Prototype Lookup Works
          </h4>
          <ol className="text-xs text-gray-400 space-y-1 list-decimal list-inside">
            <li>When you access <code className="text-violet-300">p1.sayHello()</code>, JS first looks at <code className="text-blue-300">p1</code></li>
            <li>Not found → follows <code className="text-violet-300">__proto__</code> to <code className="text-purple-300">Person.prototype</code></li>
            <li>Found! The method executes with <code className="text-violet-300">this = p1</code></li>
            <li>If not found, continues up to <code className="text-amber-300">Object.prototype</code></li>
            <li>Chain ends at <code className="text-gray-500">null</code></li>
          </ol>
        </div>
      </div>
    </div>
  );
}
