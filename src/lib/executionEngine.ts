import { v4 as uuidv4 } from 'uuid';
import {
  ExecutionStep,
  StackFrame,
  HeapObject,
  Variable,
  WebAPIItem,
  QueueItem,
  ExecutionContext,
  EventLoopState,
} from '@/types';

// Token types for the lexer
type TokenType =
  | 'keyword'
  | 'identifier'
  | 'number'
  | 'string'
  | 'operator'
  | 'punctuation'
  | 'comment'
  | 'whitespace'
  | 'newline';

interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
}

// Simple AST node types
interface ASTNode {
  type: string;
  line: number;
  [key: string]: any;
}

// Execution engine for simulating JavaScript execution
export class ExecutionEngine {
  private steps: ExecutionStep[] = [];
  private currentLine: number = 0;
  private callStack: StackFrame[] = [];
  private heap: Map<string, HeapObject> = new Map();
  private webAPIs: WebAPIItem[] = [];
  private microtaskQueue: QueueItem[] = [];
  private macrotaskQueue: QueueItem[] = [];
  private executionContexts: Map<string, ExecutionContext> = new Map();
  private globalVariables: Map<string, Variable> = new Map();
  private stepIdCounter: number = 0;
  private consoleOutput: string[] = [];

  constructor() {
    this.reset();
  }

  reset() {
    this.steps = [];
    this.currentLine = 0;
    this.callStack = [];
    this.heap = new Map();
    this.webAPIs = [];
    this.microtaskQueue = [];
    this.macrotaskQueue = [];
    this.executionContexts = new Map();
    this.globalVariables = new Map();
    this.stepIdCounter = 0;
    this.consoleOutput = [];
  }

  // Parse and generate execution steps for code
  generateSteps(code: string): ExecutionStep[] {
    this.reset();
    const lines = code.split('\n');
    
    // Phase 1: Creation Phase - Hoisting
    this.generateCreationPhaseSteps(lines, code);
    
    // Phase 2: Execution Phase
    this.generateExecutionPhaseSteps(lines, code);
    
    return this.steps;
  }

