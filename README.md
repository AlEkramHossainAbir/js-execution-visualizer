# JavaScript Execution Visualizer 🚀

An interactive educational web platform that teaches JavaScript execution mechanics through animated visualizations, live code execution, and step-by-step runtime tracing.

## Features ✨

### Core Visualization Panels

- **📝 Code Editor** - Monaco-based editor with syntax highlighting and line execution tracking
- **📚 Call Stack Panel** - Animated push/pop visualization of execution contexts
- **🗄️ Heap/Memory Panel** - Objects, closures, and prototype links with reference arrows
- **🌐 Web APIs Panel** - Timer visualization for setTimeout, fetch, promises
- **📋 Task Queues Panel** - Separate microtask and macrotask queue visualization
- **🔄 Event Loop Panel** - Circular diagram showing the event loop phases
- **💡 Explanation Panel** - Step-by-step detailed explanations of what's happening

### Educational Topics Covered

1. **Execution Contexts**
   - Global Execution Context
   - Function Execution Context
   - Creation Phase vs Execution Phase
   - Variable Environment, Lexical Environment, `this` binding

2. **Call Stack**
   - Stack frame creation
   - Nested function calls
   - Stack overflow scenarios

3. **Event Loop Architecture**
   - Web APIs (Timers, DOM, Fetch, Promises)
   - Callback Queue (Macrotask Queue)
   - Microtask Queue
   - Event Loop tick cycle

4. **Microtasks vs Macrotasks**
   - Promise resolution order
   - setTimeout, setInterval
   - queueMicrotask
   - async/await desugaring

5. **Prototypal Inheritance**
   - [[Prototype]] and __proto__
   - prototype property
   - Prototype chain resolution
   - class syntax vs prototype reality

## Getting Started 🏁

### Prerequisites

- Node.js 18.17 or later
- npm or yarn

### Installation

```bash
# Navigate to the project
cd js-execution-visualizer

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage 📖

1. **Select an Example** - Choose from beginner, intermediate, advanced, or prototype examples
2. **Click "Run Step-by-Step"** - Initialize the execution simulation
3. **Use Controls** - Step forward/backward through execution
4. **Observe Panels** - Watch how Call Stack, Heap, Web APIs, and Queues change
5. **Read Explanations** - Each step includes detailed explanations

### Control Panel

- ⏮️ **Reset** - Start over from the beginning
- ◀️ **Previous Step** - Go back one step
- ▶️ **Play/Pause** - Auto-play through steps
- ▶️ **Next Step** - Advance one step
- ⏭️ **Next Tick** - Jump to next event loop tick
- **Speed** - Adjust playback speed (0.5x, 1x, 1.5x, 2x)

## Code Examples Included 📝

### Beginner
- Variables and Hoisting
- let vs var Hoisting
- Function Declaration vs Expression
- Nested Function Calls

### Intermediate
- Event Loop Basics (setTimeout vs Promise)
- Multiple Promises and Timeouts
- Nested Promises
- Closures in Action

### Advanced
- Async/Await Internals
- Complex Async Ordering
- Promise Chaining
- Microtask Starvation

### Prototype
- Prototypal Inheritance
- Prototype Chain Lookup
- Class Syntax vs Prototype
- __proto__ vs prototype

## Tech Stack 🛠️

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animation**: [Framer Motion](https://www.framer.com/motion/)
- **Code Editor**: [Monaco Editor](https://microsoft.github.io/monaco-editor/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) with Immer
- **Language**: TypeScript

## Architecture 🏗️

```
src/
├── app/
│   ├── layout.tsx          # Root layout with fonts
│   ├── page.tsx            # Main page component
│   └── globals.css         # Global styles
├── components/
│   ├── CodeEditor.tsx      # Monaco editor wrapper
│   ├── CallStackPanel.tsx  # Call stack visualization
│   ├── HeapPanel.tsx       # Memory/heap visualization
│   ├── WebAPIsPanel.tsx    # Web APIs visualization
│   ├── TaskQueuesPanel.tsx # Task queues visualization
│   ├── EventLoopPanel.tsx  # Event loop diagram
│   ├── ExplanationPanel.tsx # Step explanations
│   ├── ControlPanel.tsx    # Playback controls
│   ├── ConsolePanel.tsx    # Console output
│   ├── ExampleSelector.tsx # Code examples
│   ├── TimelineScrubber.tsx # Execution timeline
│   └── VariablesPanel.tsx  # Variables/scope view
├── lib/
│   ├── executionEngine.ts  # JS execution simulator
│   ├── codeExamples.ts     # Predefined examples
│   └── store.ts            # Zustand state store
└── types/
    └── execution.ts        # TypeScript types
```

## Key Concepts Explained 📚

### Why Microtasks Run Before Macrotasks

```
Call Stack Empty
     ↓
Check Microtask Queue (run ALL)
     ↓
Render (if needed)
     ↓
Run ONE Macrotask
     ↓
Repeat
```

### Hoisting Visualization

```javascript
// What you write:
console.log(x); // undefined (not ReferenceError!)
var x = 5;

// What JS sees (after hoisting):
var x;           // Declaration hoisted
console.log(x);  // x exists but is undefined
x = 5;           // Assignment stays in place
```

## Educational Goals 🎯

This platform is designed for:
- **CS Students** learning JavaScript internals
- **Frontend Engineers** preparing for interviews
- **Self-taught Developers** wanting deeper understanding
- **Teachers** demonstrating JavaScript concepts

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

---

Built with ❤️ for the JavaScript learning community
