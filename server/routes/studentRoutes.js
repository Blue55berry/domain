const express = require('express');
const router = express.Router();
const {
    getAllDomains,
    getDomainById,
    submitTest,
    getTestResults,
    uploadCertificate: uploadCertificateController,
    getMyCertificates,
    downloadCertificate,
    runCode
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadCertificate } = require('../middleware/uploadMiddleware');

// All routes are protected and for students
router.use(protect);
router.use(authorize('student'));

// Domain routes
router.get('/domains', getAllDomains);
router.get('/domains/:id', getDomainById);

// Test routes
router.post('/test/submit', submitTest);
router.post('/test/run-code', runCode);
router.get('/test/results', getTestResults);

// Certificate routes
router.post('/certificates/upload', uploadCertificate.single('certificate'), uploadCertificateController);
router.get('/certificates', getMyCertificates);
router.get('/certificates/download/:id', downloadCertificate);

module.exports = router;
