import { CodeExample } from '@/types';

export const codeExamples: CodeExample[] = [
  // BEGINNER EXAMPLES
  {
    id: 'beginner-1',
    title: 'Variables and Hoisting',
    description: 'Understanding var hoisting and the execution context lifecycle',
    category: 'beginner',
    code: `var x = 10;

function foo() {
  var y = 20;
  console.log(x + y);
}

foo();`,
    steps: [],
    concepts: ['Global Execution Context', 'Function Execution Context', 'Hoisting', 'Call Stack'],
    expectedOutput: ['30'],
  },
  {
    id: 'beginner-2',
    title: 'let vs var Hoisting',
    description: 'See the difference between var and let hoisting behavior',
    category: 'beginner',
    code: `console.log(a);
console.log(b);

var a = 1;
let b = 2;

console.log(a);
console.log(b);`,
    steps: [],
    concepts: ['Hoisting', 'Temporal Dead Zone', 'var vs let'],
    expectedOutput: ['undefined', 'ReferenceError', '1', '2'],
  },
  {
    id: 'beginner-3',
    title: 'Function Declaration vs Expression',
    description: 'How function declarations and expressions are hoisted differently',
    category: 'beginner',
    code: `sayHello();
sayGoodbye();

function sayHello() {
  console.log("Hello!");
}

var sayGoodbye = function() {
  console.log("Goodbye!");
};`,
    steps: [],
    concepts: ['Function Hoisting', 'Function Expressions', 'Variable Hoisting'],
    expectedOutput: ['Hello!', 'TypeError: sayGoodbye is not a function'],
  },
  {
    id: 'beginner-4',
    title: 'Nested Function Calls',
    description: 'Watch the call stack grow and shrink with nested functions',
    category: 'beginner',
    code: `function first() {
  console.log("First start");
  second();
  console.log("First end");
}

function second() {
  console.log("Second start");
  third();
  console.log("Second end");
}

function third() {
  console.log("Third");
}

first();`,
    steps: [],
    concepts: ['Call Stack', 'Stack Frames', 'Function Execution'],
    expectedOutput: ['First start', 'Second start', 'Third', 'Second end', 'First end'],
  },

  // INTERMEDIATE EXAMPLES
  {
    id: 'intermediate-1',
    title: 'Event Loop Basics',
    description: 'Classic example showing setTimeout vs Promise execution order',
    category: 'intermediate',
    code: `console.log("start");

setTimeout(() => {
  console.log("timeout");
}, 0);

Promise.resolve().then(() => {
  console.log("promise");
});

console.log("end");`,
    steps: [],
    concepts: ['Event Loop', 'Microtask Queue', 'Macrotask Queue', 'Promise', 'setTimeout'],
    expectedOutput: ['start', 'end', 'promise', 'timeout'],
  },
  {
    id: 'intermediate-2',
    title: 'Multiple Promises and Timeouts',
    description: 'Complex async ordering with multiple microtasks and macrotasks',
    category: 'intermediate',
    code: `console.log("1");

setTimeout(() => console.log("2"), 0);
setTimeout(() => console.log("3"), 0);

Promise.resolve().then(() => console.log("4"));
Promise.resolve().then(() => console.log("5"));

console.log("6");`,
    steps: [],
    concepts: ['Microtask Queue', 'Macrotask Queue', 'Execution Order'],
    expectedOutput: ['1', '6', '4', '5', '2', '3'],
  },
  {
    id: 'intermediate-3',
    title: 'Nested Promises',
    description: 'Microtasks can schedule more microtasks',
    category: 'intermediate',
    code: `console.log("start");

Promise.resolve().then(() => {
  console.log("promise 1");
  Promise.resolve().then(() => {
    console.log("nested promise");
  });
});

setTimeout(() => {
  console.log("timeout");
}, 0);

console.log("end");`,
    steps: [],
    concepts: ['Nested Microtasks', 'Event Loop Priority'],
    expectedOutput: ['start', 'end', 'promise 1', 'nested promise', 'timeout'],
  },
  {
    id: 'intermediate-4',
    title: 'Closures in Action',
    description: 'See how closures capture variables from outer scope',
    category: 'intermediate',
    code: `function createCounter() {
  let count = 0;
  
  return function() {
    count++;
    console.log(count);
  };
}

const counter = createCounter();
counter();
counter();
counter();`,
    steps: [],
    concepts: ['Closures', 'Lexical Environment', 'Scope Chain'],
    expectedOutput: ['1', '2', '3'],
  },

  // ADVANCED EXAMPLES
  {
    id: 'advanced-1',
    title: 'Async/Await Internals',
    description: 'Understanding how async/await works with the event loop',
    category: 'advanced',
    code: `async function test() {
  console.log(1);
  await Promise.resolve();
  console.log(2);
}

test();

queueMicrotask(() => console.log(3));

console.log(4);`,
    steps: [],
    concepts: ['async/await', 'Promise', 'queueMicrotask', 'Execution Suspension'],
    expectedOutput: ['1', '4', '3', '2'],
  },
  {
    id: 'advanced-2',
    title: 'Complex Async Ordering',
    description: 'Multiple async functions with interwoven execution',
    category: 'advanced',
    code: `async function async1() {
  console.log("async1 start");
  await async2();
  console.log("async1 end");
}

async function async2() {
  console.log("async2");
}

console.log("script start");

setTimeout(() => {
  console.log("setTimeout");
}, 0);

async1();

new Promise((resolve) => {
  console.log("promise1");
  resolve();
}).then(() => {
  console.log("promise2");
});

console.log("script end");`,
    steps: [],
    concepts: ['async/await', 'Promise Constructor', 'Event Loop'],
    expectedOutput: ['script start', 'async1 start', 'async2', 'promise1', 'script end', 'async1 end', 'promise2', 'setTimeout'],
  },
  {
    id: 'advanced-3',
    title: 'Promise Chaining',
    description: 'Understanding promise chain execution order',
    category: 'advanced',
    code: `Promise.resolve()
  .then(() => {
    console.log("then 1");
    return Promise.resolve();
  })
  .then(() => {
    console.log("then 2");
  });

Promise.resolve()
  .then(() => {
    console.log("then 3");
  })
  .then(() => {
    console.log("then 4");
  });`,
    steps: [],
    concepts: ['Promise Chaining', 'Microtask Scheduling'],
    expectedOutput: ['then 1', 'then 3', 'then 2', 'then 4'],
  },
  {
    id: 'advanced-4',
    title: 'Microtask Starvation',
    description: 'How microtasks can delay macrotasks indefinitely',
    category: 'advanced',
    code: `setTimeout(() => console.log("timeout"), 0);

let count = 0;
function addMicrotask() {
  if (count < 3) {
    count++;
    console.log("microtask " + count);
    queueMicrotask(addMicrotask);
  }
}

queueMicrotask(addMicrotask);
console.log("start");`,
    steps: [],
    concepts: ['Microtask Priority', 'Starvation', 'Event Loop'],
    expectedOutput: ['start', 'microtask 1', 'microtask 2', 'microtask 3', 'timeout'],
  },

  // PROTOTYPE EXAMPLES
  {
    id: 'prototype-1',
    title: 'Prototypal Inheritance',
    description: 'Understanding prototype chain and method lookup',
    category: 'prototype',
    code: `function Person(name) {
  this.name = name;
}

Person.prototype.sayHello = function() {
  return "Hello " + this.name;
};

const p1 = new Person("Alex");
p1.sayHello();`,
    steps: [],
    concepts: ['Prototype Chain', 'Constructor Functions', 'new keyword'],
    expectedOutput: ['Hello Alex'],
  },
  {
    id: 'prototype-2',
    title: 'Prototype Chain Lookup',
    description: 'See how JavaScript searches the prototype chain',
    category: 'prototype',
    code: `function Animal(name) {
  this.name = name;
}

Animal.prototype.speak = function() {
  console.log(this.name + " makes a sound");
};

function Dog(name, breed) {
  Animal.call(this, name);
  this.breed = breed;
}

Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;

Dog.prototype.bark = function() {
  console.log(this.name + " barks");
};

const dog = new Dog("Max", "Labrador");
dog.speak();
dog.bark();`,
    steps: [],
    concepts: ['Inheritance', 'Object.create', 'Prototype Chain'],
    expectedOutput: ['Max makes a sound', 'Max barks'],
  },
  {
    id: 'prototype-3',
    title: 'Class Syntax vs Prototype',
    description: 'Classes are just syntactic sugar over prototypes',
    category: 'prototype',
    code: `class Vehicle {
  constructor(type) {
    this.type = type;
  }
  
  describe() {
    console.log("This is a " + this.type);
  }
}

class Car extends Vehicle {
  constructor(brand) {
    super("car");
    this.brand = brand;
  }
  
  honk() {
    console.log(this.brand + " goes beep!");
  }
}

const myCar = new Car("Toyota");
myCar.describe();
myCar.honk();`,
    steps: [],
    concepts: ['ES6 Classes', 'extends', 'super', 'Prototype Reality'],
    expectedOutput: ['This is a car', 'Toyota goes beep!'],
  },
  {
    id: 'prototype-4',
    title: '__proto__ vs prototype',
    description: 'The difference between __proto__ and prototype property',
    category: 'prototype',
    code: `function Foo() {}

const obj = new Foo();

console.log(obj.__proto__ === Foo.prototype);
console.log(Foo.prototype.__proto__ === Object.prototype);
console.log(Object.prototype.__proto__ === null);

console.log(obj.constructor === Foo);
console.log(Foo.prototype.constructor === Foo);`,
    steps: [],
    concepts: ['__proto__', 'prototype property', 'constructor'],
    expectedOutput: ['true', 'true', 'true', 'true', 'true'],
  },
];

export const getExamplesByCategory = (category: string): CodeExample[] => {
  return codeExamples.filter(example => example.category === category);
};

export const getExampleById = (id: string): CodeExample | undefined => {
  return codeExamples.find(example => example.id === id);
};
