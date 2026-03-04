require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Domain = require('../models/Domain');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

const seedDatabase = async () => {
    try {
        await connectDB();

        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Domain.deleteMany({});

        // Create admin user
        console.log('👤 Creating admin user...');
        const admin = await User.create({
            name: 'Admin',
            email: 'admin@skillassess.com',
            password: 'Admin@123',
            role: 'admin'
        });
        console.log('✅ Admin created:', admin.email);

        // Create sample student
        console.log('👤 Creating sample student...');
        const student = await User.create({
            name: 'John Doe',
            email: 'john@example.com',
            password: 'Test@123',
            role: 'student'
        });
        console.log('✅ Student created:', student.email);

        // Create domains
        console.log('📚 Creating domains...');

        const javascriptDomain = await Domain.create({
            name: 'JavaScript',
            description: 'Test your JavaScript knowledge with questions covering ES6+, async programming, and more.',
            icon: '⚡',
            mcqQuestions: [
                {
                    question: 'What is the output of: console.log(typeof null)?',
                    options: ['null', 'undefined', 'object', 'number'],
                    correctAnswer: 2
                },
                {
                    question: 'Which method is used to add elements to the end of an array?',
                    options: ['push()', 'pop()', 'shift()', 'unshift()'],
                    correctAnswer: 0
                },
                {
                    question: 'What does "this" keyword refer to in arrow functions?',
                    options: ['The function itself', 'The global object', 'The lexical scope', 'null'],
                    correctAnswer: 2
                },
                {
                    question: 'Which of the following is NOT a JavaScript data type?',
                    options: ['undefined', 'boolean', 'float', 'symbol'],
                    correctAnswer: 2
                }
            ],
            programmingQuestions: [
                {
                    question: 'FizzBuzz',
                    description: 'Write a function that returns "Fizz" if the number is divisible by 3, "Buzz" if divisible by 5, "FizzBuzz" if divisible by both, otherwise return the number as string.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '3', expectedOutput: 'Fizz' },
                        { input: '5', expectedOutput: 'Buzz' },
                        { input: '15', expectedOutput: 'FizzBuzz' },
                        { input: '7', expectedOutput: '7' }
                    ]
                },
                {
                    question: 'Reverse String',
                    description: 'Write a function that reverses a string.',
                    difficulty: 'easy',
                    testCases: [
                        { input: 'hello', expectedOutput: 'olleh' },
                        { input: 'world', expectedOutput: 'dlrow' },
                        { input: 'JavaScript', expectedOutput: 'tpircSavaJ' }
                    ]
                },
                {
                    question: 'Sum of Array',
                    description: 'Write a function that returns the sum of all numbers in an array. Input is space-separated numbers.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '1 2 3 4 5', expectedOutput: '15' },
                        { input: '10 20 30', expectedOutput: '60' },
                        { input: '5', expectedOutput: '5' }
                    ]
                },
                {
                    question: 'Palindrome Check',
                    description: 'Write a function that checks if a string is a palindrome. Return "true" or "false".',
                    difficulty: 'medium',
                    testCases: [
                        { input: 'racecar', expectedOutput: 'true' },
                        { input: 'hello', expectedOutput: 'false' },
                        { input: 'madam', expectedOutput: 'true' }
                    ]
                }
            ]
        });

        const pythonDomain = await Domain.create({
            name: 'Python',
            description: 'Assess your Python programming skills with questions on syntax, data structures, and algorithms.',
            icon: '🐍',
            mcqQuestions: [
                {
                    question: 'Which of the following is used to define a function in Python?',
                    options: ['function', 'def', 'func', 'define'],
                    correctAnswer: 1
                },
                {
                    question: 'What is the output of: print(type([]))?',
                    options: ['<class \'array\'>', '<class \'list\'>', '<class \'tuple\'>', '<class \'dict\'>'],
                    correctAnswer: 1
                },
                {
                    question: 'Which keyword is used for exception handling in Python?',
                    options: ['catch', 'except', 'error', 'handle'],
                    correctAnswer: 1
                },
                {
                    question: 'What does the len() function do?',
                    options: ['Returns the length of an object', 'Returns the type', 'Creates a list', 'None of these'],
                    correctAnswer: 0
                }
            ],
            programmingQuestions: [
                {
                    question: 'Factorial',
                    description: 'Write a function that calculates the factorial of a number.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '5', expectedOutput: '120' },
                        { input: '3', expectedOutput: '6' },
                        { input: '0', expectedOutput: '1' }
                    ]
                },
                {
                    question: 'Find Maximum',
                    description: 'Write a function that finds the maximum number in a list. Input is space-separated numbers.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '1 5 3 9 2', expectedOutput: '9' },
                        { input: '10 20 15', expectedOutput: '20' },
                        { input: '7', expectedOutput: '7' }
                    ]
                },
                {
                    question: 'Count Vowels',
                    description: 'Write a function that counts the number of vowels in a string.',
                    difficulty: 'easy',
                    testCases: [
                        { input: 'hello', expectedOutput: '2' },
                        { input: 'python', expectedOutput: '1' },
                        { input: 'aeiou', expectedOutput: '5' }
                    ]
                },
                {
                    question: 'Fibonacci',
                    description: 'Write a function that returns the nth Fibonacci number.',
                    difficulty: 'medium',
                    testCases: [
                        { input: '5', expectedOutput: '5' },
                        { input: '7', expectedOutput: '13' },
                        { input: '1', expectedOutput: '1' }
                    ]
                }
            ]
        });

        const reactDomain = await Domain.create({
            name: 'React',
            description: 'Evaluate your React knowledge including hooks, components, and state management.',
            icon: '⚛️',
            mcqQuestions: [
                {
                    question: 'Which hook is used to manage state in functional components?',
                    options: ['useEffect', 'useState', 'useContext', 'useReducer'],
                    correctAnswer: 1
                },
                {
                    question: 'What is JSX?',
                    options: ['JavaScript XML', 'Java Syntax Extension', 'JSON XML', 'JavaScript Extension'],
                    correctAnswer: 0
                },
                {
                    question: 'Which method is used to update state in class components?',
                    options: ['updateState()', 'setState()', 'changeState()', 'modifyState()'],
                    correctAnswer: 1
                },
                {
                    question: 'What is the virtual DOM?',
                    options: ['A copy of the real DOM', 'A programming concept', 'A React library', 'A browser feature'],
                    correctAnswer: 0
                }
            ],
            programmingQuestions: [
                {
                    question: 'Component Props',
                    description: 'Write a function that takes a name and returns a greeting message: "Hello, [name]!"',
                    difficulty: 'easy',
                    testCases: [
                        { input: 'John', expectedOutput: 'Hello, John!' },
                        { input: 'Alice', expectedOutput: 'Hello, Alice!' },
                        { input: 'React', expectedOutput: 'Hello, React!' }
                    ]
                },
                {
                    question: 'Filter Array',
                    description: 'Write a function that filters even numbers from a list. Input is space-separated numbers, output is space-separated even numbers.',
                    difficulty: 'medium',
                    testCases: [
                        { input: '1 2 3 4 5 6', expectedOutput: '2 4 6' },
                        { input: '10 15 20 25', expectedOutput: '10 20' },
                        { input: '1 3 5', expectedOutput: '' }
                    ]
                },
                {
                    question: 'Object Property',
                    description: 'Write a function that takes a JSON object string with a "name" property and returns the name value.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '{"name":"React"}', expectedOutput: 'React' },
                        { input: '{"name":"Vue"}', expectedOutput: 'Vue' },
                        { input: '{"name":"Angular"}', expectedOutput: 'Angular' }
                    ]
                },
                {
                    question: 'Title Case',
                    description: 'Write a function that converts a string to title case (first letter of each word capitalized).',
                    difficulty: 'medium',
                    testCases: [
                        { input: 'hello world', expectedOutput: 'Hello World' },
                        { input: 'react programming', expectedOutput: 'React Programming' },
                        { input: 'test', expectedOutput: 'Test' }
                    ]
                }
            ]
        });

        const nodeDomain = await Domain.create({
            name: 'Node.js',
            description: 'Test your backend development skills with Node.js, Express, and async programming.',
            icon: '🟢',
            mcqQuestions: [
                {
                    question: 'What is Node.js?',
                    options: ['A JavaScript framework', 'A JavaScript runtime', 'A database', 'A web browser'],
                    correctAnswer: 1
                },
                {
                    question: 'Which module is used to create a web server in Node.js?',
                    options: ['fs', 'http', 'path', 'url'],
                    correctAnswer: 1
                },
                {
                    question: 'What does NPM stand for?',
                    options: ['Node Package Manager', 'New Project Manager', 'Node Programming Module', 'Network Package Manager'],
                    correctAnswer: 0
                },
                {
                    question: 'Which method is used to read files asynchronously?',
                    options: ['fs.readFileSync()', 'fs.readFile()', 'fs.read()', 'fs.open()'],
                    correctAnswer: 1
                }
            ],
            programmingQuestions: [
                {
                    question: 'String Length',
                    description: 'Write a function that returns the length of a string.',
                    difficulty: 'easy',
                    testCases: [
                        { input: 'nodejs', expectedOutput: '6' },
                        { input: 'hello', expectedOutput: '5' },
                        { input: 'test', expectedOutput: '4' }
                    ]
                },
                {
                    question: 'Uppercase Conversion',
                    description: 'Write a function that converts a string to uppercase.',
                    difficulty: 'easy',
                    testCases: [
                        { input: 'hello', expectedOutput: 'HELLO' },
                        { input: 'world', expectedOutput: 'WORLD' },
                        { input: 'Node', expectedOutput: 'NODE' }
                    ]
                },
                {
                    question: 'Array Length',
                    description: 'Write a function that counts elements in a comma-separated list.',
                    difficulty: 'easy',
                    testCases: [
                        { input: 'a,b,c,d', expectedOutput: '4' },
                        { input: '1,2,3', expectedOutput: '3' },
                        { input: 'x', expectedOutput: '1' }
                    ]
                },
                {
                    question: 'Remove Duplicates',
                    description: 'Write a function that removes duplicate characters from a string.',
                    difficulty: 'medium',
                    testCases: [
                        { input: 'hello', expectedOutput: 'helo' },
                        { input: 'javascript', expectedOutput: 'javscript' },
                        { input: 'aabbcc', expectedOutput: 'abc' }
                    ]
                }
            ]
        });

        const cppDomain = await Domain.create({
            name: 'C++',
            description: 'Master C++ programming with questions on pointers, OOP, STL, and memory management.',
            icon: '🔵',
            mcqQuestions: [
                {
                    question: 'Which operator is used to access the address of a variable?',
                    options: ['*', '&', '->', '.'],
                    correctAnswer: 1
                },
                {
                    question: 'What is a virtual function?',
                    options: ['A function that doesn\'t exist', 'A function that can be overridden', 'A static function', 'A pure function'],
                    correctAnswer: 1
                },
                {
                    question: 'Which header file is required for input/output operations?',
                    options: ['<stdio.h>', '<iostream>', '<conio.h>', '<stdlib.h>'],
                    correctAnswer: 1
                },
                {
                    question: 'What is the size of an int in C++ usually?',
                    options: ['2 bytes', '4 bytes', '8 bytes', 'Depends on compiler'],
                    correctAnswer: 3
                }
            ],
            programmingQuestions: [
                {
                    question: 'Hello World',
                    description: 'Write a program that prints "Hello, World!" to the console.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '', expectedOutput: 'Hello, World!' }
                    ]
                },
                {
                    question: 'Add Two Numbers',
                    description: 'Write a program that reads two integers and prints their sum.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '5 10', expectedOutput: '15' },
                        { input: '100 200', expectedOutput: '300' },
                        { input: '-5 5', expectedOutput: '0' }
                    ]
                },
                {
                    question: 'Factorial',
                    description: 'Write a program to calculate the factorial of a number.',
                    difficulty: 'medium',
                    testCases: [
                        { input: '5', expectedOutput: '120' },
                        { input: '3', expectedOutput: '6' },
                        { input: '0', expectedOutput: '1' }
                    ]
                },
                {
                    question: 'Array Sum',
                    description: 'Read N, then read N integers and print their sum.',
                    difficulty: 'medium',
                    testCases: [
                        { input: '5\n1 2 3 4 5', expectedOutput: '15' },
                        { input: '3\n10 20 30', expectedOutput: '60' }
                    ]
                }
            ]
        });

        const javaDomain = await Domain.create({
            name: 'Java',
            description: 'Test your Java skills including OOP concepts, exception handling, and collections.',
            icon: '☕',
            mcqQuestions: [
                {
                    question: 'Which keyword is used to inherit a class in Java?',
                    options: ['implements', 'extends', 'inherits', 'super'],
                    correctAnswer: 1
                },
                {
                    question: 'What is the default value of a boolean variable?',
                    options: ['true', 'false', 'null', '0'],
                    correctAnswer: 1
                },
                {
                    question: 'Which of these is NOT a Java access modifier?',
                    options: ['public', 'private', 'protected', 'friend'],
                    correctAnswer: 3
                },
                {
                    question: 'What is the entry point of a Java program?',
                    options: ['start()', 'main()', 'init()', 'run()'],
                    correctAnswer: 1
                }
            ],
            programmingQuestions: [
                {
                    question: 'Print Name',
                    description: 'Write a program that reads a name and prints "Hello, [Name]!"',
                    difficulty: 'easy',
                    testCases: [
                        { input: 'Java', expectedOutput: 'Hello, Java!' },
                        { input: 'World', expectedOutput: 'Hello, World!' }
                    ]
                },
                {
                    question: 'Check Even/Odd',
                    description: 'Read an integer and print "Even" if it is even, "Odd" otherwise.',
                    difficulty: 'easy',
                    testCases: [
                        { input: '4', expectedOutput: 'Even' },
                        { input: '7', expectedOutput: 'Odd' },
                        { input: '0', expectedOutput: 'Even' }
                    ]
                },
                {
                    question: 'Maximum of Three',
                    description: 'Read three integers and print the largest one.',
                    difficulty: 'medium',
                    testCases: [
                        { input: '10 20 30', expectedOutput: '30' },
                        { input: '50 10 20', expectedOutput: '50' },
                        { input: '5 5 5', expectedOutput: '5' }
                    ]
                },
                {
                    question: 'Reverse Number',
                    description: 'Read an integer and print it in reverse order.',
                    difficulty: 'medium',
                    testCases: [
                        { input: '123', expectedOutput: '321' },
                        { input: '1000', expectedOutput: '0001' },
                        { input: '5', expectedOutput: '5' }
                    ]
                }
            ]
        });

        console.log('✅ Domains created:', [
            javascriptDomain.name,
            pythonDomain.name,
            reactDomain.name,
            nodeDomain.name,
            cppDomain.name,
            javaDomain.name
        ].join(', '));

        console.log('\n╔══════════════════════════════════════════════════════════╗');
        console.log('║  ✅ Database seeded successfully!                        ║');
        console.log('║                                                          ║');
        console.log('║  📧 Admin Login:                                         ║');
        console.log('║     Email: admin@skillassess.com                         ║');
        console.log('║     Password: Admin@123                                  ║');
        console.log('║                                                          ║');
        console.log('║  📧 Student Login:                                       ║');
        console.log('║     Email: john@example.com                              ║');
        console.log('║     Password: Test@123                                   ║');
        console.log('╚══════════════════════════════════════════════════════════╝\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedDatabase();
