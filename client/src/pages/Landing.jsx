import React from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api.js';
import { Terminal, BrainCircuit, Rocket, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const user = api.auth.getCurrentUser();

  const handleCTA = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/auth');
    }
  };

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '4rem 2rem',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '5rem',
      textAlign: 'center'
    }}>
      {/* Hero Section */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1.5rem',
        maxWidth: '800px'
      }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(0, 242, 254, 0.1)',
          border: '1px solid rgba(0, 242, 254, 0.2)',
          padding: '0.4rem 1rem',
          borderRadius: '50px',
          color: 'var(--color-primary)',
          fontSize: '0.85rem',
          fontWeight: 600
        }}>
          <BrainCircuit size={14} /> Next-Gen AI Career Suite
        </div>

        <h1 style={{
          fontSize: '3.5rem',
          lineHeight: 1.15,
          fontFamily: 'var(--font-heading)',
          fontWeight: 800,
          background: 'linear-gradient(135deg, #fff 30%, #a5b4fc 60%, var(--color-primary) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Master Technical Interviews with the Power of AI
        </h1>
        
        <p style={{
          fontSize: '1.2rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.6,
          maxWidth: '650px'
        }}>
          Simulate realistic multi-turn technical coding interviews, optimize resumes using custom ATS scanning bots, and design personalized study roadmaps.
        </p>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
          <button onClick={handleCTA} className="btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.05rem' }}>
            Get Started Free <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Grid Features */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: '2rem',
        width: '100%',
        marginTop: '2rem'
      }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start', textAlign: 'left' }}>
          <div style={{
            background: 'rgba(0, 242, 254, 0.1)',
            padding: '0.75rem',
            borderRadius: '12px',
            color: 'var(--color-primary)'
          }}>
            <Terminal size={24} />
          </div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Interactive AI Interviewer</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
            Engage in multi-turn technical dialogs tailored to your stack and experience level. Receive inline hints, refactoring pointers, and real-time response analysis.
          </p>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start', textAlign: 'left' }}>
          <div style={{
            background: 'rgba(127, 0, 255, 0.1)',
            padding: '0.75rem',
            borderRadius: '12px',
            color: 'var(--color-secondary)'
          }}>
            <BrainCircuit size={24} />
          </div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 600 }}>ATS Resume Scanner</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
            Compare your resume with targeted job profiles. Identify keyword gaps, format structure flaws, and rewrite weak bullet points using high-impact metrics.
          </p>
        </div>

        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start', textAlign: 'left' }}>
          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            padding: '0.75rem',
            borderRadius: '12px',
            color: 'var(--color-success)'
          }}>
            <Rocket size={24} />
          </div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 600 }}>Customized Roadmaps</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.5 }}>
            Generate structured lists of learning checkmarks and resource guides mapping directly to weak technical concepts identified during interview simulations.
          </p>
        </div>
      </div>

      {/* Tech Stack Banner */}
      <div className="glass-panel" style={{
        width: '100%',
        padding: '2.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-around',
        gap: '2rem'
      }}>
        <div style={{ textAlign: 'left', maxWidth: '300px' }}>
          <h4 style={{ fontSize: '1.2rem', marginBottom: '0.25rem', color: 'white' }}>MERN Stack Architecture</h4>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>MongoDB, Express, React, Node.js + Advanced AI APIs</p>
        </div>
        <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16} color="var(--color-primary)" /> MongoDB Schema</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16} color="var(--color-primary)" /> Express Rest APIs</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16} color="var(--color-primary)" /> React Frontend</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16} color="var(--color-primary)" /> Gemini AI Core</span>
        </div>
      </div>
    </div>
  );
};

export default Landing;
