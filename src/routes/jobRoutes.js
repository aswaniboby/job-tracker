const express = require('express');
const prisma = require('../db');
const { authenticate, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/jobs - Public: View all jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await prisma.job.findMany({
      include: { recruiter: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// POST /api/jobs - Recruiter Only: Create a job
router.post('/', authenticate, authorizeRole('RECRUITER'), async (req, res) => {
  try {
    const { title, company, location, description } = req.body;
    const job = await prisma.job.create({
      data: {
        title,
        company,
        location,
        description,
        recruiterId: req.user.id
      }
    });
    res.status(201).json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// DELETE /api/jobs/:id - Recruiter Only: Delete own job
router.delete('/:id', authenticate, authorizeRole('RECRUITER'), async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const job = await prisma.job.findUnique({ where: { id: jobId } });

    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (job.recruiterId !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own jobs' });
    }

    await prisma.job.delete({ where: { id: jobId } });
    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete job' });
  }
});

module.exports = router;