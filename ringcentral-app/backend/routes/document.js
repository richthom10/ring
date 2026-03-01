import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { generatePersonalizedPDF } from '../services/pdfGenerator.js';
import { getPresignedDocumentUrl } from '../services/r2.js';

const router = express.Router();

/**
 * GET /api/document/generate
 * Dynamically generates a personalized PDF with the user's email embedded as a clickable link.
 * Streams PDF directly to the client.
 * Protected: requires JWT
 */
router.get('/generate', requireAuth, async (req, res) => {
  try {
    const { email } = req.user; // decoded from JWT middleware
    const pdfBuffer = await generatePersonalizedPDF(email);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="voicemail-document.pdf"`,
      'Content-Length': pdfBuffer.length,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });

    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate document. Please try again.' });
  }
});

/**
 * GET /api/document/url
 * Returns a presigned URL for a static PDF stored in R2.
 * Kept for backwards compatibility.
 * Protected: requires JWT
 */
router.get('/url', requireAuth, async (req, res) => {
  try {
    const key = process.env.PDF_DOCUMENT_KEY || 'document.pdf';
    const url = await getPresignedDocumentUrl(key);
    return res.json({ success: true, url, expiresIn: 3600, filename: key.split('/').pop() });
  } catch (error) {
    console.error('Get document URL error:', error);
    return res.status(500).json({ error: 'Failed to retrieve document. Please try again.' });
  }
});

export default router;
