// Core Types for JavaScript Execution Visualization

export interface Variable {
  name: string;
  value: any;
  type: 'var' | 'let' | 'const' | 'function' | 'parameter';
  hoisted: boolean;
  initialized: boolean;
}

export interface ExecutionContext {
  id: string;
  type: 'global' | 'function' | 'eval';
  name: string;
  phase: 'creation' | 'execution';
  variableEnvironment: Map<string, Variable>;
  lexicalEnvironment: Map<string, Variable>;
  thisBinding: any;
  outerEnvironment: string | null;
  currentLine: number;
  scopeChain: string[];
}

export interface StackFrame {
  id: string;
  contextId: string;
  functionName: string;
  localVariables: Variable[];
  arguments: any[];
  returnValue?: any;
  line: number;
  column: number;
}

export interface HeapObject {
  id: string;
  type: 'object' | 'array' | 'function' | 'promise' | 'closure';
  properties: Map<string, any>;
  prototype: string | null;
  closure?: Map<string, Variable>;
  functionCode?: string;
  promiseState?: 'pending' | 'fulfilled' | 'rejected';
  promiseValue?: any;
}

export interface WebAPIItem {
  id: string;
  type: 'setTimeout' | 'setInterval' | 'fetch' | 'promise' | 'eventListener';
  callback: string;
  delay?: number;
  startTime: number;
  remainingTime: number;
  status: 'running' | 'completed';
}

export interface QueueItem {
  id: string;
  type: 'microtask' | 'macrotask';
  source: 'promise' | 'queueMicrotask' | 'setTimeout' | 'setInterval' | 'requestAnimationFrame';
  callback: string;
  callbackCode: string;
  createdAt: number;
}

export interface EventLoopState {
  currentTick: number;
  phase: 'callStack' | 'checkMicrotasks' | 'render' | 'checkMacrotasks' | 'idle';
  isRunning: boolean;
  lastAction: string;
}

export interface PrototypeLink {
  fromId: string;
  toId: string;
  type: 'prototype' | '__proto__';
}

export interface ExecutionStep {
  id: string;
  lineNumber: number;
  code: string;
  description: string;
  detailedExplanation: string;
  phase: 'creation' | 'execution' | 'async';
  changes: {
    stack?: 'push' | 'pop' | 'update';
    stackFrame?: StackFrame;
    heap?: { action: 'create' | 'update' | 'delete'; object: HeapObject };
    webAPI?: { action: 'add' | 'complete' | 'remove'; item: WebAPIItem };
    queue?: { action: 'enqueue' | 'dequeue'; item: QueueItem; queueType: 'microtask' | 'macrotask' };
    eventLoop?: EventLoopState;
    variables?: { context: string; variable: Variable }[];
  };
}

export interface CodeExample {
  id: string;
  title: string;
  description: string;
  category: 'beginner' | 'intermediate' | 'advanced' | 'prototype';
  code: string;
  steps: ExecutionStep[];
  concepts: string[];
  expectedOutput: string[];
}

export interface ExecutionState {
  // Current execution state
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  
  // Runtime state
  callStack: StackFrame[];
  heap: Map<string, HeapObject>;
  webAPIs: WebAPIItem[];
  microtaskQueue: QueueItem[];
  macrotaskQueue: QueueItem[];
  eventLoop: EventLoopState;
  consoleOutput: { type: 'log' | 'error' | 'warn'; value: string; timestamp: number }[];
  
  // Code state
  currentCode: string;
  currentExample: CodeExample | null;
  highlightedLine: number;
  breakpoints: Set<number>;
  
  // Execution contexts
  executionContexts: Map<string, ExecutionContext>;
  globalContext: ExecutionContext | null;
}

export interface Explanation {
  title: string;
  content: string;
  whyItMatters: string;
  visualHint: string;
}
