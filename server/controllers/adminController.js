const User = require('../models/User');
const Domain = require('../models/Domain');

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin)
exports.getAllStudents = async (req, res) => {
    try {
        const { search, domain, sortBy = 'createdAt', order = 'desc' } = req.query;

        let query = { role: 'student' };

        // Search by name or email
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        // Filter by domain
        if (domain) {
            query.domains = domain;
        }

        const students = await User.find(query)
            .select('-password')
            .sort({ [sortBy]: order === 'asc' ? 1 : -1 });

        res.status(200).json({
            success: true,
            count: students.length,
            students
        });
    } catch (error) {
        console.error('Get students error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching students',
            error: error.message
        });
    }
};

// @desc    Get student by ID
// @route   GET /api/admin/students/:id
// @access  Private (Admin)
exports.getStudentById = async (req, res) => {
    try {
        const student = await User.findById(req.params.id).select('-password');

        if (!student || student.role !== 'student') {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        res.status(200).json({
            success: true,
            student
        });
    } catch (error) {
        console.error('Get student error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching student',
            error: error.message
        });
    }
};

// @desc    Get rankings/leaderboard
// @route   GET /api/admin/rankings
// @access  Private (Admin)
exports.getRankings = async (req, res) => {
    try {
        const { domain } = req.query;

        let students = await User.find({ role: 'student' }).select('name email testResults');

        // Calculate rankings
        const rankings = students.map(student => {
            let filteredResults = student.testResults;

            // Filter by domain if specified
            if (domain) {
                filteredResults = student.testResults.filter(r => r.domain === domain);
            }

            // Calculate average score
            const totalTests = filteredResults.length;
            const totalScore = filteredResults.reduce((sum, result) => {
                return sum + (result.score / result.totalQuestions) * 100;
            }, 0);

            const averageScore = totalTests > 0 ? totalScore / totalTests : 0;

            return {
                studentId: student._id,
                name: student.name,
                email: student.email,
                testsCompleted: totalTests,
                averageScore: averageScore.toFixed(2),
                totalDomainsPassed: student.testResults.filter(r => r.passed).length
            };
        });

        // Sort by average score (descending for highest first, ascending for lowest first)
        rankings.sort((a, b) => b.averageScore - a.averageScore);

        // Add rank numbers
        rankings.forEach((student, index) => {
            student.rank = index + 1;
        });

        res.status(200).json({
            success: true,
            count: rankings.length,
            rankings
        });
    } catch (error) {
        console.error('Get rankings error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching rankings',
            error: error.message
        });
    }
};

// @desc    Get domain statistics
// @route   GET /api/admin/domain-stats
// @access  Private (Admin)
exports.getDomainStats = async (req, res) => {
    try {
        const domains = await Domain.find();
        const students = await User.find({ role: 'student' });

        const stats = domains.map(domain => {
            const domainTests = students.reduce((tests, student) => {
                const studentTests = student.testResults.filter(r => r.domain === domain.name);
                return tests.concat(studentTests);
            }, []);

            const totalTests = domainTests.length;
            const passedTests = domainTests.filter(t => t.passed).length;
            const averageScore = totalTests > 0
                ? domainTests.reduce((sum, t) => sum + (t.score / t.totalQuestions) * 100, 0) / totalTests
                : 0;

            return {
                domainId: domain._id,
                name: domain.name,
                totalTests,
                passedTests,
                failedTests: totalTests - passedTests,
                averageScore: averageScore.toFixed(2),
                popularity: domain.popularity
            };
        });

        res.status(200).json({
            success: true,
            stats
        });
    } catch (error) {
        console.error('Get domain stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching domain statistics',
            error: error.message
        });
    }
};

