import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

/**
 * Call Gemini API with JSON output mode
 */
async function callGemini(prompt, jsonMode = true) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('API_KEY_MISSING');
  }

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt }
        ]
      }
    ]
  };

  if (jsonMode) {
    payload.generationConfig = {
      responseMimeType: 'application/json'
    };
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textResponse) {
    throw new Error('No content returned from Gemini');
  }

  if (jsonMode) {
    try {
      return JSON.parse(textResponse);
    } catch (e) {
      console.error('Failed to parse Gemini JSON response:', textResponse);
      throw new Error('Invalid JSON returned by AI model');
    }
  }

  return textResponse;
}

/**
 * Mock generator for ATS Resume Analysis
 */
function getMockResumeAnalysis(resumeText, targetJob) {
  // Simple heuristics to make it look dynamic based on inputs
  const score = Math.floor(Math.random() * 20) + 65; // 65 to 85
  const hasReact = /react/i.test(resumeText);
  const hasNode = /node|express/i.test(resumeText);
  const hasMongo = /mongo/i.test(resumeText);
  const mentionsMern = /mern/i.test(targetJob);

  const missing = [];
  if (!hasReact && mentionsMern) missing.push('React.js');
  if (!hasNode) missing.push('Node.js / Express');
  if (!hasMongo) missing.push('MongoDB / Mongoose');
  if (!/typescript/i.test(resumeText)) missing.push('TypeScript');
  if (!/docker|kubernetes/i.test(resumeText)) missing.push('Docker Containerization');
  if (!/jest|mocha|cypress/i.test(resumeText)) missing.push('Unit/Integration Testing (Jest)');

  const gaps = [
    'System Architecture design representation',
    'Real-time WebSockets communication systems',
    'Performance profiling & caching using Redis'
  ];

  return {
    summary: `Your resume shows strong foundational software development experience. However, there are alignment gaps for the requested job profile. Focusing on core modern paradigms like cloud deployment, typescript, and API optimization will raise your profile rating.`,
    atsScore: score,
    scoreDetails: {
      keywordMatch: Math.floor(score * 0.9),
      formatting: Math.floor(score * 1.1) > 100 ? 95 : Math.floor(score * 1.1),
      impact: Math.floor(score * 0.95)
    },
    missingKeywords: missing.length > 0 ? missing : ['GraphQL', 'AWS Lambdas', 'Redis'],
    skillGaps: gaps.slice(0, Math.floor(Math.random() * 2) + 2),
    improvements: [
      {
        original: 'Responsible for maintaining frontend components and writing JavaScript.',
        suggested: 'Engineered reusable, high-performance React components, accelerating layout render speeds by 25%.',
        reason: 'Swapped passive descriptions with quantitative engineering achievements.'
      },
      {
        original: 'Connected SQL databases and helped with API work.',
        suggested: 'Optimized relational database query patterns and index strategies, cutting API load latency by 40%.',
        reason: 'Highlights direct architectural ownership and performance outcomes.'
      }
    ]
  };
}

/**
 * Mock generator for Interview dialog
 */
function getMockInterviewResponse(role, difficulty, chatHistory) {
  const userTurns = chatHistory.filter(m => m.role === 'candidate');
  const turnCount = userTurns.length;

  if (turnCount === 0) {
    return `Hello! Welcome to your mock technical interview for the ${difficulty}-level ${role} position. I will ask you a series of questions testing your conceptual knowledge, problem-solving skills, and coding patterns. Let's start with a core question: Can you explain how you handle state management in an application of this stack, and what considerations guide your architectural choices?`;
  }

  const latestAnswer = userTurns[userTurns.length - 1].content;

  // Generate responsive questions based on role and turn count
  if (turnCount === 1) {
    return `Interesting points on state management. Let's drill into the backend now. How would you design a secure, horizontal-scaling authentication and session system for an API serving a ${role} dashboard? Mention what tokens or storage strategies you would use.`;
  }

  if (turnCount === 2) {
    return `Good explanation. Regarding performance: How do you handle database optimizations (like indexing, caching, or aggregations) when querying large datasets in this system? Give me a concrete scenario.`;
  }

  if (turnCount === 3) {
    return `Excellent. Let's finish with a practical question: How do you write clean tests for asynchronous Express middlewares or React hooks? And how do you set up CI/CD pipeline validations?`;
  }

  return `Thank you for sharing that approach. That covers the technical scope I wanted to explore today. Feel free to conclude the session whenever you are ready, and I will generate your full performance analytics and code feedback report!`;
}

/**
 * Mock generator for Interview feedback
 */
function getMockInterviewFeedback(role, difficulty, chatHistory) {
  const score = Math.floor(Math.random() * 20) + 70; // 70 to 90
  return {
    score: score,
    summary: `Overall, you demonstrated good foundational competence for a ${difficulty} ${role} role. Your technical vocabulary is solid, particularly around frontend states. Strengthening database indexing strategies and integration testing setups will help you perform even better in live interviews.`,
    technicalScore: Math.floor(score * 0.95),
    behavioralScore: Math.floor(score * 1.05) > 100 ? 98 : Math.floor(score * 1.05),
    recommendations: [
      'Deep dive into database transaction isolation levels and compound indexing.',
      'Practice writing unit tests for Express middlewares using Supertest and Jest.',
      'Structure technical descriptions using the STAR method (Situation, Task, Action, Result).'
    ],
    codeReview: [
      {
        snippet: 'app.get("/api/users", async (req, res) => {\n  const users = await User.find();\n  res.json(users);\n});',
        improvement: 'Add pagination boundaries (limit, skip) and selection projection (.select("-password")) to prevent memory leakage and data leaks of user credentials.',
        language: 'javascript'
      },
      {
        snippet: 'useEffect(() => {\n  fetchData();\n}, []);',
        improvement: 'Always implement cleanups (AbortControllers) inside useEffect hooks to cancel active requests if components unmount during flight.',
        language: 'javascript'
      }
    ]
  };
}

