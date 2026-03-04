const Domain = require('../models/Domain');
const User = require('../models/User');
const { runTestCases } = require('../utils/codeExecutor');
const { generateCertificate } = require('../utils/certificateGenerator');
const path = require('path');
const fs = require('fs');

// @desc    Get all domains
// @route   GET /api/student/domains
// @access  Private (Student)
exports.getAllDomains = async (req, res) => {
    try {
        const domains = await Domain.find({ isActive: true }).select('-mcqQuestions.correctAnswer');

        res.status(200).json({
            success: true,
            count: domains.length,
            domains
        });
    } catch (error) {
        console.error('Get domains error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching domains',
            error: error.message
        });
    }
};

// @desc    Get domain by ID
// @route   GET /api/student/domains/:id
// @access  Private (Student)
exports.getDomainById = async (req, res) => {
    try {
        const domain = await Domain.findById(req.params.id);

        if (!domain) {
            return res.status(404).json({
                success: false,
                message: 'Domain not found'
            });
        }

        // Increment popularity
        domain.popularity += 1;
        await domain.save();

        // Get difficulty level from query params (default to 'medium')
        const difficulty = req.query.difficulty || 'medium';
        console.log(`Fetching domain ${domain.name} with difficulty: ${difficulty}`);

        // Filter questions based on difficulty level
        const domainData = domain.toObject();
        let filteredMCQs = [];
        let filteredProgramming = [];

        switch (difficulty) {
            case 'easy':
                // Easy: Simple MCQs + 2 easy programs
                filteredMCQs = domainData.mcqQuestions
                    .filter(q => q.difficulty === 'easy')
                    .slice(0, 5); // Limit to 5 easy MCQs
                filteredProgramming = domainData.programmingQuestions
                    .filter(q => q.difficulty === 'easy')
                    .slice(0, 2); // Exactly 2 easy programs
                break;

            case 'medium':
                // Medium: 3 MCQs + 3 medium programs
                filteredMCQs = domainData.mcqQuestions
                    .filter(q => q.difficulty === 'medium')
                    .slice(0, 3); // Exactly 3 MCQs
                filteredProgramming = domainData.programmingQuestions
                    .filter(q => q.difficulty === 'medium')
                    .slice(0, 3); // Exactly 3 medium programs
                break;

            case 'hard':
                // Hard: Only programming questions (no MCQs)
                filteredMCQs = [];
                filteredProgramming = domainData.programmingQuestions
                    .filter(q => q.difficulty === 'hard')
                    .slice(0, 5); // 5 hard programming questions
                break;

            default:
                // Default to medium difficulty
                filteredMCQs = domainData.mcqQuestions.slice(0, 3);
                filteredProgramming = domainData.programmingQuestions.slice(0, 3);
        }

        console.log(`Filtered: ${filteredMCQs.length} MCQs, ${filteredProgramming.length} Prog Qs`);

        // Don't send correct answers for MCQs
        domainData.mcqQuestions = filteredMCQs.map(q => ({
            _id: q._id,
            question: q.question,
            options: q.options,
            difficulty: q.difficulty
        }));

        domainData.programmingQuestions = filteredProgramming;

        res.status(200).json({
            success: true,
            domain: domainData
        });
    } catch (error) {
        console.error('Get domain error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching domain',
            error: error.message
        });
    }
};

