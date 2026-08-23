import React, { useState } from 'react';
import { api } from '../utils/api.js';
import { 
  FileText, 
  Target, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw,
  Plus,
  Compass
} from 'lucide-react';

const ResumeOptimizer = () => {
  const [resumeText, setResumeText] = useState('');
  const [targetJob, setTargetJob] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async (e) => {
    e.preventDefault();
    if (!resumeText.trim() || !targetJob.trim()) {
      setError('Please provide both your resume and the target job description.');
      return;
    }

    setError('');
    setLoading(true);
    setResult(null);

    try {
      const data = await api.resumes.analyze(resumeText, targetJob);
      setResult(data);
    } catch (err) {
      setError(err.message || 'ATS Scanning failed');
    } finally {
      setLoading(false);
    }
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
          <Sparkles color="var(--color-primary)" /> AI Resume Optimizer & ATS Scanner
        </h2>
        <p style={{ color: 'var(--text-secondary)' }}>Identify gaps in your resume, verify keyword scores against jobs, and implement suggested bullet point enhancements.</p>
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

      {/* Primary Layout Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: result ? '1fr 1.2fr' : '1fr',
        gap: '2rem',
        alignItems: 'start'
      }} className="optimizer-grid">
        
        {/* Input Panel */}
        <form onSubmit={handleScan} className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} /> Resume Profile Input
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Paste Resume Content</label>
            <textarea
              className="glass-input"
              rows={8}
              required
              placeholder="Paste your plain text resume content here (experience, skills, projects)..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              style={{ resize: 'vertical', minHeight: '120px' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Target Job Description</label>
            <textarea
              className="glass-input"
              rows={6}
              required
              placeholder="Paste the full job description you are applying for..."
              value={targetJob}
              onChange={(e) => setTargetJob(e.target.value)}
              style={{ resize: 'vertical', minHeight: '100px' }}
            />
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
                <RefreshCw size={18} style={{ animation: 'spin 1.5s linear infinite' }} />
                <span>Running ATS AI Scan...</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>Optimize Resume</span>
              </>
            )}
          </button>
        </form>

        {/* Results Panel */}
        {result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Top Analysis Scores */}
            <div className="glass-panel pulse-border" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.5rem', color: 'white' }}>ATS Match Results</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Calculated by job requirements modeling</p>
                </div>
                
                {/* Score badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    width: '76px',
                    height: '76px',
                    borderRadius: '50%',
                    border: `4px solid ${scoreColor(result.atsScore)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.6rem',
                    fontWeight: 800,
                    color: scoreColor(result.atsScore),
                    boxShadow: `0 0 15px rgba(255, 255, 255, 0.05)`
                  }}>
                    {result.atsScore}
                  </div>
                </div>
              </div>

              {/* Sub categories */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1.25rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white' }}>{result.analysis?.scoreDetails?.keywordMatch}%</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Keyword Match</div>
                </div>
                <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.08)', borderRight: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white' }}>{result.analysis?.scoreDetails?.formatting}%</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Formatting</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'white' }}>{result.analysis?.scoreDetails?.impact}%</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Impact Rating</div>
                </div>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--border-radius-sm)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  <strong>AI Summary:</strong> {result.analysis?.summary}
                </p>
              </div>
            </div>

            {/* Keyword gaps list */}
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <h4 style={{ fontSize: '1.15rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Target size={16} color="var(--color-primary)" /> Missing Keywords & Gap Analysis
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Add these technical terms or conceptual frameworks to your resume if you have experience with them:
              </p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {result.analysis?.missingKeywords?.map((kw, i) => (
                  <span key={i} style={{
                    fontSize: '0.8rem',
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    color: 'var(--color-error)',
                    padding: '0.3rem 0.75rem',
                    borderRadius: '20px',
                    fontWeight: 500
                  }}>
                    + {kw}
                  </span>
                ))}
              </div>

              <h4 style={{ fontSize: '1.1rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                <Compass size={16} color="var(--color-secondary)" /> Studying Guidelines
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {result.analysis?.skillGaps?.map((gap, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <CheckCircle2 size={14} color="var(--color-secondary)" />
                    <span>{gap}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rewrite Suggestions */}
            <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <h4 style={{ fontSize: '1.15rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={16} color="var(--color-primary)" /> AI Copy-Paste Rewrite Suggestions
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Replace generic paragraphs in your experience sections with these data-driven versions:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {result.analysis?.improvements?.map((imp, i) => (
                  <div key={i} style={{
                    border: '1px solid rgba(255,255,255,0.06)',
                    background: 'rgba(255,255,255,0.01)',
                    borderRadius: 'var(--border-radius-sm)',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-error)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.2rem' }}>Original</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>"{imp.original}"</div>
                    </div>
                    
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.5rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.2rem' }}>AI Suggested Rewrite</div>
                      <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 500, background: 'rgba(16, 185, 129, 0.05)', padding: '0.5rem', borderRadius: '4px', border: '1px dashed rgba(16, 185, 129, 0.2)' }}>
                        "{imp.suggested}"
                      </div>
                    </div>

                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.2rem' }}>
                      <strong>Reasoning:</strong> {imp.reason}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @media (max-width: 900px) {
          .optimizer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
};

export default ResumeOptimizer;
