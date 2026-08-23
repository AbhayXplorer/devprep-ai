import Resume from '../models/Resume.js';
import { aiService } from '../services/aiService.js';

// @desc    Analyze resume text against job description
// @route   POST /api/resumes/analyze
export const optimizeResume = async (req, res) => {
  const { resumeText, targetJobDescription } = req.body;
  const userId = req.user._id || req.user.id;

  try {
    if (!resumeText || !targetJobDescription) {
      return res.status(400).json({ message: 'Missing resume text or job description' });
    }

    console.log(`Starting AI ATS analysis for user ${userId}...`);
    const analysis = await aiService.analyzeResume(resumeText, targetJobDescription);

    let savedResume;
    try {
      savedResume = await Resume.create({
        userId,
        resumeText,
        targetJobDescription,
        atsScore: analysis.atsScore,
        analysis
      });
    } catch (dbErr) {
      console.warn('DB Save skipped (MongoDB might be offline):', dbErr.message);
      // Demo fallback: Return unsaved analysis structure directly so presentation runs anyway
      savedResume = {
        _id: 'temp_resume_id_' + Date.now(),
        userId,
        resumeText,
        targetJobDescription,
        atsScore: analysis.atsScore,
        analysis,
        createdAt: new Date()
      };
    }

    res.status(200).json(savedResume);
  } catch (error) {
    console.error('Resume optimization error:', error);
    res.status(500).json({ message: error.message || 'Error parsing resume with AI' });
  }
};

// @desc    Get user's resume history
// @route   GET /api/resumes
export const getResumes = async (req, res) => {
  const userId = req.user._id || req.user.id;

  try {
    const resumes = await Resume.find({ userId }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (error) {
    // If DB is offline, return empty list rather than crashing
    console.warn('DB retrieve failed (MongoDB might be offline):', error.message);
    res.json([]);
  }
};
