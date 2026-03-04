const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: 6,
        select: false
    },
    role: {
        type: String,
        enum: ['student', 'admin'],
        default: 'student'
    },
    domains: [{
        type: String
    }],
    certificates: [{
        type: {
            type: String,
            enum: ['generated', 'uploaded'],
            required: true
        },
        domain: String,
        fileUrl: String,
        certificateId: String,
        dateIssued: {
            type: Date,
            default: Date.now
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard', 'mastery'],
            default: 'medium'
        }
    }],
    testResults: [{
        domain: {
            type: String,
            required: true
        },
        domainId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Domain'
        },
        difficulty: {
            type: String,
            enum: ['easy', 'medium', 'hard'],
            default: 'medium'
        },
        score: {
            type: Number,
            required: true
        },
        totalQuestions: {
            type: Number,
            required: true
        },
        mcqAnswers: [{
            questionId: mongoose.Schema.Types.ObjectId,
            selectedAnswer: Number,
            correctAnswer: Number,
            isCorrect: Boolean
        }],
        programmingAnswers: [{
            questionId: mongoose.Schema.Types.ObjectId,
            code: String,
            language: String,
            testResults: [{
                input: String,
                expectedOutput: String,
                actualOutput: String,
                passed: Boolean
            }],
            allTestsPassed: Boolean
        }],
        passed: {
            type: Boolean,
            required: true
        },
        dateCompleted: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
