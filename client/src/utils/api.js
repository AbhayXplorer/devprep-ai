// API helper utility to communicate with the Express backend
// Includes a local storage fallback simulation for offline mode.

// Change 'devprep-api' to match your Render Web Service name if it differs
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? '/api'
  : 'https://devprep-ai-hbon.onrender.com/api';


// Retrieve token from local storage
const getHeaders = () => {
  const user = JSON.parse(localStorage.getItem('devprep_user') || 'null');
  const headers = {
    'Content-Type': 'application/json'
  };
  if (user && user.token) {
    headers['Authorization'] = `Bearer ${user.token}`;
  }
  return headers;
};

// Error logging helper
const handleResponse = async (res) => {
  if (!res.ok) {
    const errText = await res.text();
    let message = 'Something went wrong';
    try {
      const parsed = JSON.parse(errText);
      message = parsed.message || message;
    } catch (e) {}
    throw new Error(message);
  }
  return await res.json();
};

export const api = {
  // Auth endpoints
  auth: {
    register: async (username, email, password) => {
      try {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password })
        });
        const data = await handleResponse(res);
        localStorage.setItem('devprep_user', JSON.stringify(data));
        return data;
      } catch (err) {
        if (err.message.includes('Failed to fetch')) {
          // Local fallback for quick presentation sandbox
          const mockUser = {
            _id: 'mock_user_' + Date.now(),
            username,
            email,
            token: 'mock_jwt_token_for_demo_purposes'
          };
          localStorage.setItem('devprep_user', JSON.stringify(mockUser));
          return mockUser;
        }
        throw err;
      }
    },
    login: async (email, password) => {
      try {
        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await handleResponse(res);
        localStorage.setItem('devprep_user', JSON.stringify(data));
        return data;
      } catch (err) {
        if (err.message.includes('Failed to fetch')) {
          // Local login fallback
          if (password.length >= 6) {
            const username = email.split('@')[0] || 'developer';
            const mockUser = {
              _id: 'mock_user_' + Date.now(),
              username,
              email,
              token: 'mock_jwt_token_for_demo_purposes'
            };
            localStorage.setItem('devprep_user', JSON.stringify(mockUser));
            return mockUser;
          }
          throw new Error('Invalid email or password (Mock Mode)');
        }
        throw err;
      }
    },
    logout: () => {
      localStorage.removeItem('devprep_user');
    },
    getCurrentUser: () => {
      return JSON.parse(localStorage.getItem('devprep_user') || 'null');
    }
  },

  // Resume analysis endpoints
  resumes: {
    analyze: async (resumeText, targetJobDescription) => {
      try {
        const res = await fetch(`${API_BASE}/resumes/analyze`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ resumeText, targetJobDescription })
        });
        return await handleResponse(res);
      } catch (err) {
        if (err.message.includes('Failed to fetch')) {
          console.warn('Backend offline, running local mock analysis');
          // Simulated Resume Optimizer response
          await new Promise(r => setTimeout(r, 1500)); // simulates loading latency
          const score = Math.floor(Math.random() * 20) + 68;
          const mockResult = {
            _id: 'mock_res_' + Date.now(),
            resumeText,
            targetJobDescription,
            atsScore: score,
            analysis: {
              summary: 'Your resume shows robust foundational JavaScript experience. Adding more metrics and concrete cloud-infrastructure descriptions will align it better with standard industry specifications.',
              scoreDetails: {
                keywordMatch: Math.floor(score * 0.9),
                formatting: Math.floor(score * 1.1) > 100 ? 95 : Math.floor(score * 1.1),
                impact: Math.floor(score * 0.95)
              },
              missingKeywords: ['Redux State Management', 'TypeScript Typings', 'Docker Containers', 'Jest Testing Framework'],
              skillGaps: ['Automated CI/CD integrations', 'Cache strategies (Redis)', 'Distributed microservices design'],
              improvements: [
                {
                  original: 'Worked on front end code and fixed layout issues.',
                  suggested: 'Architected modular React workflows and styled-component interfaces, boosting layout responsiveness and UI page loads by 35%.',
                  reason: 'Switches descriptive tasks with quantifiable technology improvements.'
                },
                {
                  original: 'Wrote database query files for Node server APIs.',
                  suggested: 'Redesigned MongoDB query layers and index profiles, shrinking API query bottlenecks by 50%.',
                  reason: 'Exhibits database administration skills and operational performance optimization.'
                }
              ]
            },
            createdAt: new Date().toISOString()
          };
          
          // Save locally in mock history
          const history = JSON.parse(localStorage.getItem('mock_resumes') || '[]');
          history.unshift(mockResult);
          localStorage.setItem('mock_resumes', JSON.stringify(history));
          return mockResult;
        }
        throw err;
      }
    },
    getAll: async () => {
      try {
        const res = await fetch(`${API_BASE}/resumes`, {
          headers: getHeaders()
        });
        return await handleResponse(res);
      } catch (err) {
        return JSON.parse(localStorage.getItem('mock_resumes') || '[]');
      }
    }
  },

  // Mock interview endpoints
  interviews: {
    start: async (jobRole, difficulty) => {
      try {
        const res = await fetch(`${API_BASE}/interviews/start`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ jobRole, difficulty })
        });
        return await handleResponse(res);
      } catch (err) {
        if (err.message.includes('Failed to fetch')) {
          console.warn('Backend offline, running local mock interview flow');
          const mockInterview = {
            _id: 'temp_interview_' + Date.now(),
            jobRole,
            difficulty,
            status: 'ongoing',
            chatHistory: [{
              role: 'interviewer',
              content: `Welcome to your mock technical interview for the ${difficulty}-level ${jobRole} position. I'm your AI interviewer today. Let's begin by discussing state management. How do you decide between local component states, global state contexts, and tools like Redux or Zustand?`,
              timestamp: new Date().toISOString()
            }],
            createdAt: new Date().toISOString()
          };
          return mockInterview;
        }
        throw err;
      }
    },
    sendMessage: async (interviewId, content, chatHistory, jobRole, difficulty) => {
      try {
        const res = await fetch(`${API_BASE}/interviews/${interviewId}/message`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ content, chatHistory, jobRole, difficulty })
        });
        return await handleResponse(res);
      } catch (err) {
        if (err.message.includes('Failed to fetch')) {
          // local turn generator
          await new Promise(r => setTimeout(r, 1200));
          const updatedHistory = [...chatHistory, { role: 'candidate', content, timestamp: new Date().toISOString() }];
          
          const userTurns = updatedHistory.filter(m => m.role === 'candidate').length;
          let aiReplyText = '';
          if (userTurns === 1) {
            aiReplyText = `That's a clean summary of state selection. Let's move onto database schemas. How do you design indexes and optimize queries in MongoDB or a relational database for a ${jobRole} application dealing with slow data lookups?`;
          } else if (userTurns === 2) {
            aiReplyText = `Good response. Moving to security: How do you protect your Express REST endpoints against common threats like SQL/NoSQL Injection, Cross-Site Scripting (XSS), or rapid request spamming?`;
          } else if (userTurns === 3) {
            aiReplyText = `Alright, we've covered core technical bases. I'd like to ask a final practical question: How do you structure your code to ensure easy testing (unit and integration), and what tools do you use?`;
          } else {
            aiReplyText = `Understood. Thank you for walking me through your testing practices. That wraps up my set of technical questions. Go ahead and click "Complete Interview" to finalize our session and view your analysis!`;
          }

          updatedHistory.push({
            role: 'interviewer',
            content: aiReplyText,
            timestamp: new Date().toISOString()
          });

          return {
            _id: interviewId,
            chatHistory: updatedHistory,
            status: 'ongoing'
          };
        }
        throw err;
      }
    },
    end: async (interviewId, chatHistory, jobRole, difficulty) => {
      try {
        const res = await fetch(`${API_BASE}/interviews/${interviewId}/end`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ chatHistory, jobRole, difficulty })
        });
        return await handleResponse(res);
      } catch (err) {
        if (err.message.includes('Failed to fetch')) {
          await new Promise(r => setTimeout(r, 2000));
          const score = Math.floor(Math.random() * 15) + 75; // 75-90
          const mockFeedback = {
            _id: interviewId,
            jobRole,
            difficulty,
            chatHistory,
            status: 'completed',
            feedback: {
              score,
              summary: `You demonstrated solid theoretical knowledge of ${jobRole} systems. Your explanations of authentication and indexing were structured well. To perform even better in live interviews, try focusing more on quantitative scaling numbers and mention testing assertions.`,
              technicalScore: Math.floor(score * 0.96),
              behavioralScore: Math.floor(score * 1.04) > 100 ? 98 : Math.floor(score * 1.04),
              recommendations: [
                'Practice compound indexing and schema optimization in MongoDB.',
                'Utilize JWT blacklists or sliding expiration sessions to boost API security.',
                'Write modular functions to allow clean unit test boundaries with Jest.'
              ],
              codeReview: [
                {
                  snippet: 'app.get("/api/data", async (req, res) => {\n  const data = await DB.find();\n  res.json(data);\n});',
                  improvement: 'Add boundary limits (pagination) and project selection fields on database objects to save transmission bandwidth.',
                  language: 'javascript'
                },
                {
                  snippet: 'useEffect(() => {\n  fetchData();\n}, []);',
                  improvement: 'Always incorporate cleanup closures (AbortControllers) to avoid updating states on unmounted screens.',
                  language: 'javascript'
                }
              ]
            },
            createdAt: new Date().toISOString()
          };

          // Save locally in mock history
          const history = JSON.parse(localStorage.getItem('mock_interviews') || '[]');
          history.unshift(mockFeedback);
          localStorage.setItem('mock_interviews', JSON.stringify(history));
          return mockFeedback;
        }
        throw err;
      }
    },
    getAll: async () => {
      try {
        const res = await fetch(`${API_BASE}/interviews`, {
          headers: getHeaders()
        });
        return await handleResponse(res);
      } catch (err) {
        return JSON.parse(localStorage.getItem('mock_interviews') || '[]');
      }
    },
    getOne: async (interviewId) => {
      try {
        const res = await fetch(`${API_BASE}/interviews/${interviewId}`, {
          headers: getHeaders()
        });
        return await handleResponse(res);
      } catch (err) {
        const list = JSON.parse(localStorage.getItem('mock_interviews') || '[]');
        return list.find(item => item._id === interviewId) || null;
      }
    }
  }
};
