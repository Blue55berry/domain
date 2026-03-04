const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const ensureUploadDir = (dir) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
};

// Storage configuration for user-uploaded certificates
const certificateStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = process.env.UPLOAD_PATH_USER_CERTIFICATES || 'uploads/user-certificates';
        ensureUploadDir(uploadPath);
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'cert-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only PDF, JPG, JPEG, and PNG files are allowed'));
    }
};

// Upload middleware
const uploadCertificate = multer({
    storage: certificateStorage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: fileFilter
});

// Storage for document uploads
const documentStorage = multer.memoryStorage(); // Store in memory for immediate parsing

const documentFilter = (req, file, cb) => {
    const allowedTypes = /docx|doc|pdf|txt/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        file.mimetype === 'application/msword' ||
        file.mimetype === 'application/pdf' ||
        file.mimetype === 'text/plain';

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only Word documents (.docx, .doc), PDF files (.pdf), and Text files (.txt) are allowed'));
    }
};

const uploadDocument = multer({
    storage: documentStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: documentFilter
});

module.exports = {
    uploadCertificate,
    uploadDocument
};
