import React, { useState, useEffect, useRef } from 'react';
import { api } from '../utils/api.js';
import { 
  Terminal, 
  Send, 
  Award, 
  AlertCircle, 
  MessageSquare, 
  Code2, 
  Play,
  Hourglass,
  Calendar,
  Layers,
  Sparkles,
  BookOpen
} from 'lucide-react';

const InterviewSession = () => {
  // Interview Setup State
  const [jobRole, setJobRole] = useState('Fullstack Developer (MERN Stack)');
  const [difficulty, setDifficulty] = useState('Mid');
  const [history, setHistory] = useState([]);
  
  // Active Interview State
  const [activeSession, setActiveSession] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [error, setError] = useState('');

  // Finished Feedback State
  const [feedbackReport, setFeedbackReport] = useState(null);

  const chatEndRef = useRef(null);

  // Load past interviews on mount
  useEffect(() => {
    loadPastInterviews();
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, loading]);

  const loadPastInterviews = async () => {
    try {
      const past = await api.interviews.getAll();
      setHistory(past);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setFeedbackReport(null);

    try {
      const session = await api.interviews.start(jobRole, difficulty);
      setActiveSession(session);
      setChatHistory(session.chatHistory);
    } catch (err) {
      setError(err.message || 'Failed to start interview session');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    const userMessage = message;
    setMessage('');
    setError('');
    setLoading(true);

    // Optimistically push candidate message to UI chatHistory
    const updatedHistory = [...chatHistory, { role: 'candidate', content: userMessage, timestamp: new Date().toISOString() }];
    setChatHistory(updatedHistory);

    try {
      const response = await api.interviews.sendMessage(
        activeSession._id, 
        userMessage, 
        updatedHistory,
        activeSession.jobRole || jobRole,
        activeSession.difficulty || difficulty
      );
      setChatHistory(response.chatHistory);
    } catch (err) {
      setError(err.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (loading) return;
    setLoading(true);
    setError('');

    try {
      const finished = await api.interviews.end(
        activeSession._id, 
        chatHistory,
        activeSession.jobRole || jobRole,
        activeSession.difficulty || difficulty
      );
      setFeedbackReport(finished.feedback);
      setActiveSession(null);
      setChatHistory([]);
      loadPastInterviews(); // refresh dashboard logs
    } catch (err) {
      setError(err.message || 'Failed to analyze interview feedback');
    } finally {
      setLoading(false);
    }
  };

  const viewReportDirectly = (pastSession) => {
    setFeedbackReport(pastSession.feedback);
  };

  const scoreColor = (score) => {
    if (score >= 80) return 'var(--color-success)';
    if (score >= 60) return 'var(--color-warning)';
    return 'var(--color-error)';
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      <div>
        <h2 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Terminal color="var(--color-primary)" /> AI-Powered Mock Technical Interviewer
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>Conduct interactive developer interviews, respond to system scenarios, and retrieve detailed architectural score reviews.</p>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: 'var(--border-radius-sm)',
          padding: '1rem',
          color: 'var(--color-error)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Screen 1: Setup Interview */}
      {!activeSession && !feedbackReport && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          gap: '2rem'
        }} className="setup-grid">
          
          {/* Options Panel */}
          <form onSubmit={handleStart} className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Layers size={18} /> Interview Settings
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Target Job Role</label>
              <select 
                className="glass-input" 
                value={jobRole} 
                onChange={(e) => setJobRole(e.target.value)}
                style={{ background: 'var(--bg-surface-elevated)' }}
              >
                <option value="React Frontend Developer">React Frontend Developer</option>
                <option value="Node/Express Backend Developer">Node/Express Backend Developer</option>
                <option value="Fullstack Developer (MERN Stack)">Fullstack Developer (MERN Stack)</option>
                <option value="AI/ML Engineer">AI/ML Engineer</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Difficulty Level</label>
              <select 
                className="glass-input" 
                value={difficulty} 
                onChange={(e) => setDifficulty(e.target.value)}
                style={{ background: 'var(--bg-surface-elevated)' }}
              >
                <option value="Junior">Junior (Foundation Concepts)</option>
                <option value="Mid">Mid-Level (Design & Implementation)</option>
                <option value="Senior">Senior (Architecture & Scaling)</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{
                padding: '0.9rem',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '1rem',
                marginTop: '0.5rem'
              }}
            >
              {loading ? (
                <>
                  <div className="wave-dot"></div>
                  <span>Booting Simulator...</span>
                </>
              ) : (
                <>
                  <Play size={18} />
                  <span>Start Interview Simulation</span>
                </>
              )}
            </button>
          </form>

          {/* Past logs list */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={18} /> Past Interview Reports
            </h3>
            {history.filter(i => i.status === 'completed').length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No completed interview history. Your scorecard reports will show up here.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '350px', overflowY: 'auto' }}>
                {history.filter(i => i.status === 'completed').map(past => (
                  <div key={past._id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    borderRadius: 'var(--border-radius-sm)',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.03)'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.95rem', color: 'white', fontWeight: 600 }}>{past.jobRole}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem', marginTop: '0.1rem' }}>
                        <span>Lvl: {past.difficulty}</span>
                        <span>•</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Calendar size={12} /> {new Date(past.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => viewReportDirectly(past)} 
                      className="btn-secondary" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                    >
                      Score: {past.feedback?.score}%
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Screen 2: Active Chat Simulator */}
      {activeSession && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '1.5rem'
        }}>
          <div className="glass-panel pulse-border" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '600px',
            overflow: 'hidden'
          }}>
            {/* Header info */}
            <div style={{
              padding: '1.25rem 2rem',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'rgba(255,255,255,0.01)'
            }}>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'white' }}>{activeSession.jobRole} Interview</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)' }}>Simulator State: Active • Difficulty: {activeSession.difficulty}</div>
              </div>
              <button 
                onClick={handleComplete} 
                className="btn-secondary"
                style={{
                  background: 'rgba(16, 185, 129, 0.08)',
                  borderColor: 'rgba(16, 185, 129, 0.2)',
                  color: 'var(--color-success)',
                  fontWeight: 600,
                  fontSize: '0.85rem'
                }}
              >
                Complete Interview
              </button>
            </div>

            {/* Chat Messages */}
            <div style={{
              flex: 1,
              padding: '2rem',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem'
            }}>
              {chatHistory.map((msg, index) => (
                <div 
                  key={index}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: msg.role === 'interviewer' ? 'flex-start' : 'flex-end',
                    maxWidth: '80%',
                    alignSelf: msg.role === 'interviewer' ? 'flex-start' : 'flex-end'
                  }}
                >
                  <div style={{
                    fontSize: '0.7rem',
                    color: 'var(--text-muted)',
                    marginBottom: '0.25rem',
                    fontWeight: 600
                  }}>
                    {msg.role === 'interviewer' ? 'AI INTERVIEWER' : 'YOU (CANDIDATE)'}
                  </div>
                  <div style={{
                    padding: '1rem',
                    borderRadius: '12px',
                    background: msg.role === 'interviewer' ? 'var(--bg-surface-elevated)' : 'rgba(0, 242, 254, 0.06)',
                    border: msg.role === 'interviewer' ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0, 242, 254, 0.2)',
                    fontSize: '0.95rem',
                    lineHeight: 1.5,
                    color: 'white',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {/* Speaker sound wave pulse loader */}
              {loading && (
                <div style={{ alignSelf: 'flex-start', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>AI INTERVIEWER THINKING</div>
                  <div style={{
                    background: 'var(--bg-surface-elevated)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    padding: '1rem',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}>
                    <span className="wave-dot"></span>
                    <span className="wave-dot"></span>
                    <span className="wave-dot"></span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Chat Input panel */}
            <form onSubmit={handleSend} style={{
              padding: '1.25rem 2rem',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              gap: '1rem',
              background: 'rgba(255,255,255,0.01)'
            }}>
              <input
                type="text"
                className="glass-input"
                required
                disabled={loading}
                placeholder="Type your structured answer here (explain code, logic, or workflow)..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{ flex: 1, padding: '0.9rem 1.25rem' }}
              />
              <button 
                type="submit" 
                className="btn-primary" 
                disabled={loading || !message.trim()}
                style={{ width: '48px', height: '48px', padding: 0, justifyContent: 'center', flexShrink: 0 }}
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Screen 3: Feedback Report Sheet */}
      {feedbackReport && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Hero Header */}
          <div className="glass-panel pulse-border" style={{ padding: '2rem 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
            <div style={{ maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <h3 style={{ fontSize: '1.75rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={24} color="var(--color-primary)" /> Performance Scorecard
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
                {feedbackReport.summary}
              </p>
            </div>

            {/* Overall Score Circle */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                border: `5px solid ${scoreColor(feedbackReport.score)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.1rem',
                fontWeight: 800,
                color: scoreColor(feedbackReport.score),
                boxShadow: `0 0 15px rgba(255, 255, 255, 0.05)`
              }}>
                {feedbackReport.score}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Overall Rating</span>
            </div>
          </div>

          {/* Double column details */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.2fr',
            gap: '2rem'
          }} className="report-split">
            
            {/* Left side: Scores & recommendations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Category Scores */}
              <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h4 style={{ fontSize: '1.15rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Hourglass size={16} color="var(--color-primary)" /> Skill Breakdown
                </h4>
                
                {/* Technical Score bar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Technical & Architecture Knowledge</span>
                    <span style={{ color: 'white', fontWeight: 600 }}>{feedbackReport.technicalScore}%</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${feedbackReport.technicalScore}%`, background: 'var(--color-primary)' }}></div>
                  </div>
                </div>

                {/* Behavioral Score bar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Communication & Problem Explanations</span>
                    <span style={{ color: 'white', fontWeight: 600 }}>{feedbackReport.behavioralScore}%</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${feedbackReport.behavioralScore}%`, background: 'var(--color-secondary)' }}></div>
                  </div>
                </div>
              </div>

              {/* Study Recommendations */}
              <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <h4 style={{ fontSize: '1.15rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <BookOpen size={16} color="var(--color-primary)" /> Gaps & Study Action List
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {feedbackReport.recommendations?.map((rec, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <span style={{ color: 'var(--color-primary)', fontWeight: 800 }}>•</span>
                      <span style={{ lineHeight: 1.4 }}>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Right side: Code Reviews */}
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h4 style={{ fontSize: '1.15rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code2 size={18} color="var(--color-secondary)" /> Architectural Code Reviews
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Suggestions to refactor sub-optimal styles discussed during your responses:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {feedbackReport.codeReview?.map((cr, i) => (
                  <div key={i} style={{
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(255,255,255,0.01)',
                    borderRadius: 'var(--border-radius-sm)',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.3rem' }}>Analyzed Concept Snippet</div>
                      <pre style={{
                        background: 'black',
                        padding: '0.75rem',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        overflowX: 'auto',
                        border: '1px solid rgba(255,255,255,0.05)',
                        fontFamily: 'monospace',
                        color: '#ff79c6'
                      }}><code>{cr.snippet}</code></pre>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.3rem' }}>Refactoring Pattern</div>
                      <div style={{ fontSize: '0.85rem', color: 'white', background: 'rgba(0, 242, 254, 0.04)', padding: '0.75rem', borderRadius: '4px', border: '1px dashed rgba(0, 242, 254, 0.2)', lineHeight: 1.4 }}>
                        {cr.improvement}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button onClick={() => setFeedbackReport(null)} className="btn-secondary" style={{ padding: '1rem 2rem', fontWeight: 600 }}>
              Start Another Session
            </button>
          </div>

        </div>
      )}

      <style>{`
        @media (max-width: 800px) {
          .setup-grid, .report-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
};

export default InterviewSession;
