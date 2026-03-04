const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Domain = require('./models/Domain');
const connectDB = require('./config/database');

dotenv.config();

const domains = [
    {
        name: 'Java Programming',
        description: 'Master Java core concepts, OOPs, and exception handling',
        icon: 'FaJava',
        isActive: true,
        mcqQuestions: [
            {
                question: 'What is the size of int variable?',
                options: ['8 bit', '16 bit', '32 bit', '64 bit'],
                correctAnswer: 2
            },
            {
                question: 'Which of the following is not a Java features?',
                options: ['Dynamic', 'Architecture Neutral', 'Use of pointers', 'Object-oriented'],
                correctAnswer: 2
            },
            {
                question: 'The \\u0021 article referred to as a',
                options: ['Unicode escape sequence', 'Octal escape', 'Hexadecimal', 'Line feed'],
                correctAnswer: 0
            }
        ],
        programmingQuestions: [
            {
                question: 'Reverse a String',
                description: 'Write a function that takes a string as input and returns the reversed string.',
                difficulty: 'easy',
                supportedLanguages: ['java'],
                testCases: [
                    { input: 'hello', expectedOutput: 'olleh' },
                    { input: 'java', expectedOutput: 'avaj' }
                ]
            },
            {
                question: 'Check Prime Number',
                description: 'Write a program to check if a given number is prime or not. Print "true" or "false".',
                difficulty: 'medium',
                supportedLanguages: ['java'],
                testCases: [
                    { input: '7', expectedOutput: 'true' },
                    { input: '10', expectedOutput: 'false' },
                    { input: '2', expectedOutput: 'true' }
                ]
            },
            {
                question: 'Factorial Calculator',
                description: 'Write a method to calculate the factorial of a non-negative integer n.',
                difficulty: 'medium',
                supportedLanguages: ['java'],
                testCases: [
                    { input: '5', expectedOutput: '120' },
                    { input: '0', expectedOutput: '1' },
                    { input: '3', expectedOutput: '6' }
                ]
            },
            {
                question: 'Find Maximum',
                description: 'Write a program to find the maximum element in an array of integers. Input format: space-separated integers.',
                difficulty: 'medium',
                supportedLanguages: ['java'],
                testCases: [
                    { input: '1 5 3 9 2', expectedOutput: '9' },
                    { input: '-1 -5 -2', expectedOutput: '-1' },
                    { input: '10 20 30', expectedOutput: '30' }
                ]
            }
        ]
    },
    {
        name: 'C++ Programming',
        description: 'Advanced C++ features, STL, and memory management',
        icon: 'SiCplusplus',
        isActive: true,
        mcqQuestions: [
            {
                question: 'Which of the following is the correct syntax to add the header file in the C++ program?',
                options: ['#include<userdefined>', '#include "userdefined.h"', '<include> "userdefined.h"', 'Both A and B'],
                correctAnswer: 1
            },
            {
                question: 'Which of the following is used for comments in C++?',
                options: ['/* comment */', '// comment', 'both // comment or /* comment */', '// comment */'],
                correctAnswer: 2
            },
            {
                question: 'Which of the following approach is used by C++?',
                options: ['Left-right', 'Right-left', 'Bottom-up', 'Top-down'],
                correctAnswer: 2
            }
        ],
        programmingQuestions: [
            {
                question: 'Fibonacci Series',
                description: 'Write a program to print the Nth Fibonacci number.',
                difficulty: 'medium',
                supportedLanguages: ['cpp'],
                testCases: [
                    { input: '5', expectedOutput: '5' },
                    { input: '6', expectedOutput: '8' }
                ]
            },
            {
                question: 'Palindrome Number',
                description: 'Check if a number is a palindrome. Print "true" if yes, "false" otherwise.',
                difficulty: 'easy',
                supportedLanguages: ['cpp'],
                testCases: [
                    { input: '121', expectedOutput: 'true' },
                    { input: '123', expectedOutput: 'false' }
                ]
            },
            {
                question: 'Swap Numbers',
                description: 'Write a program to swap two numbers provided as space-separated input, without using a third variable (conceptually), and print them space-separated.',
                difficulty: 'medium',
                supportedLanguages: ['cpp'],
                testCases: [
                    { input: '10 20', expectedOutput: '20 10' },
                    { input: '5 7', expectedOutput: '7 5' }
                ]
            },
            {
                question: 'Sum of Array',
                description: 'Calculate the sum of all elements in an integer array. Input is space-separated integers.',
                difficulty: 'easy',
                supportedLanguages: ['cpp'],
                testCases: [
                    { input: '1 2 3 4 5', expectedOutput: '15' },
                    { input: '10 -10', expectedOutput: '0' }
                ]
            }
        ]
    }
];

const seedDomains = async () => {
    try {
        await connectDB();

        // Check if domains exist
        for (const domain of domains) {
            // Find and Update (or Create) logic to ensure questions are updated
            const updatedDomain = await Domain.findOneAndUpdate(
                { name: domain.name },
                { $set: domain },
                { new: true, upsert: true } // Upsert creates if not exists
            );
            console.log(`Domain updated/created: ${updatedDomain.name}`);
        }

        console.log('Seeding completed');
        process.exit();
    } catch (error) {
        console.error('Error seeding domains:', error);
        process.exit(1);
    }
};

seedDomains();