  private generateCreationPhaseSteps(lines: string[], fullCode: string) {
    // Create global execution context
    const globalContextId = uuidv4();
    const globalContext: ExecutionContext = {
      id: globalContextId,
      type: 'global',
      name: 'Global',
      phase: 'creation',
      variableEnvironment: new Map(),
      lexicalEnvironment: new Map(),
      thisBinding: 'window (global object)',
      outerEnvironment: null,
      currentLine: 0,
      scopeChain: ['global'],
    };
    
    this.executionContexts.set(globalContextId, globalContext);
    
    // Add creation phase step
    this.addStep({
      lineNumber: 0,
      code: '// Global Execution Context Created',
      description: 'Creating Global Execution Context',
      detailedExplanation: `The JavaScript engine creates the Global Execution Context before executing any code. This is the CREATION PHASE.

During creation phase:
1. The Global Object (window in browsers) is created
2. 'this' is bound to the global object
3. Memory space is set up for variables and functions (hoisting)
4. Variable declarations are hoisted and set to 'undefined'
5. Function declarations are hoisted with their full definition`,
      phase: 'creation',
      changes: {
        stack: 'push',
        stackFrame: {
          id: uuidv4(),
          contextId: globalContextId,
          functionName: 'Global',
          localVariables: [],
          arguments: [],
          line: 0,
          column: 0,
        },
      },
    });

    // Scan for hoisted declarations
    let lineNum = 1;
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Check for var declarations (hoisted)
      const varMatch = trimmedLine.match(/^var\s+(\w+)/);
      if (varMatch) {
        const varName = varMatch[1];
        const variable: Variable = {
          name: varName,
          value: undefined,
          type: 'var',
          hoisted: true,
          initialized: false,
        };
        this.globalVariables.set(varName, variable);
        
        this.addStep({
          lineNumber: lineNum,
          code: line,
          description: `Hoisting: var ${varName} → undefined`,
          detailedExplanation: `During the creation phase, 'var' declarations are hoisted to the top of their scope.

The variable '${varName}' is:
1. Registered in the Variable Environment
2. Initialized to 'undefined' (not its actual value yet!)
3. Available throughout the entire function/global scope

This is why you can reference 'var' variables before their declaration line (though they'll be undefined).`,
          phase: 'creation',
          changes: {
            variables: [{ context: globalContextId, variable }],
          },
        });
      }

      // Check for function declarations (hoisted with body)
      const funcMatch = trimmedLine.match(/^function\s+(\w+)\s*\(/);
      if (funcMatch) {
        const funcName = funcMatch[1];
        const funcId = uuidv4();
        
        // Extract function body
        let funcBody = '';
        let braceCount = 0;
        let startCapture = false;
        for (let i = lineNum - 1; i < lines.length; i++) {
          const l = lines[i];
          for (const char of l) {
            if (char === '{') {
              braceCount++;
              startCapture = true;
            }
            if (char === '}') braceCount--;
          }
          funcBody += l + '\n';
          if (startCapture && braceCount === 0) break;
        }

        const heapObject: HeapObject = {
          id: funcId,
          type: 'function',
          properties: new Map(),
          prototype: 'Function.prototype',
          functionCode: funcBody,
        };
        this.heap.set(funcId, heapObject);

        const variable: Variable = {
          name: funcName,
          value: `<function: ${funcName}>`,
          type: 'function',
          hoisted: true,
          initialized: true,
        };
        this.globalVariables.set(funcName, variable);

        this.addStep({
          lineNumber: lineNum,
          code: line,
          description: `Hoisting: function ${funcName} → [Function object]`,
          detailedExplanation: `Function declarations are fully hoisted during the creation phase.

Unlike 'var' variables, function declarations are:
1. Completely hoisted with their entire body
2. Immediately available and callable
3. Stored in the heap as a Function object
4. Referenced by the variable '${funcName}' in the Variable Environment

This is why you can call a function before its declaration in the code!`,
          phase: 'creation',
          changes: {
            heap: { action: 'create', object: heapObject },
            variables: [{ context: globalContextId, variable }],
          },
        });
      }

      // Check for let/const declarations (Temporal Dead Zone)
      const letConstMatch = trimmedLine.match(/^(let|const)\s+(\w+)/);
      if (letConstMatch) {
        const declType = letConstMatch[1] as 'let' | 'const';
        const varName = letConstMatch[2];
        
        const variable: Variable = {
          name: varName,
          value: '<uninitialized>',
          type: declType,
          hoisted: true,
          initialized: false,
        };

        this.addStep({
          lineNumber: lineNum,
          code: line,
          description: `TDZ: ${declType} ${varName} → <uninitialized>`,
          detailedExplanation: `'${declType}' declarations are hoisted but enter the Temporal Dead Zone (TDZ).

The variable '${varName}' is:
1. Registered in the Lexical Environment
2. NOT initialized (stays in TDZ until declaration line)
3. Accessing it before initialization throws ReferenceError
4. The TDZ exists from scope start until the declaration

This is different from 'var' - you cannot use '${declType}' before its declaration!`,
          phase: 'creation',
          changes: {
            variables: [{ context: globalContextId, variable }],
          },
        });
      }

      lineNum++;
    }

    // Mark end of creation phase
    this.addStep({
      lineNumber: 0,
      code: '// Creation Phase Complete',
      description: 'Creation Phase Complete - Starting Execution Phase',
      detailedExplanation: `The creation phase is complete. All declarations have been hoisted.

Summary of what happened:
1. Global Execution Context was created
2. 'this' was bound to the global object
3. 'var' variables were hoisted and set to undefined
4. Function declarations were fully hoisted
5. 'let/const' variables entered the Temporal Dead Zone

Now the engine will execute code line by line in the EXECUTION PHASE.`,
      phase: 'creation',
      changes: {},
    });
  }

  private generateExecutionPhaseSteps(lines: string[], fullCode: string) {
    let lineNum = 1;
    const globalContextId = Array.from(this.executionContexts.keys())[0];
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.startsWith('//')) {
        lineNum++;
        continue;
      }

      // Handle different statement types
      this.processLine(line, lineNum, globalContextId, lines);
      