// @desc    Submit test
// @route   POST /api/student/test/submit
// @access  Private (Student)
exports.submitTest = async (req, res) => {
    try {
        const { domainId, mcqAnswers, programmingAnswers } = req.body;

        // Get domain
        const domain = await Domain.findById(domainId);
        if (!domain) {
            return res.status(404).json({
                success: false,
                message: 'Domain not found'
            });
        }

        let totalScore = 0;
        let maxScore = 0;
        const mcqResults = [];
        const programmingResults = [];

        // Define weights
        const POINTS = {
            MCQ: 2,
            PROG_EASY: 10,
            PROG_MEDIUM: 20,
            PROG_HARD: 30
        };

        // Evaluate MCQ answers
        for (const answer of mcqAnswers) {
            const question = domain.mcqQuestions.id(answer.questionId);
            if (question) {
                const isCorrect = question.correctAnswer === answer.selectedAnswer;
                maxScore += POINTS.MCQ;

                if (isCorrect) totalScore += POINTS.MCQ;

                mcqResults.push({
                    questionId: answer.questionId,
                    selectedAnswer: answer.selectedAnswer,
                    correctAnswer: question.correctAnswer,
                    isCorrect
                });
            }
        }

        // Evaluate programming answers
        for (const answer of programmingAnswers) {
            const question = domain.programmingQuestions.id(answer.questionId);
            if (question) {
                // Determine max points for this question based on difficulty
                let qPoints = POINTS.PROG_MEDIUM; // Default
                if (question.difficulty === 'easy') qPoints = POINTS.PROG_EASY;
                if (question.difficulty === 'hard') qPoints = POINTS.PROG_HARD;

                maxScore += qPoints;

                try {
                    // Run test cases
                    const testResults = await runTestCases(
                        answer.code,
                        answer.language,
                        question.testCases
                    );

                    const allTestsPassed = testResults.allPassed;
                    if (allTestsPassed) totalScore += qPoints;

                    programmingResults.push({
                        questionId: answer.questionId,
                        code: answer.code,
                        language: answer.language,
                        testResults: testResults.results,
                        allTestsPassed
                    });
                } catch (error) {
                    console.error('Code execution error for question:', answer.questionId, error);
                    programmingResults.push({
                        questionId: answer.questionId,
                        code: answer.code,
                        language: answer.language,
                        testResults: [],
                        allTestsPassed: false,
                        error: error.message
                    });
                }
            }
        }

        const totalQuestions = domain.mcqQuestions.length + domain.programmingQuestions.length;

        // Calculate pass/fail using domain-specific thresholds
        const difficulty = req.body.difficulty || 'medium';
        const thresholds = domain.passThresholds || { easy: 70, medium: 70, hard: 70 };
        const requiredPercentage = thresholds[difficulty] || 70;

        const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
        const passed = percentage >= requiredPercentage;

        // Create test result object
        const testResult = {
            domain: domain.name,
            domainId: domain._id,
            difficulty: difficulty, // Store difficulty level
            score: totalScore,
            maxScore: maxScore,
            totalQuestions,
            mcqAnswers: mcqResults,
            programmingAnswers: programmingResults,
            passed,
            dateCompleted: new Date()
        };

        // Add to user's test results
        const user = await User.findById(req.user.id);
        user.testResults.push(testResult);

        // Add domain to user's domains if passed and not already there
        if (passed && !user.domains.includes(domain.name)) {
            user.domains.push(domain.name);
        }

        // Check if all levels (Easy, Medium, Hard) are completed for this domain
        // Only generate certificate if ALL levels are passed.
        // Current test result is already pushed to user.testResults.
        // We need to check if user has passed 'easy', 'medium', and 'hard' for this domain.

        const domainResults = user.testResults.filter(r => r.domain === domain.name && r.passed);
        const hasEasy = domainResults.some(r => r.difficulty === 'easy');
        const hasMedium = domainResults.some(r => r.difficulty === 'medium' || !r.difficulty); // Handle old records without difficulty as medium
        const hasHard = domainResults.some(r => r.difficulty === 'hard');

        // Generate certificate ONLY if all levels are passed
        let certificateInfo = null;
        if (passed && hasEasy && hasMedium && hasHard) {
            // Check if certificate already exists to avoid duplicates (optional but good)
            const existingCert = user.certificates.find(c => c.domain === domain.name && c.type === 'generated');

            if (!existingCert) {
                try {
                    // Calculate overall score from best attempts of each level
                    const bestEasy = domainResults.filter(r => r.difficulty === 'easy').sort((a, b) => b.score - a.score)[0] || { score: 0, totalQuestions: 0 };
                    const bestMedium = domainResults.filter(r => (r.difficulty === 'medium' || !r.difficulty)).sort((a, b) => b.score - a.score)[0] || { score: 0, totalQuestions: 0 };
                    const bestHard = domainResults.filter(r => r.difficulty === 'hard').sort((a, b) => b.score - a.score)[0] || { score: 0, totalQuestions: 0 };

                    const overallScore = bestEasy.score + bestMedium.score + bestHard.score;
                    const overallTotalQuestions = bestEasy.totalQuestions + bestMedium.totalQuestions + bestHard.totalQuestions;

                    console.log(`Generating Mastery Certificate for ${user.name} in ${domain.name}. Overall Score: ${overallScore}/${overallTotalQuestions}`);

                    const certificate = await generateCertificate({
                        studentName: user.name,
                        domain: domain.name,
                        score: overallScore,
                        totalQuestions: overallTotalQuestions,
                        difficulty: 'mastery', // Special difficulty tag for certificate
                        dateCompleted: new Date()
                    });

                    console.log('Mastery Certificate generated successfully:', certificate);

                    certificateInfo = {
                        type: 'generated',
                        domain: domain.name,
                        fileUrl: certificate.filePath,
                        certificateId: certificate.certificateId,
                        difficulty: 'mastery',
                        dateIssued: new Date()
                    };

                    user.certificates.push(certificateInfo);
                } catch (certError) {
                    console.error('Mastery Certificate generation error:', certError);
                }
            } else {
                console.log(`Certificate already exists for ${user.name} in ${domain.name}`);
            }
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: passed ? 'Congratulations! You passed the test!' : 'Test submitted. Keep practicing!',
            result: {
                domain: domain.name,
                domainId: domain._id,
                difficulty: req.body.difficulty || 'medium',
                score: totalScore,
                maxScore: maxScore,
                totalQuestions,
                percentage: maxScore > 0 ? ((totalScore / maxScore) * 100).toFixed(2) : 0,
                passed,
                mcqResults,
                programmingResults,
                certificate: certificateInfo
            }
        });
    } catch (error) {
        console.error('Submit test error:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting test',
            error: error.message
        });
    }
};

