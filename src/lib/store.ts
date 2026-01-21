import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { enableMapSet } from 'immer';
import {
  ExecutionState,
  ExecutionStep,
  StackFrame,
  HeapObject,
  WebAPIItem,
  QueueItem,
  ExecutionContext,
  CodeExample,
  EventLoopState,
  Variable,
} from '@/types';
import { executionEngine } from './executionEngine';
import { codeExamples } from './codeExamples';

// Enable Immer's MapSet plugin for Map and Set support
enableMapSet();

interface ExecutionStore extends ExecutionState {
  // Actions
  setCode: (code: string) => void;
  loadExample: (example: CodeExample) => void;
  generateSteps: () => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (index: number) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  setPlaybackSpeed: (speed: number) => void;
  toggleBreakpoint: (line: number) => void;
  
  // Computed
  getCurrentStep: () => ExecutionStep | null;
  getSteps: () => ExecutionStep[];
  getTotalSteps: () => number;
  getProgress: () => number;
}

const initialEventLoop: EventLoopState = {
  currentTick: 0,
  phase: 'callStack',
  isRunning: false,
  lastAction: '',
};

const initialState: Omit<ExecutionState, never> = {
  currentStepIndex: -1,
  isPlaying: false,
  playbackSpeed: 1,
  callStack: [],
  heap: new Map(),
  webAPIs: [],
  microtaskQueue: [],
  macrotaskQueue: [],
  eventLoop: initialEventLoop,
  consoleOutput: [],
  currentCode: codeExamples[0].code,
  currentExample: codeExamples[0],
  highlightedLine: 0,
  breakpoints: new Set(),
  executionContexts: new Map(),
  globalContext: null,
};