// @desc    Get all certificates
// @route   GET /api/admin/certificates
// @access  Private (Admin)
exports.getAllCertificates = async (req, res) => {
    try {
        const { type } = req.query; // 'generated' or 'uploaded'

        const students = await User.find({ role: 'student' }).select('name email certificates');

        let allCertificates = [];

        students.forEach(student => {
            student.certificates.forEach(cert => {
                if (!type || cert.type === type) {
                    allCertificates.push({
                        certificateId: cert._id,
                        studentId: student._id,
                        studentName: student.name,
                        studentEmail: student.email,
                        type: cert.type,
                        domain: cert.domain,
                        fileUrl: cert.fileUrl,
                        difficulty: cert.difficulty || 'medium', // Include difficulty
                        dateIssued: cert.dateIssued
                    });
                }
            });
        });

        res.status(200).json({
            success: true,
            count: allCertificates.length,
            certificates: allCertificates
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

// @desc    Get all domains
// @route   GET /api/admin/domains
// @access  Private (Admin)
exports.getAllDomains = async (req, res) => {
    try {
        const domains = await Domain.find();
        res.status(200).json({
            success: true,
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

// @desc    Create domain
// @route   POST /api/admin/domains
// @access  Private (Admin)
exports.createDomain = async (req, res) => {
    try {
        const domain = await Domain.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Domain created successfully',
            domain
        });
    } catch (error) {
        console.error('Create domain error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating domain',
            error: error.message
        });
    }
};

// @desc    Update domain
// @route   PUT /api/admin/domains/:id
// @access  Private (Admin)
exports.updateDomain = async (req, res) => {
    try {
        const domain = await Domain.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!domain) {
            return res.status(404).json({
                success: false,
                message: 'Domain not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Domain updated successfully',
            domain
        });
    } catch (error) {
        console.error('Update domain error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating domain',
            error: error.message
        });
    }
};

// @desc    Delete domain
// @route   DELETE /api/admin/domains/:id
// @access  Private (Admin)
exports.deleteDomain = async (req, res) => {
    try {
        const domain = await Domain.findByIdAndDelete(req.params.id);

        if (!domain) {
            return res.status(404).json({
                success: false,
                message: 'Domain not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Domain deleted successfully'
        });
    } catch (error) {
        console.error('Delete domain error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting domain',
            error: error.message
        });
    }
};

// @desc    Import questions from Word document
// @route   POST /api/admin/domains/:id/import
// @access  Private (Admin)
exports.importDomainQuestions = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload a document (.docx, .doc, .pdf, or .txt)'
            });
        }

        let text = '';

        // Handle different file types
        if (req.file.mimetype === 'text/plain' || req.file.originalname.endsWith('.txt')) {
            text = req.file.buffer.toString('utf-8');
        } else if (req.file.mimetype === 'application/pdf' || req.file.originalname.endsWith('.pdf')) {
            // Handle PDF files
            const pdfParse = require('pdf-parse');
            try {
                const data = await pdfParse(req.file.buffer);
                text = data.text;
            } catch (pdfError) {
                console.error('PDF parsing error:', pdfError);
                return res.status(400).json({
                    success: false,
                    message: 'Failed to parse PDF file. Please ensure the PDF contains extractable text.'
                });
            }
        } else {
            // Default to DOCX/DOC (Mammoth)
            const mammoth = require('mammoth');
            const result = await mammoth.extractRawText({ buffer: req.file.buffer });
            text = result.value;
            // const messages = result.messages; // Any warnings
        }

        if (!text) {
            return res.status(400).json({
                success: false,
                message: 'Could not extract text from document'
            });
        }

        const domain = await Domain.findById(req.params.id);
        if (!domain) {
            return res.status(404).json({
                success: false,
                message: 'Domain not found'
            });
        }

        // Parse Text
        // Normalize text: replace multiple newlines with single, normalize spaces
        const lines = text.split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0);

        let currentSection = null;
        let mcqs = [];
        let programming = [];
        let currentItem = {};

        // Regex patterns for flexible matching (case insensitive)
        const patterns = {
            mcqSection: /^\[MCQ\]/i,
            codeSection: /^\[CODE\]/i,
            dsSection: /^\[DS\]|^\[Data Structure\]/i,
            oopSection: /^\[OOP\]/i,
            questionStart: /^(Question|Q)[\s\d]*[:.-]/i,
            optionStart: /^Option\s*[A-Z0-9]*[:.-]/i,
            answerStart: /^Answer[\s]*[:.-]/i,
            titleStart: /^Title[\s]*[:.-]/i,
            descStart: /^Description[\s]*[:.-]/i,
            diffStart: /^Difficulty[\s]*[:.-]/i,
            inputStart: /^Input[\s]*[:.-]/i,
            outputStart: /^Output[\s]*[:.-]/i
        };

        // Determine supported languages based on domain name
        let domainLanguages = ['javascript', 'python', 'java', 'cpp']; // Default to all if unknown
        const domainName = domain.name.toLowerCase();

        if (domainName.includes('python')) domainLanguages = ['python'];
        else if (domainName.includes('java') && !domainName.includes('script')) domainLanguages = ['java'];
        else if (domainName.includes('cpp') || domainName.includes('c++')) domainLanguages = ['cpp'];
        else if (domainName.includes('javascript') || domainName.includes('js')) domainLanguages = ['javascript'];
        else if (domainName.includes('c#') || domainName.includes('csharp')) domainLanguages = ['csharp'];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];

            if (patterns.mcqSection.test(line)) {
                currentSection = 'MCQ';
                // Push previous item if exists
                if (currentItem.question) {
                    if (programming.includes(currentItem)) { /* already pushed */ }
                    else if (mcqs.includes(currentItem)) { /* already pushed */ }
                    else if (currentItem.type === 'CODE') programming.push(currentItem);
                    else mcqs.push(currentItem);
                }
                currentItem = {};
                continue;
            } else if (patterns.codeSection.test(line)) {
                currentSection = 'CODE';
                currentCategory = 'General';
                if (currentItem.question) {
                    if (programming.includes(currentItem)) { /* already pushed */ }
                    else if (mcqs.includes(currentItem)) { /* already pushed */ }
                    else if (currentItem.type === 'MCQ') mcqs.push(currentItem);
                    else programming.push(currentItem);
                }
                currentItem = {};
                continue;
            } else if (patterns.dsSection.test(line)) {
                currentSection = 'CODE';
                currentCategory = 'DS';
                if (currentItem.question) {
                    if (programming.includes(currentItem)) { /* already pushed */ }
                    else if (mcqs.includes(currentItem)) { /* already pushed */ }
                    else if (currentItem.type === 'MCQ') mcqs.push(currentItem);
                    else programming.push(currentItem);
                }
                currentItem = {};
                continue;
            } else if (patterns.oopSection.test(line)) {
                currentSection = 'CODE';
                currentCategory = 'OOP';
                if (currentItem.question) {
                    if (programming.includes(currentItem)) { /* already pushed */ }
                    else if (mcqs.includes(currentItem)) { /* already pushed */ }
                    else if (currentItem.type === 'MCQ') mcqs.push(currentItem);
                    else programming.push(currentItem);
                }
                currentItem = {};
                continue;
            }

            if (currentSection === 'MCQ') {
                if (patterns.questionStart.test(line)) {
                    if (currentItem.question) mcqs.push(currentItem);
                    currentItem = {
                        question: line.replace(patterns.questionStart, '').trim(),
                        options: [],
                        type: 'MCQ'
                    };
                } else if (patterns.optionStart.test(line)) {
                    const opt = line.replace(patterns.optionStart, '').trim();
                    if (currentItem.options) currentItem.options.push(opt);
                } else if (patterns.answerStart.test(line)) {
                    const ans = line.replace(patterns.answerStart, '').trim().toUpperCase();
                    // Convert A,B,C,D or 1,2,3,4 to 0,1,2,3
                    const map = { 'A': 0, 'B': 1, 'C': 2, 'D': 3, '1': 0, '2': 1, '3': 2, '4': 3 };
                    // If answer is full text, try to find it in options
                    let index = map[ans.charAt(0)];
                    if (index === undefined && currentItem.options) {
                        index = currentItem.options.findIndex(o => o.trim().toUpperCase() === ans);
                    }
                    currentItem.correctAnswer = index !== -1 && index !== undefined ? index : 0;
                }
            } else if (currentSection === 'CODE') {
                if (patterns.titleStart.test(line)) {
                    if (currentItem.question) programming.push(currentItem);
                    currentItem = {
                        question: line.replace(patterns.titleStart, '').trim(),
                        supportedLanguages: domainLanguages,
                        testCases: [],
                        type: 'CODE',
                        category: currentCategory
                    };
                } else if (patterns.descStart.test(line)) {
                    currentItem.description = line.replace(patterns.descStart, '').trim();
                } else if (patterns.diffStart.test(line)) {
                    currentItem.difficulty = line.replace(patterns.diffStart, '').trim().toLowerCase();
                } else if (patterns.inputStart.test(line)) {
                    const input = line.replace(patterns.inputStart, '').trim();
                    // Look ahead for output
                    let output = '';
                    if (i + 1 < lines.length && patterns.outputStart.test(lines[i + 1])) {
                        output = lines[i + 1].replace(patterns.outputStart, '').trim();
                        i++; // Skip output line
                    }
                    if (currentItem.testCases) {
                        currentItem.testCases.push({ input, expectedOutput: output });
                    }
                }
            }
        }
        // Push last item
        if (currentItem.question) {
            if (currentSection === 'MCQ') mcqs.push(currentItem);
            else if (currentSection === 'CODE') programming.push(currentItem);
        }

        // Clean up objects before saving (remove temporary type field, ensure required fields)
        mcqs = mcqs.map(q => ({
            question: q.question,
            options: q.options || [],
            correctAnswer: q.correctAnswer || 0
        })).filter(q => q.question && q.options.length > 0);

        programming = programming.map(p => ({
            question: p.question,
            description: p.description || p.question,
            difficulty: p.difficulty || 'medium',
            supportedLanguages: p.supportedLanguages,
            testCases: p.testCases || [],
            category: p.category || 'General'
        })).filter(p => p.question);

        // Update Domain
        if (mcqs.length > 0) domain.mcqQuestions.push(...mcqs);
        if (programming.length > 0) domain.programmingQuestions.push(...programming);

        await domain.save();

        res.status(200).json({
            success: true,
            message: `Imported ${mcqs.length} MCQs and ${programming.length} Coding questions`,
            mcqsCount: mcqs.length,
            programmingCount: programming.length,
            savedDomain: domain.name
        });

    } catch (error) {
        console.error('Import error:', error);
        res.status(500).json({
            success: false,
            message: 'Error importing questions',
            error: error.message
        });
    }
};

