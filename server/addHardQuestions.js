const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Domain = require('./models/Domain');
const connectDB = require('./config/database');

dotenv.config();

const addHardQuestions = async () => {
    try {
        await connectDB();

        console.log('Adding hard-level programming questions to all domains...\n');

        const domains = await Domain.find();

        for (const domain of domains) {
            console.log(`\n📚 Processing: ${domain.name}`);

            // First, ensure MCQs have difficulty
            domain.mcqQuestions.forEach((mcq, index) => {
                if (!mcq.difficulty) {
                    mcq.difficulty = index < 5 ? 'easy' : 'medium';
                }
            });

            // Ensure existing programming questions have difficulty
            domain.programmingQuestions.forEach((prog, index) => {
                if (!prog.difficulty) {
                    if (index < 2) prog.difficulty = 'easy';
                    else if (index < 5) prog.difficulty = 'medium';
                    else prog.difficulty = 'hard';
                }
            });

            // Count existing hard questions
            const hardCount = domain.programmingQuestions.filter(q => q.difficulty === 'hard').length;
            console.log(`  → Current hard questions: ${hardCount}`);

            // If less than 5 hard questions, add more
            if (hardCount < 5) {
                const questionsToAdd = 5 - hardCount;
                console.log(`  → Adding ${questionsToAdd} hard programming questions...`);

                // Generic hard-level questions that work for any programming domain
                const hardQuestions = [
                    {
                        question: 'Implement Binary Search',
                        description: 'Implement binary search algorithm to find an element in a sorted array. Input: First line contains space-separated sorted integers, second line contains the target number. Output: Index of target (0-based) or -1 if not found.',
                        difficulty: 'hard',
                        category: 'DS',
                        supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
                        testCases: [
                            { input: '1 3 5 7 9\n5', expectedOutput: '2' },
                            { input: '2 4 6 8 10\n11', expectedOutput: '-1' },
                            { input: '10 20 30 40 50\n10', expectedOutput: '0' }
                        ]
                    },
                    {
                        question: 'Linked List Reversal',
                        description: 'Implement a function to reverse a singly linked list. Input: Space-separated integers representing the linked list. Output: Space-separated integers in reversed order.',
                        difficulty: 'hard',
                        category: 'DS',
                        supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
                        testCases: [
                            { input: '1 2 3 4 5', expectedOutput: '5 4 3 2 1' },
                            { input: '10 20 30', expectedOutput: '30 20 10' },
                            { input: '7', expectedOutput: '7' }
                        ]
                    },
                    {
                        question: 'Two Sum Problem',
                        description: 'Given an array of integers and a target sum, find two numbers that add up to the target. Input: First line contains space-separated integers, second line contains target sum. Output: Indices of the two numbers (0-based, space-separated).',
                        difficulty: 'hard',
                        category: 'DS',
                        supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
                        testCases: [
                            { input: '2 7 11 15\n9', expectedOutput: '0 1' },
                            { input: '3 2 4\n6', expectedOutput: '1 2' },
                            { input: '1 5 3 7\n8', expectedOutput: '1 3' }
                        ]
                    },
                    {
                        question: 'Valid Parentheses',
                        description: 'Check if a string of parentheses is valid. Input: String containing only \'(\', \')\', \'{\', \'}\', \'[\', \']\'. Output: "true" if valid, "false" otherwise.',
                        difficulty: 'hard',
                        category: 'DS',
                        supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
                        testCases: [
                            { input: '()', expectedOutput: 'true' },
                            { input: '()[]{}', expectedOutput: 'true' },
                            { input: '(]', expectedOutput: 'false' },
                            { input: '{[]}', expectedOutput: 'true' }
                        ]
                    },
                    {
                        question: 'Longest Common Subsequence',
                        description: 'Find the length of the longest common subsequence between two strings. Input: Two strings on separate lines. Output: Length of LCS.',
                        difficulty: 'hard',
                        category: 'DS',
                        supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
                        testCases: [
                            { input: 'abcde\nace', expectedOutput: '3' },
                            { input: 'abc\nabc', expectedOutput: '3' },
                            { input: 'abc\ndef', expectedOutput: '0' }
                        ]
                    },
                    {
                        question: 'Find Duplicate Number',
                        description: 'Given an array containing n+1 integers where each integer is between 1 and n, find the duplicate number. Input: Space-separated integers. Output: The duplicate number.',
                        difficulty: 'hard',
                        category: 'DS',
                        supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
                        testCases: [
                            { input: '1 3 4 2 2', expectedOutput: '2' },
                            { input: '3 1 3 4 2', expectedOutput: '3' },
                            { input: '1 1 2', expectedOutput: '1' }
                        ]
                    },
                    {
                        question: 'Matrix Rotation',
                        description: 'Rotate a matrix 90 degrees clockwise. Input: First line contains N (size), followed by N lines of N space-separated integers. Output: Rotated matrix, N lines of N space-separated integers.',
                        difficulty: 'hard',
                        category: 'DS',
                        supportedLanguages: ['javascript', 'python', 'java', 'cpp'],
                        testCases: [
                            { input: '2\n1 2\n3 4', expectedOutput: '3 1\n4 2' },
                            { input: '3\n1 2 3\n4 5 6\n7 8 9', expectedOutput: '7 4 1\n8 5 2\n9 6 3' }
                        ]
                    }
                ];

                // Add questions up to the needed amount
                for (let i = 0; i < questionsToAdd && i < hardQuestions.length; i++) {
                    domain.programmingQuestions.push(hardQuestions[i]);
                    console.log(`    ✓ Added: ${hardQuestions[i].question}`);
                }
            }

            // Final count
            const easyCount = domain.programmingQuestions.filter(q => q.difficulty === 'easy').length;
            const mediumCount = domain.programmingQuestions.filter(q => q.difficulty === 'medium').length;
            const finalHardCount = domain.programmingQuestions.filter(q => q.difficulty === 'hard').length;
            const easyMcqCount = domain.mcqQuestions.filter(q => q.difficulty === 'easy').length;
            const mediumMcqCount = domain.mcqQuestions.filter(q => q.difficulty === 'medium').length;

            console.log(`  ✅ Final counts:`);
            console.log(`     MCQs: ${easyMcqCount} easy, ${mediumMcqCount} medium`);
            console.log(`     Programming: ${easyCount} easy, ${mediumCount} medium, ${finalHardCount} hard`);

            await domain.save();
        }

        console.log('\n\n✅ All domains updated successfully!');
        console.log('Each domain now has sufficient questions for all difficulty levels.');
        process.exit();
    } catch (error) {
        console.error('❌ Error adding hard questions:', error);
        process.exit(1);
    }
};

addHardQuestions();