// @desc    Get test results
// @route   GET /api/student/test/results
// @access  Private (Student)
exports.getTestResults = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            success: true,
            results: user.testResults
        });
    } catch (error) {
        console.error('Get results error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching test results',
            error: error.message
        });
    }
};

// @desc    Upload certificate
// @route   POST /api/student/certificates/upload
// @access  Private (Student)
exports.uploadCertificate = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const { domain } = req.body;
        if (!domain) {
            return res.status(400).json({
                success: false,
                message: 'Domain is required'
            });
        }

        const user = await User.findById(req.user.id);

        const certificate = {
            type: 'uploaded',
            domain,
            fileUrl: req.file.filename,
            dateIssued: new Date()
        };

        user.certificates.push(certificate);
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Certificate uploaded successfully',
            certificate
        });
    } catch (error) {
        console.error('Upload certificate error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading certificate',
            error: error.message
        });
    }
};

// @desc    Get my certificates
// @route   GET /api/student/certificates
// @access  Private (Student)
exports.getMyCertificates = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        res.status(200).json({
            success: true,
            certificates: user.certificates
        });
    } catch (error) {
        console.error('Get certificates error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching certificates',
            error: error.message
        });
    }
};

// @desc    Run code (for testing before submission)
// @route   POST /api/student/test/run-code
// @access  Private (Student)
exports.runCode = async (req, res) => {
    try {
        const { code, language, input, testCases } = req.body;

        if (!code) {
            return res.status(400).json({
                success: false,
                message: 'Code is required'
            });
        }

        const { executeCode, runTestCases } = require('../utils/codeExecutor');

        let result;

        // If test cases are provided, run them all
        if (testCases && Array.isArray(testCases) && testCases.length > 0) {
            result = await runTestCases(code, language, testCases);
        } else {
            // Fallback for single input execution (legacy or manual input)
            const singleResult = await executeCode(code, language, input || '');
            result = {
                type: 'single',
                ...singleResult
            };
        }

        res.status(200).json({
            success: true,
            result
        });
    } catch (error) {
        console.error('Run code error:', error);
        res.status(500).json({
            success: false,
            message: 'Error executing code',
            error: error.message
        });
    }
};

// @desc    Download certificate
// @route   GET /api/student/certificates/download/:id
// @access  Private (Student)
exports.downloadCertificate = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const certificate = user.certificates.id(req.params.id);

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        const uploadPath = certificate.type === 'generated'
            ? process.env.UPLOAD_PATH_CERTIFICATES || 'uploads/certificates'
            : process.env.UPLOAD_PATH_USER_CERTIFICATES || 'uploads/user_certificates';

        const filePath = path.join(path.resolve(__dirname, '..'), uploadPath, certificate.fileUrl);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: 'Certificate file not found'
            });
        }

        if (req.query.view === 'true') {
            res.setHeader('Content-Type', 'application/pdf'); // Assuming PDF, or detect from file ext
            res.setHeader('Content-Disposition', `inline; filename="${certificate.fileUrl}"`);
            res.sendFile(filePath);
        } else {
            res.download(filePath);
        }
    } catch (error) {
        console.error('Download certificate error:', error);
        res.status(500).json({
            success: false,
            message: 'Error downloading certificate',
            error: error.message
        });
    }
};