export const aiService = {
  /**
   * Optimize Resume & Analyze ATS compatibility
   */
  analyzeResume: async (resumeText, targetJob) => {
    if (!process.env.GEMINI_API_KEY) {
      console.log('Using Local Mock AI Engine for Resume Optimization...');
      return getMockResumeAnalysis(resumeText, targetJob);
    }

    const prompt = `
      You are an expert ATS (Applicant Tracking System) reviewer and hiring manager.
      Analyze the candidate's resume text against the target job description.
      
      Resume text:
      """
      ${resumeText}
      """
      
      Target Job Description:
      """
      ${targetJob}
      """

      You must return a raw JSON object matching the following TypeScript schema exactly:
      {
        summary: string; // High-level assessment, concise and encouraging
        atsScore: number; // A number between 0 and 100 representing job description matching
        scoreDetails: {
          keywordMatch: number; // 0-100 score for matching skills and keywords
          formatting: number; // 0-100 score for resume formatting standard
          impact: number; // 0-100 score for action verbs and quantified achievements
        };
        missingKeywords: string[]; // Important technical skills, libraries or terms present in the job description but missing in the resume
        skillGaps: string[]; // Broader domains or methodologies that the candidate should study
        improvements: Array<{
          original: string; // Phrase or sentence in the resume that is weak or poorly written
          suggested: string; // A re-written, high-impact version with metrics or strong action verbs
          reason: string; // Explanation of why the rewrite is stronger
        }>;
      }
      Do not wrap the JSON output in markdown formatting or code blocks.
    `;

    try {
      return await callGemini(prompt, true);
    } catch (err) {
      console.error('Gemini Resume analysis failed, falling back to mock:', err.message);
      return getMockResumeAnalysis(resumeText, targetJob);
    }
  },

  /**
   * Generate next question/chat turn for Mock Interview
   */
  generateInterviewTurn: async (role, difficulty, chatHistory) => {
    if (!process.env.GEMINI_API_KEY) {
      console.log('Using Local Mock AI Engine for Interview Session...');
      return getMockInterviewResponse(role, difficulty, chatHistory);
    }

    const chatHistoryFormatted = chatHistory.map(msg => `${msg.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${msg.content}`).join('\n');
    const prompt = `
      You are an expert technical interviewer conducting a realistic live mock interview.
      
      Job Role: ${role}
      Difficulty: ${difficulty}
      
      Chat Transcript:
      ${chatHistoryFormatted}
      
      Your Task:
      Write the next response from the Interviewer. 
      Guidelines:
      1. If the Chat Transcript is empty, welcome the candidate and ask a solid initial technical question related to ${role}.
      2. If the candidate just answered, validate their response briefly, point out any technical flaws or assumptions in a polite manner, and ask a relevant follow-up question.
      3. Focus on technical depth. Keep questions concise (max 3-4 sentences).
      4. Do not offer full correct code snippets in the chat unless specifically asked.
      5. Speak directly as the Interviewer. Do not write labels like "Interviewer:" or anything else. Just output the response.
    `;

    try {
      return await callGemini(prompt, false);
    } catch (err) {
      console.error('Gemini Interview turn generation failed, falling back to mock:', err.message);
      return getMockInterviewResponse(role, difficulty, chatHistory);
    }
  },

  /**
   * Generate final score and feedback for Interview
   */
  generateInterviewFeedback: async (role, difficulty, chatHistory) => {
    if (!process.env.GEMINI_API_KEY) {
      console.log('Using Local Mock AI Engine for Interview Feedback...');
      return getMockInterviewFeedback(role, difficulty, chatHistory);
    }

    const chatHistoryFormatted = chatHistory.map(msg => `${msg.role === 'interviewer' ? 'Interviewer' : 'Candidate'}: ${msg.content}`).join('\n');
    const prompt = `
      You are a Lead Software Architect and Technical Hiring Manager. 
      Review the completed mock interview dialogue transcript below and provide a comprehensive feedback report.
      
      Role: ${role}
      Difficulty: ${difficulty}
      
      Transcript:
      """
      ${chatHistoryFormatted}
      """

      You must return a raw JSON object matching the following TypeScript schema exactly:
      {
        score: number; // Overall grade from 0 to 100
        summary: string; // Constructive high-level summary of strengths and growth opportunities
        technicalScore: number; // 0-100 score for coding and stack correctness
        behavioralScore: number; // 0-100 score for communication clarity and professional demeanor
        recommendations: string[]; // Specific actionable areas of study and practice (3-4 bullet points)
        codeReview: Array<{
          snippet: string; // The candidate's sub-optimal code or concept mentioned
          improvement: string; // How it should be written/structured correctly
          language: string; // Language key (e.g. javascript, sql, html)
        }>;
      }
      Do not wrap the JSON output in markdown formatting or code blocks.
    `;

    try {
      return await callGemini(prompt, true);
    } catch (err) {
      console.error('Gemini Feedback generation failed, falling back to mock:', err.message);
      return getMockInterviewFeedback(role, difficulty, chatHistory);
    }
  }
};