      lineNum++;
    }

    // Process async queues if any
    this.processEventLoop();
  }

  private processLine(line: string, lineNum: number, contextId: string, allLines: string[]) {
    const trimmedLine = line.trim();

    // Variable assignment: var x = value
    const varAssignMatch = trimmedLine.match(/^var\s+(\w+)\s*=\s*(.+);?$/);
    if (varAssignMatch) {
      const varName = varAssignMatch[1];
      const valueExpr = varAssignMatch[2].replace(/;$/, '');
      const evaluatedValue = this.evaluateExpression(valueExpr);
      
      const variable = this.globalVariables.get(varName);
      if (variable) {
        variable.value = evaluatedValue;
        variable.initialized = true;
      }

      this.addStep({
        lineNumber: lineNum,
        code: line,
        description: `Assign: ${varName} = ${JSON.stringify(evaluatedValue)}`,
        detailedExplanation: `Now in the EXECUTION PHASE, the assignment actually happens.

The variable '${varName}' was already hoisted (set to undefined).
Now we evaluate the right side: ${valueExpr}
Result: ${JSON.stringify(evaluatedValue)}

The value is stored in the Variable Environment of the current Execution Context.`,
        phase: 'execution',
        changes: {
          variables: variable ? [{ context: contextId, variable }] : [],
        },
      });
      return;
    }

    // let/const assignment
    const letConstAssignMatch = trimmedLine.match(/^(let|const)\s+(\w+)\s*=\s*(.+);?$/);
    if (letConstAssignMatch) {
      const declType = letConstAssignMatch[1];
      const varName = letConstAssignMatch[2];
      const valueExpr = letConstAssignMatch[3].replace(/;$/, '');
      const evaluatedValue = this.evaluateExpression(valueExpr);
      
      const variable: Variable = {
        name: varName,
        value: evaluatedValue,
        type: declType as 'let' | 'const',
        hoisted: true,
        initialized: true,
      };
      this.globalVariables.set(varName, variable);

      this.addStep({
        lineNumber: lineNum,
        code: line,
        description: `Initialize: ${declType} ${varName} = ${JSON.stringify(evaluatedValue)}`,
        detailedExplanation: `The ${declType} declaration is now executed, leaving the Temporal Dead Zone.

1. The variable '${varName}' exits the TDZ
2. The expression ${valueExpr} is evaluated
3. The value ${JSON.stringify(evaluatedValue)} is assigned
4. The variable is now accessible${declType === 'const' ? '\n5. Being const, it cannot be reassigned' : ''}`,
        phase: 'execution',
        changes: {
          variables: [{ context: contextId, variable }],
        },
      });
      return;
    }

    // console.log()
    const consoleMatch = trimmedLine.match(/^console\.log\((.+)\);?$/);
    if (consoleMatch) {
      const args = consoleMatch[1];
      const evaluatedValue = this.evaluateExpression(args);
      this.consoleOutput.push(String(evaluatedValue));

      this.addStep({
        lineNumber: lineNum,
        code: line,
        description: `Console: ${evaluatedValue}`,
        detailedExplanation: `console.log() is called with: ${args}

1. The argument(s) are evaluated: ${JSON.stringify(evaluatedValue)}
2. The value is sent to the console
3. console.log returns undefined (not captured)

Output: ${evaluatedValue}`,
        phase: 'execution',
        changes: {},
      });
      return;
    }

    // Function call: funcName()
    const funcCallMatch = trimmedLine.match(/^(\w+)\(\);?$/);
    if (funcCallMatch) {
      const funcName = funcCallMatch[1];
      this.handleFunctionCall(funcName, lineNum, contextId, allLines);
      return;
    }

    // setTimeout
    const setTimeoutMatch = trimmedLine.match(/^setTimeout\s*\(\s*(?:\(\)\s*=>\s*\{|function\s*\(\)\s*\{)/);
    if (setTimeoutMatch || trimmedLine.includes('setTimeout')) {
      this.handleSetTimeout(line, lineNum, contextId);
      return;
    }

    // Promise.resolve().then()
    if (trimmedLine.includes('Promise.resolve()') && trimmedLine.includes('.then')) {
      this.handlePromiseThen(line, lineNum, contextId);
      return;
    }

    // queueMicrotask
    if (trimmedLine.includes('queueMicrotask')) {
      this.handleQueueMicrotask(line, lineNum, contextId);
      return;
    }

    // async function
    if (trimmedLine.startsWith('async function')) {
      this.handleAsyncFunction(line, lineNum, contextId, allLines);
      return;
    }

    // Function call with arguments: funcName(args)
    const funcCallArgsMatch = trimmedLine.match(/^(\w+)\(([^)]+)\);?$/);
    if (funcCallArgsMatch) {
      const funcName = funcCallArgsMatch[1];
      const args = funcCallArgsMatch[2];
      this.handleFunctionCallWithArgs(funcName, args, lineNum, contextId, allLines);
      return;
    }

    // new Constructor()
    const newMatch = trimmedLine.match(/^(?:const|let|var)\s+(\w+)\s*=\s*new\s+(\w+)\(([^)]*)\);?$/);
    if (newMatch) {
      this.handleNewExpression(newMatch[1], newMatch[2], newMatch[3], line, lineNum, contextId);
      return;
    }

    // Method call: obj.method()
    const methodCallMatch = trimmedLine.match(/^(\w+)\.(\w+)\(\);?$/);
    if (methodCallMatch) {
      this.handleMethodCall(methodCallMatch[1], methodCallMatch[2], line, lineNum, contextId);
      return;
    }

    // Prototype assignment: Constructor.prototype.method = function
    if (trimmedLine.includes('.prototype.')) {
      this.handlePrototypeAssignment(line, lineNum, contextId);
      return;
    }

    // Function declaration (skip in execution, already hoisted)
    if (trimmedLine.startsWith('function ')) {
      // Skip function body
      return;
    }
  }

  private handleFunctionCall(funcName: string, lineNum: number, contextId: string, allLines: string[]) {
    const funcVar = this.globalVariables.get(funcName);
    if (!funcVar || funcVar.type !== 'function') return;

    // Create new execution context
    const newContextId = uuidv4();
    const newContext: ExecutionContext = {
      id: newContextId,
      type: 'function',
      name: funcName,
      phase: 'creation',
      variableEnvironment: new Map(),
      lexicalEnvironment: new Map(),
      thisBinding: 'window (global object)',
      outerEnvironment: contextId,
      currentLine: lineNum,
      scopeChain: ['global', funcName],
    };
    this.executionContexts.set(newContextId, newContext);

    const stackFrame: StackFrame = {
      id: uuidv4(),
      contextId: newContextId,
      functionName: funcName,
      localVariables: [],
      arguments: [],
      line: lineNum,
      column: 0,
    };
    this.callStack.push(stackFrame);

    this.addStep({
      lineNumber: lineNum,
      code: `${funcName}()`,
      description: `Call: ${funcName}() - Creating new Execution Context`,
      detailedExplanation: `A function is being called! A new Execution Context is created.

1. A new stack frame is PUSHED onto the Call Stack
2. A new Execution Context is created for '${funcName}'
3. Creation phase begins:
   - 'this' is determined (here: global object)
   - Arguments are mapped to parameters
   - Local variables are hoisted
4. The outer environment reference points to where the function was DEFINED

The call stack now has ${this.callStack.length} frame(s).`,
      phase: 'execution',
      changes: {
        stack: 'push',
        stackFrame,
      },
    });

    // Simulate function execution (simplified)
    this.addStep({
      lineNumber: lineNum,
      code: `// Executing ${funcName} body`,
      description: `Executing: ${funcName}() body`,
      detailedExplanation: `The function body is now executing.

Each line inside the function runs in this new Execution Context.
Variables declared here are local to this context.
The function has access to:
- Its own local variables
- Variables from outer scopes (closure)
- The global scope`,
      phase: 'execution',
      changes: {},
    });

    // Pop the stack
    const poppedFrame = this.callStack.pop();
    this.addStep({
      lineNumber: lineNum,
      code: `// ${funcName}() returns`,
      description: `Return: ${funcName}() completes - Popping stack`,
      detailedExplanation: `The function has finished executing.

1. The function returns (undefined if no return statement)
2. The stack frame is POPPED from the Call Stack
3. The Execution Context for '${funcName}' is destroyed
4. Local variables are garbage collected
5. Control returns to the calling context

The call stack now has ${this.callStack.length} frame(s).`,
      phase: 'execution',
      changes: {
        stack: 'pop',
        stackFrame: poppedFrame,
      },
    });
  }

  private handleFunctionCallWithArgs(funcName: string, args: string, lineNum: number, contextId: string, allLines: string[]) {
    // Similar to handleFunctionCall but with arguments
    const funcVar = this.globalVariables.get(funcName);
    
    const newContextId = uuidv4();
    const stackFrame: StackFrame = {
      id: uuidv4(),
      contextId: newContextId,
      functionName: funcName,
      localVariables: [],
      arguments: [args],
      line: lineNum,
      column: 0,
    };
    this.callStack.push(stackFrame);

    this.addStep({
      lineNumber: lineNum,
      code: `${funcName}(${args})`,
      description: `Call: ${funcName}(${args})`,
      detailedExplanation: `Function '${funcName}' is called with argument(s): ${args}

1. Arguments are evaluated left to right
2. A new Execution Context is created
3. Parameters receive the argument values
4. The function body executes

Arguments are passed by value for primitives, by reference for objects.`,
      phase: 'execution',
      changes: {
        stack: 'push',
        stackFrame,
      },
    });

    const poppedFrame = this.callStack.pop();
    this.addStep({
      lineNumber: lineNum,
      code: `// ${funcName} returns`,
      description: `Return: ${funcName}() completes`,
      detailedExplanation: `Function '${funcName}' has completed execution.

The stack frame is popped and control returns to the caller.`,
      phase: 'execution',
      changes: {
        stack: 'pop',
        stackFrame: poppedFrame,
      },
    });
  }

  private handleSetTimeout(line: string, lineNum: number, contextId: string) {
    // Extract delay
    const delayMatch = line.match(/,\s*(\d+)\s*\)/);
    const delay = delayMatch ? parseInt(delayMatch[1]) : 0;

    // Extract callback content
    const callbackMatch = line.match(/console\.log\([^)]+\)/);
    const callbackCode = callbackMatch ? callbackMatch[0] : 'callback()';

    const webAPIItem: WebAPIItem = {
      id: uuidv4(),
      type: 'setTimeout',
      callback: callbackCode,
      delay,
      startTime: Date.now(),
      remainingTime: delay,
      status: 'running',
    };
    this.webAPIs.push(webAPIItem);

    this.addStep({
      lineNumber: lineNum,
      code: line,
      description: `setTimeout registered → Web API (${delay}ms)`,
      detailedExplanation: `setTimeout is called! But it's NOT executed immediately.

Here's what happens:
1. setTimeout is a Web API (not JavaScript itself)
2. The callback is registered with the browser's timer
3. JavaScript continues to the next line immediately
4. After ${delay}ms, the callback moves to the Macrotask Queue
5. The Event Loop will execute it when the Call Stack is empty

This is ASYNCHRONOUS - the code doesn't wait!
${delay === 0 ? '\nNote: Even with 0ms delay, it goes through the queue system!' : ''}`,
      phase: 'execution',
      changes: {
        webAPI: { action: 'add', item: webAPIItem },
      },
    });

    // Timer completes - moves to macrotask queue
    const queueItem: QueueItem = {
      id: uuidv4(),
      type: 'macrotask',
      source: 'setTimeout',
      callback: callbackCode,
      callbackCode,
      createdAt: Date.now(),
    };
    this.macrotaskQueue.push(queueItem);

    this.addStep({
      lineNumber: lineNum,
      code: `// Timer complete: ${delay}ms elapsed`,
      description: `Timer done → Callback moves to Macrotask Queue`,
      detailedExplanation: `The timer has completed!

1. The Web API timer finished counting
2. The callback is moved to the Macrotask Queue
3. It will wait there until:
   - The Call Stack is empty
   - All Microtasks have been processed
   - The Event Loop picks it up

Remember: Macrotasks (like setTimeout) always wait for Microtasks!`,
      phase: 'async',
      changes: {
        webAPI: { action: 'complete', item: { ...webAPIItem, status: 'completed' } },
        queue: { action: 'enqueue', item: queueItem, queueType: 'macrotask' },
      },
    });
  }

  private handlePromiseThen(line: string, lineNum: number, contextId: string) {
    const callbackMatch = line.match(/console\.log\([^)]+\)/);
    const callbackCode = callbackMatch ? callbackMatch[0] : 'callback()';

    this.addStep({
      lineNumber: lineNum,
      code: line,
      description: `Promise.resolve().then() → Immediate microtask`,
      detailedExplanation: `Promise.resolve() creates an already-resolved Promise.

Here's the sequence:
1. Promise.resolve() creates a fulfilled Promise immediately
2. .then() is called on this resolved Promise
3. The callback is scheduled as a MICROTASK
4. Microtasks run BEFORE macrotasks (like setTimeout)
5. The callback will run when the current synchronous code finishes

This is why Promise callbacks run before setTimeout callbacks!`,
      phase: 'execution',
      changes: {},
    });

    const queueItem: QueueItem = {
      id: uuidv4(),
      type: 'microtask',
      source: 'promise',
      callback: callbackCode,
      callbackCode,
      createdAt: Date.now(),
    };
    this.microtaskQueue.push(queueItem);

    this.addStep({
      lineNumber: lineNum,
      code: `// Promise resolved → .then callback queued`,
      description: `Callback added to Microtask Queue`,
      detailedExplanation: `The Promise .then() callback is now in the Microtask Queue.

Microtask Queue has higher priority than Macrotask Queue:
1. When Call Stack empties, check Microtask Queue FIRST
2. Execute ALL microtasks before any macrotask
3. Microtasks can add more microtasks (they all run!)
4. Only then does one macrotask run

This is why "promise" prints before "timeout" even with setTimeout(0)!`,
      phase: 'async',
      changes: {
        queue: { action: 'enqueue', item: queueItem, queueType: 'microtask' },
      },
    });
  }

  private handleQueueMicrotask(line: string, lineNum: number, contextId: string) {
    const callbackMatch = line.match(/console\.log\([^)]+\)/);
    const callbackCode = callbackMatch ? callbackMatch[0] : 'callback()';

    const queueItem: QueueItem = {
      id: uuidv4(),
      type: 'microtask',
      source: 'queueMicrotask',
      callback: callbackCode,
      callbackCode,
      createdAt: Date.now(),
    };
    this.microtaskQueue.push(queueItem);

    this.addStep({
      lineNumber: lineNum,
      code: line,
      description: `queueMicrotask() → Added to Microtask Queue`,
      detailedExplanation: `queueMicrotask() directly schedules a microtask.

Unlike Promises (which are resolved first), queueMicrotask:
1. Directly adds to the Microtask Queue
2. No Promise wrapper needed
3. Runs after current synchronous code
4. Runs before any macrotasks

Use case: When you need microtask timing without Promise semantics.`,
      phase: 'execution',
      changes: {
        queue: { action: 'enqueue', item: queueItem, queueType: 'microtask' },
      },
    });
  }

  private handleAsyncFunction(line: string, lineNum: number, contextId: string, allLines: string[]) {
    const funcMatch = line.match(/async\s+function\s+(\w+)/);
    if (!funcMatch) return;
    const funcName = funcMatch[1];

    this.addStep({
      lineNumber: lineNum,
      code: line,
      description: `async function ${funcName} declared`,
      detailedExplanation: `An async function is declared.

async functions:
1. Always return a Promise
2. Allow using 'await' inside them
3. Are hoisted like regular function declarations
4. Execute synchronously until the first 'await'

Under the hood, async/await is syntactic sugar for Promises!`,
      phase: 'creation',
      changes: {},
    });
  }

  private handleNewExpression(varName: string, constructorName: string, args: string, line: string, lineNum: number, contextId: string) {
    const objectId = uuidv4();
    
    this.addStep({
      lineNumber: lineNum,
      code: line,
      description: `new ${constructorName}() - Creating object`,
      detailedExplanation: `The 'new' keyword triggers object creation!

When 'new ${constructorName}(${args})' is called:
1. A new empty object is created: {}
2. The object's [[Prototype]] is set to ${constructorName}.prototype
3. The constructor function runs with 'this' = new object
4. Properties are added to 'this'
5. The new object is returned (unless constructor returns an object)

This is how JavaScript achieves object-oriented patterns!`,
      phase: 'execution',
      changes: {},
    });

    const heapObject: HeapObject = {
      id: objectId,
      type: 'object',
      properties: new Map(),
      prototype: `${constructorName}.prototype`,
    };
    
    // Add properties from constructor
    if (args) {
      heapObject.properties.set('name', args.replace(/['"]/g, ''));
    }
    
    this.heap.set(objectId, heapObject);

    const variable: Variable = {
      name: varName,
      value: `<object: ${objectId.slice(0, 8)}>`,
      type: 'const',
      hoisted: false,
      initialized: true,
    };
    this.globalVariables.set(varName, variable);

    this.addStep({
      lineNumber: lineNum,
      code: `// Object created and assigned to ${varName}`,
      description: `${varName} → new ${constructorName} object (in heap)`,
      detailedExplanation: `The object is now created in the Heap!

Memory layout:
- Stack: '${varName}' holds a REFERENCE to the object
- Heap: The actual object lives here with:
  - Its own properties (from constructor)
  - [[Prototype]] pointing to ${constructorName}.prototype
  - Access to inherited methods

This is why objects are "passed by reference" - we copy the reference, not the object!`,
      phase: 'execution',
      changes: {
        heap: { action: 'create', object: heapObject },
        variables: [{ context: contextId, variable }],
      },
    });
  }

  private handleMethodCall(objName: string, methodName: string, line: string, lineNum: number, contextId: string) {
    this.addStep({
      lineNumber: lineNum,
      code: line,
      description: `${objName}.${methodName}() - Prototype chain lookup`,
      detailedExplanation: `Method call triggers prototype chain lookup!

When ${objName}.${methodName}() is called:
1. JavaScript looks for '${methodName}' on ${objName} directly
2. Not found? Check ${objName}.__proto__ (the prototype)
3. Still not found? Keep going up the chain
4. Found it! The method runs with 'this' = ${objName}

This is prototypal inheritance in action:
${objName} → Constructor.prototype → Object.prototype → null`,
      phase: 'execution',
      changes: {},
    });

    this.addStep({
      lineNumber: lineNum,
      code: `// Method found on prototype, executing with this = ${objName}`,
      description: `Found ${methodName} on prototype - Executing`,
      detailedExplanation: `The method was found in the prototype chain!

Execution details:
1. '${methodName}' was found on the prototype
2. A new Execution Context is created
3. 'this' is bound to ${objName} (the object before the dot)
4. The method body executes
5. Result is returned to the caller

The method is NOT copied to each instance - they all share the same prototype method!`,
      phase: 'execution',
      changes: {},
    });
  }

  private handlePrototypeAssignment(line: string, lineNum: number, contextId: string) {
    const protoMatch = line.match(/(\w+)\.prototype\.(\w+)\s*=\s*function/);
    if (!protoMatch) return;

    const constructorName = protoMatch[1];
    const methodName = protoMatch[2];

    this.addStep({
      lineNumber: lineNum,
      code: line,
      description: `Adding ${methodName} to ${constructorName}.prototype`,
      detailedExplanation: `A method is being added to the prototype!

What's happening:
1. ${constructorName}.prototype is an object
2. We're adding a new property '${methodName}' to it
3. This property holds a function
4. ALL instances of ${constructorName} can now use ${methodName}()

Why use prototype?
- Methods are shared (memory efficient)
- Changes affect all instances immediately
- This is how JavaScript's inheritance works

If we put the method in the constructor, each instance would have its own copy!`,
      phase: 'execution',
      changes: {},
    });
  }

  private processEventLoop() {
    if (this.microtaskQueue.length === 0 && this.macrotaskQueue.length === 0) {
      return;
    }

    // Event loop explanation
    const eventLoopState: EventLoopState = {
      currentTick: 1,
      phase: 'checkMicrotasks',
      isRunning: true,
      lastAction: 'Checking microtask queue',
    };

    this.addStep({
      lineNumber: 0,
      code: '// Synchronous code complete - Event Loop activates',
      description: 'Call Stack empty → Event Loop begins',
      detailedExplanation: `All synchronous code has finished. The Event Loop takes over!

The Event Loop algorithm:
1. ✓ Call Stack is now empty
2. → Check Microtask Queue (run ALL of them)
3. → Render (if needed)
4. → Run ONE Macrotask
5. → Go back to step 2

This cycle continues forever (or until the page closes).`,
      phase: 'async',
      changes: {
        eventLoop: eventLoopState,
      },
    });

    // Process all microtasks
    while (this.microtaskQueue.length > 0) {
      const microtask = this.microtaskQueue.shift()!;
      
      this.addStep({
        lineNumber: 0,
        code: `// Event Loop: Processing microtask`,
        description: `Microtask executed: ${microtask.callback}`,
        detailedExplanation: `A microtask is being executed!

Source: ${microtask.source}
Callback: ${microtask.callbackCode}

The Event Loop:
1. Dequeued this microtask
2. Pushed it onto the Call Stack
3. Executing the callback
4. Will check for more microtasks after

Microtasks always have priority over macrotasks!`,
        phase: 'async',
        changes: {
          queue: { action: 'dequeue', item: microtask, queueType: 'microtask' },
          eventLoop: { ...eventLoopState, lastAction: `Executing: ${microtask.callback}` },
        },
      });
    }

    this.addStep({
      lineNumber: 0,
      code: '// Microtask Queue empty',
      description: 'All microtasks processed → Checking macrotasks',
      detailedExplanation: `All microtasks have been processed!

The Microtask Queue is now empty.
The Event Loop moves to the next phase:
1. ✓ Microtasks complete
2. → Render phase (browser updates DOM if needed)
3. → Check Macrotask Queue

Now one macrotask will be executed (if any).`,
      phase: 'async',
      changes: {
        eventLoop: { ...eventLoopState, phase: 'checkMacrotasks' },
      },
    });

    // Process one macrotask
    if (this.macrotaskQueue.length > 0) {
      const macrotask = this.macrotaskQueue.shift()!;
      
      this.addStep({
        lineNumber: 0,
        code: `// Event Loop: Processing macrotask`,
        description: `Macrotask executed: ${macrotask.callback}`,
        detailedExplanation: `A macrotask is being executed!

Source: ${macrotask.source}
Callback: ${macrotask.callbackCode}

The Event Loop:
1. Dequeued ONE macrotask (only one per tick!)
2. Pushed it onto the Call Stack
3. Executing the callback
4. After this, the loop continues from microtasks

If this macrotask creates microtasks, they run before the next macrotask!`,
        phase: 'async',
        changes: {
          queue: { action: 'dequeue', item: macrotask, queueType: 'macrotask' },
          eventLoop: { ...eventLoopState, phase: 'callStack', lastAction: `Executing: ${macrotask.callback}` },
        },
      });
    }

    // Final state
    this.addStep({
      lineNumber: 0,
      code: '// Execution complete',
      description: 'All code executed - Program complete',
      detailedExplanation: `The program has finished executing!

Final output order explained:
${this.consoleOutput.map((o, i) => `${i + 1}. "${o}"`).join('\n')}

This order happened because:
1. Synchronous code runs first (in order)
2. Microtasks run when stack empties (Promises, queueMicrotask)
3. Macrotasks run after microtasks (setTimeout, setInterval)

Understanding this order is key to mastering async JavaScript!`,
      phase: 'async',
      changes: {
        eventLoop: { ...eventLoopState, phase: 'idle', isRunning: false },
      },
    });
  }

  private evaluateExpression(expr: string): any {
    const trimmed = expr.trim();
    
    // Number
    if (/^\d+$/.test(trimmed)) {
      return parseInt(trimmed);
    }
    
    // String
    if (/^["'].*["']$/.test(trimmed)) {
      return trimmed.slice(1, -1);
    }
    
    // Variable reference
    const varValue = this.globalVariables.get(trimmed);
    if (varValue) {
      return varValue.value;
    }
    
    // Simple addition
    const addMatch = trimmed.match(/^(\w+)\s*\+\s*(\w+)$/);
    if (addMatch) {
      const left = this.evaluateExpression(addMatch[1]);
      const right = this.evaluateExpression(addMatch[2]);
      return left + right;
    }
    
    return trimmed;
  }

  private addStep(stepData: Omit<ExecutionStep, 'id'>) {
    this.steps.push({
      id: `step-${++this.stepIdCounter}`,
      ...stepData,
    });
  }

  getSteps(): ExecutionStep[] {
    return this.steps;
  }
}

export const executionEngine = new ExecutionEngine();
