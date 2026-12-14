import path from 'path';
import fs from 'fs';
import { prisma } from '../config/prisma.js';
import { config } from '../config/env.js';
import { verifyCaptchaSubmission } from '../services/captchaService.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitEnquiry(req, res, next) {
  try {
    const body = req.body || {};

    // Anti-spam CAPTCHA + honeypot check
    const captchaResult = await verifyCaptchaSubmission(body, req.ip);
    if (!captchaResult.ok) {
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      return res.status(400).json({ success: false, message: captchaResult.reason });
    }
    const name = String(body.name || '').trim();
    const company = String(body.company || '').trim();
    const workEmail = String(body.workEmail || body.email || '').trim().toLowerCase();
    const destinationCountry = String(body.destinationCountry || '').trim();
    const enquiryType = String(body.enquiryType || 'Export Quotation').trim();
    const message = String(body.message || '').trim();
    const landingPage = String(body.landingPage || '/contact/').trim().slice(0, 500);
    const sourcePage = body.sourcePage ? String(body.sourcePage).trim().slice(0, 500) : null;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Please enter your name.' });
    }
    if (!company) {
      return res.status(400).json({ success: false, message: 'Please enter your company or organisation name.' });
    }
    if (!workEmail || !EMAIL_REGEX.test(workEmail)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid work email address.' });
    }
    if (!destinationCountry) {
      return res.status(400).json({ success: false, message: 'Please select or enter the destination country.' });
    }
    if (!message || message.length < 5) {
      return res.status(400).json({ success: false, message: 'Please include brief details of your medicine or tender requirement.' });
    }

    const file = req.file || null;
    const enquiry = await prisma.enquiry.create({
      data: {
        name: name.slice(0, 180),
        company: company.slice(0, 200),
        workEmail: workEmail.slice(0, 200),
        destinationCountry: destinationCountry.slice(0, 120),
        enquiryType: enquiryType.slice(0, 120),
        message,
        landingPage,
        sourcePage,
        attachmentName: file ? file.originalname.slice(0, 255) : null,
        attachmentPath: file ? path.join('enquiries', file.filename) : null,
        attachmentMime: file ? file.mimetype : null,
        attachmentSize: file ? file.size : null,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you. Your enquiry has reached the Zeovus Health export team.',
      data: {
        id: enquiry.id,
        destinationCountry: enquiry.destinationCountry,
        enquiryType: enquiry.enquiryType,
        landingPage: enquiry.landingPage,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listEnquiries(req, res, next) {
  try {
    const status = req.query.status ? String(req.query.status).trim() : undefined;
    const country = req.query.country ? String(req.query.country).trim() : undefined;

    const where = {
      ...(status ? { status } : {}),
      ...(country ? { destinationCountry: { contains: country } } : {}),
    };

    const [enquiries, byLandingPage, byDestinationCountry, byEnquiryType] = await Promise.all([
      prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.enquiry.groupBy({
        by: ['landingPage'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
      prisma.enquiry.groupBy({
        by: ['destinationCountry'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
      prisma.enquiry.groupBy({
        by: ['enquiryType'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: enquiries,
      attribution: {
        byLandingPage: byLandingPage.map((r) => ({ landingPage: r.landingPage, count: r._count.id })),
        byDestinationCountry: byDestinationCountry.map((r) => ({ destinationCountry: r.destinationCountry, count: r._count.id })),
        byEnquiryType: byEnquiryType.map((r) => ({ enquiryType: r.enquiryType, count: r._count.id })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
    }

    const { status, internalNotes } = req.body || {};
    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(internalNotes !== undefined ? { internalNotes: String(internalNotes) } : {}),
      },
    });

    return res.status(200).json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
}

export async function downloadEnquiryAttachment(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
    }

    const enquiry = await prisma.enquiry.findUnique({ where: { id } });
    if (!enquiry || !enquiry.attachmentPath) {
      return res.status(404).json({ success: false, message: 'Attachment not found.' });
    }

    const resolved = path.resolve(config.uploadsDir, enquiry.attachmentPath);
    if (!resolved.startsWith(config.uploadsDir) || !fs.existsSync(resolved)) {
      return res.status(404).json({ success: false, message: 'Attachment file is missing on disk.' });
    }

    return res.download(resolved, enquiry.attachmentName || path.basename(resolved));
  } catch (err) {
    return next(err);
  }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ success: false, message: 'Invalid enquiry ID.' });
    }

    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    await prisma.enquiry.delete({ where: { id } });

    if (existing.attachmentPath) {
      const resolved = path.resolve(config.uploadsDir, existing.attachmentPath);
      if (resolved.startsWith(config.uploadsDir) && fs.existsSync(resolved)) {
        fs.unlink(resolved, () => {});
      }
    }

    return res.status(200).json({ success: true, message: 'Enquiry deleted.' });
  } catch (err) {
    return next(err);
  }
}