export const useExecutionStore = create<ExecutionStore>()(
  immer((set, get) => ({
    ...initialState,

    setCode: (code: string) => {
      set((state) => {
        state.currentCode = code;
        state.currentExample = null;
        state.currentStepIndex = -1;
        state.isPlaying = false;
        state.callStack = [];
        state.heap = new Map();
        state.webAPIs = [];
        state.microtaskQueue = [];
        state.macrotaskQueue = [];
        state.consoleOutput = [];
        state.highlightedLine = 0;
      });
    },

    loadExample: (example: CodeExample) => {
      set((state) => {
        state.currentCode = example.code;
        state.currentExample = example;
        state.currentStepIndex = -1;
        state.isPlaying = false;
        state.callStack = [];
        state.heap = new Map();
        state.webAPIs = [];
        state.microtaskQueue = [];
        state.macrotaskQueue = [];
        state.consoleOutput = [];
        state.highlightedLine = 0;
      });
    },

    generateSteps: () => {
      const { currentCode } = get();
      executionEngine.generateSteps(currentCode);
    },

    nextStep: () => {
      const steps = executionEngine.getSteps();
      const { currentStepIndex } = get();
      
      if (currentStepIndex < steps.length - 1) {
        const nextIndex = currentStepIndex + 1;
        const step = steps[nextIndex];
        
        set((state) => {
          state.currentStepIndex = nextIndex;
          state.highlightedLine = step.lineNumber;
          
          // Apply step changes
          if (step.changes.stack === 'push' && step.changes.stackFrame) {
            state.callStack.push(step.changes.stackFrame);
          } else if (step.changes.stack === 'pop' && state.callStack.length > 0) {
            state.callStack.pop();
          }
          
          if (step.changes.heap?.action === 'create') {
            state.heap.set(step.changes.heap.object.id, step.changes.heap.object);
          }
          
          if (step.changes.webAPI?.action === 'add') {
            state.webAPIs.push(step.changes.webAPI.item);
          } else if (step.changes.webAPI?.action === 'complete') {
            const idx = state.webAPIs.findIndex(w => w.id === step.changes.webAPI?.item.id);
            if (idx !== -1) {
              state.webAPIs[idx].status = 'completed';
            }
          }
          
          if (step.changes.queue?.action === 'enqueue') {
            if (step.changes.queue.queueType === 'microtask') {
              state.microtaskQueue.push(step.changes.queue.item);
            } else {
              state.macrotaskQueue.push(step.changes.queue.item);
            }
          } else if (step.changes.queue?.action === 'dequeue') {
            if (step.changes.queue.queueType === 'microtask') {
              state.microtaskQueue = state.microtaskQueue.filter(
                (q) => q.id !== step.changes.queue?.item.id
              );
            } else {
              state.macrotaskQueue = state.macrotaskQueue.filter(
                (q) => q.id !== step.changes.queue?.item.id
              );
            }
          }
          
          if (step.changes.eventLoop) {
            state.eventLoop = step.changes.eventLoop;
          }
          
          // Add console output for console.log steps
          if (step.description.startsWith('Console:')) {
            const output = step.description.replace('Console: ', '');
            state.consoleOutput.push({
              type: 'log',
              value: output,
              timestamp: Date.now(),
            });
          }
        });
      }
    },

    prevStep: () => {
      const { currentStepIndex } = get();
      
      if (currentStepIndex > 0) {
        // Reset and replay to previous step
        const targetIndex = currentStepIndex - 1;
        
        set((state) => {
          state.currentStepIndex = -1;
          state.callStack = [];
          state.heap = new Map();
          state.webAPIs = [];
          state.microtaskQueue = [];
          state.macrotaskQueue = [];
          state.consoleOutput = [];
          state.highlightedLine = 0;
        });
        
        // Replay steps
        for (let i = 0; i <= targetIndex; i++) {
          get().nextStep();
        }
      } else if (currentStepIndex === 0) {
        set((state) => {
          state.currentStepIndex = -1;
          state.callStack = [];
          state.heap = new Map();
          state.webAPIs = [];
          state.microtaskQueue = [];
          state.macrotaskQueue = [];
          state.consoleOutput = [];
          state.highlightedLine = 0;
        });
      }
    },

    goToStep: (index: number) => {
      const steps = executionEngine.getSteps();
      if (index < 0 || index >= steps.length) return;
      
      // Reset first
      set((state) => {
        state.currentStepIndex = -1;
        state.callStack = [];
        state.heap = new Map();
        state.webAPIs = [];
        state.microtaskQueue = [];
        state.macrotaskQueue = [];
        state.consoleOutput = [];
        state.highlightedLine = 0;
      });
      
      // Replay to target step
      for (let i = 0; i <= index; i++) {
        get().nextStep();
      }
    },

    play: () => {
      set((state) => {
        state.isPlaying = true;
      });
    },

    pause: () => {
      set((state) => {
        state.isPlaying = false;
      });
    },

    reset: () => {
      set((state) => {
        state.currentStepIndex = -1;
        state.isPlaying = false;
        state.callStack = [];
        state.heap = new Map();
        state.webAPIs = [];
        state.microtaskQueue = [];
        state.macrotaskQueue = [];
        state.consoleOutput = [];
        state.highlightedLine = 0;
        state.eventLoop = initialEventLoop;
      });
    },

    setPlaybackSpeed: (speed: number) => {
      set((state) => {
        state.playbackSpeed = speed;
      });
    },

    toggleBreakpoint: (line: number) => {
      set((state) => {
        if (state.breakpoints.has(line)) {
          state.breakpoints.delete(line);
        } else {
          state.breakpoints.add(line);
        }
      });
    },

    getCurrentStep: () => {
      const { currentStepIndex } = get();
      const steps = executionEngine.getSteps();
      if (currentStepIndex >= 0 && currentStepIndex < steps.length) {
        return steps[currentStepIndex];
      }
      return null;
    },

    getSteps: () => {
      return executionEngine.getSteps();
    },

    getTotalSteps: () => {
      return executionEngine.getSteps().length;
    },

    getProgress: () => {
      const { currentStepIndex } = get();
      const total = executionEngine.getSteps().length;
      if (total === 0) return 0;
      return ((currentStepIndex + 1) / total) * 100;
    },
  }))
);

export type { ExecutionStore };
