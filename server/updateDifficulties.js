const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Domain = require('./models/Domain');
const connectDB = require('./config/database');

dotenv.config();

const updateDifficulties = async () => {
    try {
        await connectDB();

        console.log('Updating MCQ questions with difficulty levels...');

        // Get all domains
        const domains = await Domain.find();

        for (const domain of domains) {
            console.log(`\nUpdating domain: ${domain.name}`);

            // Update MCQ questions - assign difficulty levels
            // First 3 MCQs as easy, rest as medium
            domain.mcqQuestions.forEach((mcq, index) => {
                if (!mcq.difficulty) {
                    mcq.difficulty = index < 3 ? 'easy' : 'medium';
                }
            });

            // Ensure programming questions have difficulty
            // If not set, assign based on description complexity
            domain.programmingQuestions.forEach((prog, index) => {
                if (!prog.difficulty) {
                    // Simple heuristic: check for keywords
                    const desc = prog.description.toLowerCase();
                    if (desc.includes('simple') || desc.includes('basic') || index < 2) {
                        prog.difficulty = 'easy';
                    } else if (desc.includes('implement') || desc.includes('algorithm') || desc.includes('optimize')) {
                        prog.difficulty = 'hard';
                    } else {
                        prog.difficulty = 'medium';
                    }
                }
            });

            // Add some hard-level questions if domain doesn't have any
            if (!domain.programmingQuestions.some(q => q.difficulty === 'hard')) {
                console.log(`  → Adding hard difficulty questions to ${domain.name}`);

                // Clone a medium question and make it hard
                const mediumQuestion = domain.programmingQuestions.find(q => q.difficulty === 'medium');
                if (mediumQuestion) {
                    const hardQuestion = {
                        question: `Advanced ${mediumQuestion.question}`,
                        description: `Implement an optimized solution for ${mediumQuestion.question.toLowerCase()}. Your solution should have better time complexity.`,
                        difficulty: 'hard',
                        category: mediumQuestion.category || 'General',
                        supportedLanguages: mediumQuestion.supportedLanguages,
                        testCases: mediumQuestion.testCases
                    };
                    domain.programmingQuestions.push(hardQuestion);
                }
            }

            // Ensure we have at least 5 questions of each difficulty for programming
            const easyCount = domain.programmingQuestions.filter(q => q.difficulty === 'easy').length;
            const mediumCount = domain.programmingQuestions.filter(q => q.difficulty === 'medium').length;
            const hardCount = domain.programmingQuestions.filter(q => q.difficulty === 'hard').length;

            console.log(`  → Programming Questions: Easy: ${easyCount}, Medium: ${mediumCount}, Hard: ${hardCount}`);
            console.log(`  → MCQ Questions: ${domain.mcqQuestions.length} total`);

            await domain.save();
            console.log(`  ✓ Domain ${domain.name} updated successfully`);
        }

        console.log('\n✅ All domains updated with difficulty levels!');
        process.exit();
    } catch (error) {
        console.error('❌ Error updating difficulties:', error);
        process.exit(1);
    }
};

updateDifficulties();
