const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

/**
 * Generate certificate PDF
 * @param {object} certificateData - Data for certificate generation
 * @returns {Promise<string>} File path of generated certificate
 */
exports.generateCertificate = async (certificateData) => {
    const { studentName, domain, score, totalQuestions, dateCompleted, difficulty } = certificateData;

    try {
        // Generate unique certificate ID
        const certificateId = uuidv4();
        const fileName = `certificate_${certificateId}.pdf`;
        const uploadPath = process.env.UPLOAD_PATH_CERTIFICATES || 'uploads/certificates';

        // Ensure directory exists
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        const filePath = path.join(uploadPath, fileName);

        // Create PDF document
        const doc = new PDFDocument({
            size: 'A4',
            layout: 'landscape',
            margins: { top: 50, bottom: 50, left: 72, right: 72 }
        });

        // Pipe to file
        // ... (existing code setups) ...

        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // -- Certificate Content --

        // Background
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#f8fafc');

        // Border
        doc.lineWidth(20)
            .strokeColor('#1e293b')
            .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
            .stroke();

        doc.lineWidth(5)
            .strokeColor('#3b82f6')
            .rect(35, 35, doc.page.width - 70, doc.page.height - 70)
            .stroke();

        // Header
        doc.fontSize(40)
            .fillColor('#1e293b')
            .font('Helvetica-Bold')
            .text('CERTIFICATE OF ACHIEVEMENT', 0, 100, { align: 'center' });

        doc.fontSize(16)
            .font('Helvetica')
            .fillColor('#64748b')
            .text('This key certifies that', 0, 160, { align: 'center' });

        // Name
        doc.fontSize(36)
            .fillColor('#3b82f6')
            .font('Helvetica-Bold')
            .text(studentName, 0, 190, { align: 'center' });

        doc.fontSize(16)
            .fillColor('#64748b')
            .font('Helvetica')
            .text('has successfully completed the assessment for', 0, 260, { align: 'center' });

        // Domain
        doc.fontSize(28)
            .fillColor('#1e293b')
            .font('Helvetica-Bold')
            .text(domain, 0, 300, { align: 'center' });

        // Add difficulty level
        let difficultyText = '(Medium Level)';
        if (difficulty) {
            if (difficulty === 'mastery') {
                difficultyText = '(Domain Mastery)';
            } else {
                difficultyText = `(${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Level)`;
            }
        }

        doc.fontSize(18)
            .fillColor('#475569')
            .font('Helvetica-Bold')
            .text(difficultyText, 0, 350, { align: 'center' });

        // Score
        const percentage = ((score / totalQuestions) * 100).toFixed(1);
        doc.fontSize(18)
            .fillColor('#0F172A') // Fixed color to match previous consistent style or updated one
            .font('Helvetica')
            .text(`Score Achieved: ${percentage}%`, 0, 390, { align: 'center' });

        // Footer
        doc.fontSize(12)
            .fillColor('#94a3b8')
            .text(`Date: ${new Date(dateCompleted).toLocaleDateString()}`, 60, 500);

        doc.fontSize(12)
            .fillColor('#94a3b8')
            .text(`ID: ${certificateId}`, 0, 500, { align: 'right' }); // Right aligned generally

        doc.text(`ID: ${certificateId}`, doc.page.width - 250, 500); // Specific positioning

        doc.end();

        return new Promise((resolve, reject) => {
            stream.on('finish', () => {
                console.log('Certificate generated at:', filePath);
                resolve({
                    filePath: fileName,
                    certificateId: certificateId
                });
            });
            stream.on('error', (err) => {
                console.error('Stream error:', err);
                reject(err);
            });
        });
    } catch (error) {
        console.error('Generate Certificate Error:', error);
        throw error;
    }
};
