const express = require('express');
const router = express.Router();
const {
    getAllStudents,
    getStudentById,
    getRankings,
    getDomainStats,
    getAllCertificates,
    getAllDomains,
    createDomain,
    updateDomain,
    deleteDomain,
    importDomainQuestions,
    downloadCertificate,
    deleteCertificate,
    getDashboardStats
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadDocument } = require('../middleware/uploadMiddleware');

// All routes are protected and for admins
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Student management
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);

// Rankings and statistics
router.get('/rankings', getRankings);
router.get('/domain-stats', getDomainStats);

// Certificate management
router.get('/certificates', getAllCertificates);

// Domain management
router.get('/domains', getAllDomains);
router.post('/domains', createDomain);
router.put('/domains/:id', updateDomain);
router.delete('/domains/:id', deleteDomain);
router.post('/domains/:id/import', uploadDocument.single('file'), importDomainQuestions);
router.get('/certificates/download/:studentId/:certificateId', downloadCertificate);
router.delete('/certificates/:studentId/:certificateId', deleteCertificate);

module.exports = router;
