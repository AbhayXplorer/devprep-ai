import Interview from '../models/Interview.js';
import { aiService } from '../services/aiService.js';

// @desc    Start new mock interview session
// @route   POST /api/interviews/start
export const startInterview = async (req, res) => {
  const { jobRole, difficulty } = req.body;
  const userId = req.user._id || req.user.id;

  try {
    if (!jobRole || !difficulty) {
      return res.status(400).json({ message: 'Role and difficulty are required' });
    }

    console.log(`Starting new interview session: ${jobRole} (${difficulty})`);
    
    // Generate initial greeting + opening question
    const openingQuestionText = await aiService.generateInterviewTurn(jobRole, difficulty, []);
    const initialMessage = {
      role: 'interviewer',
      content: openingQuestionText,
      timestamp: new Date()
    };

    let interview;
    try {
      interview = await Interview.create({
        userId,
        jobRole,
        difficulty,
        chatHistory: [initialMessage]
      });
    } catch (dbErr) {
      console.warn('DB create skipped (MongoDB might be offline):', dbErr.message);
      // Demo in-memory session
      interview = {
        _id: 'temp_interview_' + Date.now(),
        userId,
        jobRole,
        difficulty,
        status: 'ongoing',
        chatHistory: [initialMessage],
        createdAt: new Date()
      };
    }

    res.status(201).json(interview);
  } catch (error) {
    console.error('Start interview error:', error);
    res.status(500).json({ message: error.message || 'Failed to start interview' });
  }
};

// @desc    Send candidate message and get interviewer response
// @route   POST /api/interviews/:id/message
export const addMessage = async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;

  try {
    if (!content) {
      return res.status(400).json({ message: 'Content cannot be empty' });
    }

    let interview;
    let isMock = false;

    try {
      interview = await Interview.findById(id);
    } catch (e) {
      // In case we are using the demo session ID
      if (id.startsWith('temp_interview_')) {
        isMock = true;
      }
    }

    // Fallback if not in database
    if (!interview && !isMock) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    const candidateMsg = { role: 'candidate', content, timestamp: new Date() };

    let currentHistory = [];
    if (isMock) {
      // Decode mock interview history if we pass it back in the request body as dynamic fallback,
      // or just assume a simple structure. Let's support passing the chatHistory directly in the body
      // for seamless mock operation.
      currentHistory = req.body.chatHistory || [];
      currentHistory.push(candidateMsg);
    } else {
      interview.chatHistory.push(candidateMsg);
      currentHistory = interview.chatHistory;
    }

    // Generate interviewer's follow-up question
    const aiResponseText = await aiService.generateInterviewTurn(
      isMock ? req.body.jobRole : interview.jobRole,
      isMock ? req.body.difficulty : interview.difficulty,
      currentHistory
    );

    const interviewerMsg = { role: 'interviewer', content: aiResponseText, timestamp: new Date() };
    
    if (isMock) {
      currentHistory.push(interviewerMsg);
      return res.json({
        _id: id,
        chatHistory: currentHistory,
        status: 'ongoing'
      });
    }

    interview.chatHistory.push(interviewerMsg);
    await interview.save();
    res.json(interview);

  } catch (error) {
    console.error('Add message error:', error);
    res.status(500).json({ message: error.message || 'Failed to send message' });
  }
};

// @desc    End interview and generate feedback
// @route   POST /api/interviews/:id/end
export const endInterview = async (req, res) => {
  const { id } = req.params;

  try {
    let interview;
    let isMock = false;

    try {
      interview = await Interview.findById(id);
    } catch (e) {
      if (id.startsWith('temp_interview_')) {
        isMock = true;
      }
    }

    if (!interview && !isMock) {
      return res.status(404).json({ message: 'Interview not found' });
    }

    let chatHistory = [];
    let jobRole = '';
    let difficulty = '';

    if (isMock) {
      chatHistory = req.body.chatHistory || [];
      jobRole = req.body.jobRole;
      difficulty = req.body.difficulty;
    } else {
      chatHistory = interview.chatHistory;
      jobRole = interview.jobRole;
      difficulty = interview.difficulty;
    }

    console.log(`Generating final AI report for role: ${jobRole}`);
    const feedback = await aiService.generateInterviewFeedback(jobRole, difficulty, chatHistory);

    if (isMock) {
      return res.json({
        _id: id,
        jobRole,
        difficulty,
        chatHistory,
        status: 'completed',
        feedback,
        createdAt: new Date()
      });
    }

    interview.feedback = feedback;
    interview.status = 'completed';
    await interview.save();
    res.json(interview);

  } catch (error) {
    console.error('End interview error:', error);
    res.status(500).json({ message: error.message || 'Failed to analyze feedback' });
  }
};

// @desc    Get user's past interviews
// @route   GET /api/interviews
export const getInterviews = async (req, res) => {
  const userId = req.user._id || req.user.id;

  try {
    const interviews = await Interview.find({ userId }).sort({ createdAt: -1 });
    res.json(interviews);
  } catch (error) {
    console.warn('DB query failed (MongoDB might be offline):', error.message);
    res.json([]);
  }
};

// @desc    Get single interview session details
// @route   GET /api/interviews/:id
export const getInterview = async (req, res) => {
  const { id } = req.params;

  try {
    const interview = await Interview.findById(id);
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }
    res.json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
