"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCertificateEmailTemplate = getCertificateEmailTemplate;
function getCertificateEmailTemplate(name, courseName, verificationCode) {
    return `
    <div style="font-family: sans-serif; padding: 24px; color: #1e293b; max-width: 600px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #4f46e5;">Credential Authorization Event Issued</h2>
      <p>Hello <strong>${name}</strong>,</p>
      <p>Congratulations. Your validation attempt scored passing metrics inside training stream: <strong>${courseName}</strong>.</p>
      <div style="background-color: #f8fafc; border: 1px dashed #cbd5e1; padding: 16px; border-radius: 8px; margin: 20px 0; font-family: monospace;">
        Verification Signature Identifier Token Key: <br/>
        <strong style="font-size: 16px; color: #0f172a; text-transform: uppercase;">${verificationCode}</strong>
      </div>
      <p style="font-size: 12px; color: #64748b;">This security tracking log signature node represents signed legal verification parameters of technical competency alignment at Agilisium.</p>
    </div>
  `;
}
