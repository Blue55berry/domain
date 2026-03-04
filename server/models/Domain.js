const mongoose = require('mongoose');

const domainSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Domain name is required'],
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Domain description is required']
    },
    icon: {
        type: String,
        default: '📚'
    },
    mcqQuestions: [{
        question: {
            type: String,
            required: true
        },
        options: [{
            type: String,
            required: true
        }],
        correctAnswer: {
            type: Number,
            required: true,
            min: 0,
            max: 3
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium'],
            default: 'easy'
        }
    }],
    programmingQuestions: [{
        question: {
            type: String,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            default: 'medium'
        },
        category: {
            type: String,
            enum: ['General', 'DS', 'OOP'],
            default: 'General'
        },
        testCases: [{
            input: {
                type: String,
                required: true
            },
            expectedOutput: {
                type: String,
                required: true
            }
        }],
        supportedLanguages: [{
            type: String,
            default: ['javascript', 'python', 'java', 'cpp']
        }]
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    passThresholds: {
        easy: {
            type: Number,
            default: 70, // 70%
            min: 0,
            max: 100
        },
        medium: {
            type: Number,
            default: 70,
            min: 0,
            max: 100
        },
        hard: {
            type: Number,
            default: 70,
            min: 0,
            max: 100
        }
    },
    popularity: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Domain', domainSchema);
