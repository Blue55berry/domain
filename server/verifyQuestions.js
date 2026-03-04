const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Domain = require('./models/Domain');
const connectDB = require('./config/database');

dotenv.config();

const verifyQuestions = async () => {
    try {
        await connectDB();
        const domains = await Domain.find();

        console.log('\n========== DOMAIN QUESTION COUNTS ==========\n');

        domains.forEach(domain => {
            const easyMcq = domain.mcqQuestions.filter(q => q.difficulty === 'easy').length;
            const medMcq = domain.mcqQuestions.filter(q => q.difficulty === 'medium').length;
            const easyProg = domain.programmingQuestions.filter(q => q.difficulty === 'easy').length;
            const medProg = domain.programmingQuestions.filter(q => q.difficulty === 'medium').length;
            const hardProg = domain.programmingQuestions.filter(q => q.difficulty === 'hard').length;

            console.log(`📚 ${domain.name}`);
            console.log(`   MCQs: ${easyMcq} easy, ${medMcq} medium`);
            console.log(`   Programming: ${easyProg} easy, ${medProg} medium, ${hardProg} hard`);
            console.log('');
        });

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verifyQuestions();
