"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCertificatePDF = generateCertificatePDF;
exports.generateCertificateVerificationLink = generateCertificateVerificationLink;
exports.generateUniqueCode = generateUniqueCode;
exports.calculatePassingScore = calculatePassingScore;
const pdfkit_1 = __importDefault(require("pdfkit"));
const qrcode_1 = __importDefault(require("qrcode"));
async function generateCertificatePDF(data) {
    return new Promise(async (resolve, reject) => {
        try {
            const doc = new pdfkit_1.default({
                size: 'A4',
                layout: 'landscape',
            });
            const chunks = [];
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => resolve(Buffer.concat(chunks)));
            doc.on('error', reject);
            // Background color
            doc.rect(0, 0, doc.page.width, doc.page.height).fill('#f5f5f5');
            // Border
            doc
                .rect(40, 40, doc.page.width - 80, doc.page.height - 80)
                .strokeColor('#0066cc')
                .lineWidth(3)
                .stroke();
            // Company Logo
            if (data.companyLogo) {
                try {
                    doc.image(data.companyLogo, 60, 60, { width: 80 });
                }
                catch (e) {
                    // Logo not available, continue
                }
            }
            // Title
            doc
                .fontSize(42)
                .font('Helvetica-Bold')
                .fillColor('#0066cc')
                .text('Certificate of Completion', 0, 80, { align: 'center' });
            // Subtitle
            doc
                .fontSize(16)
                .font('Helvetica')
                .fillColor('#333')
                .text('This is to certify that', 0, 150, { align: 'center' });
            // Student Name
            doc
                .fontSize(28)
                .font('Helvetica-Bold')
                .fillColor('#0066cc')
                .text(data.studentName, 0, 180, { align: 'center' });
            // Has successfully completed
            doc
                .fontSize(16)
                .font('Helvetica')
                .fillColor('#333')
                .text('has successfully completed the course', 0, 230, { align: 'center' });
            // Course Name
            doc
                .fontSize(24)
                .font('Helvetica-Bold')
                .fillColor('#0066cc')
                .text(data.courseName, 0, 260, { align: 'center' });
            // Details
            const detailsY = 310;
            doc
                .fontSize(12)
                .font('Helvetica')
                .fillColor('#555')
                .text(`Completion Date: ${data.completionDate.toLocaleDateString()}`, 60, detailsY)
                .text(`Passing Score: ${data.passingScore}%`, 60, detailsY + 25)
                .text(`Certificate ID: ${data.certificateId}`, 60, detailsY + 50);
            // QR Code
            const qrImageData = await qrcode_1.default.toDataURL(data.qrCode, {
                errorCorrectionLevel: 'H',
                margin: 1,
                width: 150,
            });
            const qrBuffer = Buffer.from(qrImageData.split(',')[1], 'base64');
            doc.image(qrBuffer, doc.page.width - 200, 310, { width: 120 });
            // Signature line (placeholder)
            doc
                .fontSize(10)
                .font('Helvetica')
                .fillColor('#555')
                .text('_____________________', 60, doc.page.height - 120)
                .text('Course Administrator', 60, doc.page.height - 100);
            // Footer
            doc
                .fontSize(10)
                .fillColor('#999')
                .text('Verify Certificate: https://agilisium.com/verify/' + data.certificateId, 0, doc.page.height - 30, {
                align: 'center',
            });
            doc.end();
        }
        catch (error) {
            reject(error);
        }
    });
}
function generateCertificateVerificationLink(certificateId) {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    return `${baseUrl}/verify-certificate/${certificateId}`;
}
function generateUniqueCode() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `CERT-${timestamp}-${random}`;
}
function calculatePassingScore(marks, percentage) {
    return Math.ceil((marks * percentage) / 100);
}
