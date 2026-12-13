const express = require('express');
const prisma = require('../db');
const { authenticate, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/applications - Applicant Only: Apply to a job
router.post('/', authenticate, authorizeRole('APPLICANT'), async (req, res) => {
  try {
    const { jobId, coverNote } = req.body;
    const application = await prisma.application.create({
      data: {
        jobId: parseInt(jobId),
        applicantId: req.user.id,
        coverNote
      }
    });
    res.status(201).json(application);
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(400).json({ error: 'You have already applied to this job.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to submit application' });
  }
});

// GET /api/applications/my - Role-Specific Dashboard Data
router.get('/my', authenticate, async (req, res) => {
  try {
    if (req.user.role === 'APPLICANT') {
      const apps = await prisma.application.findMany({
        where: { applicantId: req.user.id },
        include: { job: true },
        orderBy: { createdAt: 'desc' }
      });
      return res.json(apps);
    } else {
      const apps = await prisma.application.findMany({
        where: { job: { recruiterId: req.user.id } },
        include: {
          job: { select: { title: true, company: true } },
          applicant: { select: { name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' }
      });
      return res.json(apps);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// PATCH /api/applications/:id/status - Recruiter Only: Update status
router.patch('/:id/status', authenticate, authorizeRole('RECRUITER'), async (req, res) => {
  try {
    const appId = parseInt(req.params.id);
    const { status } = req.body;

    const application = await prisma.application.findUnique({
      where: { id: appId },
      include: { job: true }
    });

    if (!application) return res.status(404).json({ error: 'Application not found' });
    if (application.job.recruiterId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to update this application' });
    }

    const updated = await prisma.application.update({
      where: { id: appId },
      data: { status }
    });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

module.exports = router;