// @desc    Download/View student certificate
// @route   GET /api/admin/certificates/download/:studentId/:certificateId
// @access  Private (Admin)
exports.downloadCertificate = async (req, res) => {
    try {
        const user = await User.findById(req.params.studentId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const certificate = user.certificates.id(req.params.certificateId);
        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        const path = require('path');
        const fs = require('fs');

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
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `inline; filename="${certificate.fileUrl}"`);
            res.sendFile(filePath);
        } else {
            res.download(filePath);
        }
    } catch (error) {
        console.error('Admin download certificate error:', error);
        res.status(500).json({
            success: false,
            message: 'Error downloading certificate',
            error: error.message
        });
    }
};

// @desc    Delete student certificate
// @route   DELETE /api/admin/certificates/:studentId/:certificateId
// @access  Private (Admin)
exports.deleteCertificate = async (req, res) => {
    try {
        const user = await User.findById(req.params.studentId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Student not found'
            });
        }

        const certificate = user.certificates.id(req.params.certificateId);
        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        // Delete the file from filesystem
        const path = require('path');
        const fs = require('fs');

        const uploadPath = certificate.type === 'generated'
            ? process.env.UPLOAD_PATH_CERTIFICATES || 'uploads/certificates'
            : process.env.UPLOAD_PATH_USER_CERTIFICATES || 'uploads/user-certificates';


        const filePath = path.join(path.resolve(__dirname, '..'), uploadPath, certificate.fileUrl);

        if (fs.existsSync(filePath)) {
            try {
                fs.unlinkSync(filePath);
            } catch (fsError) {
                console.error(`Failed to delete certificate file at ${filePath}:`, fsError);
                // Continue with DB deletion even if file deletion fails
            }
        }

        // Remove from user certificates array
        user.certificates.pull(req.params.certificateId);
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Certificate deleted successfully'
        });
    } catch (error) {
        console.error('Admin delete certificate error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting certificate',
            error: error.message
        });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        const totalStudents = await User.countDocuments({ role: 'student' });
        const students = await User.find({ role: 'student' });

        const totalTests = students.reduce((sum, student) => sum + student.testResults.length, 0);
        const totalCertificates = students.reduce((sum, student) => sum + student.certificates.length, 0);

        // Recent activity (last 10 test submissions)
        const allTests = [];
        students.forEach(student => {
            student.testResults.forEach(test => {
                allTests.push({
                    studentName: student.name,
                    domain: test.domain,
                    score: test.score,
                    totalQuestions: test.totalQuestions,
                    passed: test.passed,
                    dateCompleted: test.dateCompleted
                });
            });
        });

        allTests.sort((a, b) => new Date(b.dateCompleted) - new Date(a.dateCompleted));
        const recentActivity = allTests.slice(0, 10);

        res.status(200).json({
            success: true,
            stats: {
                totalStudents,
                totalTests,
                totalCertificates,
                recentActivity
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard statistics',
            error: error.message
        });
    }
};
