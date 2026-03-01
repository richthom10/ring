import PDFDocument from 'pdfkit';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Generate a personalized PDF with the user's email embedded as a clickable link.
 * Returns a Buffer.
 */
export function generatePersonalizedPDF(email) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 60,
      info: {
        Title: 'RingCentral Secure Voicemail Document',
        Author: 'RingCentral',
        Subject: `Voicemail document for ${email}`,
      },
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const PAGE_W = doc.page.width - 120; // usable width
    const BRAND_ORANGE = '#FF6D00';
    const BRAND_BLUE = '#1565C0';
    const LIGHT_BLUE = '#EFF6FF';
    const DARK = '#111827';
    const MUTED = '#6B7280';
    const BORDER = '#E5E7EB';
    const SUCCESS_GREEN = '#16A34A';

    // ─── Header Bar ───────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 72).fill('#FFFFFF');
    doc.rect(0, 72, doc.page.width, 2).fill(BORDER);

    // Logo
    doc.fontSize(22).font('Helvetica-Bold');
    doc.fillColor(BRAND_ORANGE).text('Ring', 60, 24, { continued: true });
    doc.fillColor(BRAND_BLUE).text('Central');

    // Right side — document label
    doc.fontSize(10).font('Helvetica').fillColor(MUTED);
    doc.text('SECURE VOICEMAIL DOCUMENT', 0, 30, { align: 'right' });

    // ─── Shield / Hero Area ───────────────────────────────────────
    const heroY = 110;
    // Blue badge background
    doc.roundedRect(60, heroY, PAGE_W, 130, 12).fill(LIGHT_BLUE);

    // Shield icon (drawn manually)
    const shieldX = doc.page.width / 2;
    const shieldY = heroY + 28;
    doc.save();
    doc.fillColor(BRAND_BLUE).opacity(0.15);
    doc.circle(shieldX, shieldY + 18, 30).fill();
    doc.opacity(1);
    // Shield path approximation
    doc.fillColor(BRAND_BLUE);
    doc.roundedRect(shieldX - 14, shieldY + 4, 28, 30, 4).fill();
    doc.fillColor('#FFFFFF');
    doc.fontSize(16).text('✓', shieldX - 8, shieldY + 14);
    doc.restore();

    doc.fillColor(DARK).fontSize(20).font('Helvetica-Bold');
    doc.text('Security Verification Complete', 60, heroY + 74, { width: PAGE_W, align: 'center' });

    doc.fillColor(MUTED).fontSize(11).font('Helvetica');
    doc.text('Your identity has been verified. This document is personalized for you.', 60, heroY + 102, {
      width: PAGE_W,
      align: 'center',
    });

    // ─── Personalized Email Banner ─────────────────────────────────
    const bannerY = heroY + 160;
    doc.roundedRect(60, bannerY, PAGE_W, 56, 8).fill('#F0FDF4');
    doc.roundedRect(60, bannerY, 4, 56, 0).fill(SUCCESS_GREEN); // left accent bar

    doc.fillColor(SUCCESS_GREEN).fontSize(9).font('Helvetica-Bold');
    doc.text('AUTHENTICATED USER', 80, bannerY + 10, { characterSpacing: 0.8 });

    doc.fillColor(DARK).fontSize(13).font('Helvetica-Bold');
    doc.text(email, 80, bannerY + 26);

    // ─── Divider ───────────────────────────────────────────────────
    const divY = bannerY + 80;
    doc.rect(60, divY, PAGE_W, 1).fill(BORDER);

    // ─── Body Content ──────────────────────────────────────────────
    const bodyY = divY + 28;

    doc.fillColor(DARK).fontSize(15).font('Helvetica-Bold');
    doc.text('Your Voicemail Document', 60, bodyY);

    doc.fillColor(MUTED).fontSize(11).font('Helvetica').lineGap(4);
    doc.text(
      'You have received a secure voicemail notification. Please review the details below and confirm your access by clicking the personalized link.',
      60,
      bodyY + 28,
      { width: PAGE_W }
    );

    // Info table
    const tableY = bodyY + 88;
    const rows = [
      ['Document Type', 'Secure Voicemail Notification'],
      ['Recipient', email],
      ['Access Level', 'Authenticated — Email Verified'],
      ['Encryption', '256-bit SSL'],
      ['Expires', new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })],
    ];

    rows.forEach(([label, value], i) => {
      const rowY = tableY + i * 36;
      const bg = i % 2 === 0 ? '#F9FAFB' : '#FFFFFF';
      doc.roundedRect(60, rowY, PAGE_W, 34, 4).fill(bg);
      doc.fillColor(MUTED).fontSize(9).font('Helvetica-Bold');
      doc.text(label.toUpperCase(), 76, rowY + 6, { characterSpacing: 0.5 });
      doc.fillColor(DARK).fontSize(11).font('Helvetica');
      doc.text(value, 76, rowY + 18);
    });

    // ─── CTA Button ────────────────────────────────────────────────
    const ctaY = tableY + rows.length * 36 + 36;
    const baseUrl = process.env.PDF_LINK_URL || process.env.FRONTEND_URL || 'https://yourportal.com';
    const personalizedUrl = `${baseUrl}?email=${encodeURIComponent(email)}&source=pdf&t=${Date.now()}`;

    // Button bg
    doc.roundedRect(60, ctaY, PAGE_W, 52, 10).fill(BRAND_BLUE);

    // Button text + link
    doc.fillColor('#FFFFFF').fontSize(14).font('Helvetica-Bold');
    doc.text('🔒  Confirm Your Access →', 60, ctaY + 18, {
      width: PAGE_W,
      align: 'center',
      link: personalizedUrl,
    });

    // URL shown below button
    doc.fillColor(BRAND_BLUE).fontSize(9).font('Helvetica');
    doc.text(personalizedUrl, 60, ctaY + 62, {
      width: PAGE_W,
      align: 'center',
      link: personalizedUrl,
      underline: true,
    });

    // ─── Security Notice ───────────────────────────────────────────
    const noticeY = ctaY + 96;
    doc.roundedRect(60, noticeY, PAGE_W, 64, 8).fill('#FFF7ED');
    doc.roundedRect(60, noticeY, 4, 64, 0).fill(BRAND_ORANGE);

    doc.fillColor(BRAND_ORANGE).fontSize(9).font('Helvetica-Bold');
    doc.text('SECURITY NOTICE', 80, noticeY + 10, { characterSpacing: 0.8 });

    doc.fillColor('#92400E').fontSize(10).font('Helvetica');
    doc.text(
      'This document is personalized for ' + email + ' only. Do not share this document or its links with anyone. RingCentral will never ask for your password.',
      80,
      noticeY + 26,
      { width: PAGE_W - 40 }
    );

    // ─── Footer ────────────────────────────────────────────────────
    const footerY = doc.page.height - 60;
    doc.rect(0, footerY - 12, doc.page.width, 1).fill(BORDER);

    doc.fillColor(MUTED).fontSize(9).font('Helvetica');
    doc.text('Protected by industry-standard 256-bit SSL encryption.', 60, footerY, { width: PAGE_W, align: 'center' });
    doc.text('© 2024 RingCentral, Inc. · Privacy · Terms · Help', 60, footerY + 14, {
      width: PAGE_W,
      align: 'center',
    });

    // Page number
    doc.text(`Page 1 of 1`, 0, footerY, { align: 'right' });

    doc.end();
  });
}
