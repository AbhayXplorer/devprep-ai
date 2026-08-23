import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api.js';
import { 
  PlayCircle, 
  FileSearch, 
  GraduationCap, 
  CheckSquare, 
  Award, 
  ChevronRight, 
  AlertCircle,
  Calendar,
  Hourglass
} from 'lucide-react';

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roadmapTasks, setRoadmapTasks] = useState([
    { id: 1, text: 'Study MongoDB Indexing & aggregation strategies', completed: false, category: 'Database' },
    { id: 2, text: 'Implement JWT refresh tokens & HTTP-only cookies', completed: false, category: 'Security' },
    { id: 3, text: 'Learn React cleanup patterns inside useEffect hooks', completed: false, category: 'Frontend' },
    { id: 4, text: 'Configure automated pipeline scripts for deployment', completed: false, category: 'DevOps' }
  ]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resList, intList] = await Promise.all([
          api.resumes.getAll(),
          api.interviews.getAll()
        ]);
        setResumes(resList);
        setInterviews(intList);
        
        // Extract dynamically generated recommendations from history if available
        const newRoadmapItems = [];
        let counter = 1;

        if (intList.length > 0) {
          intList.forEach(session => {
            if (session.feedback?.recommendations) {
              session.feedback.recommendations.forEach(rec => {
                if (newRoadmapItems.length < 5) {
                  newRoadmapItems.push({
                    id: `int-${counter++}`,
                    text: rec,
                    completed: false,
                    category: 'Interview Gap'
                  });
                }
              });
            }
          });
        }

        if (resList.length > 0) {
          resList.forEach(res => {
            if (res.analysis?.skillGaps) {
              res.analysis.skillGaps.forEach(gap => {
                if (newRoadmapItems.length < 5) {
                  newRoadmapItems.push({
                    id: `res-${counter++}`,
                    text: `Bridge knowledge gap: Study ${gap}`,
                    completed: false,
                    category: 'Resume Gap'
                  });
                }
              });
            }
          });
        }

        if (newRoadmapItems.length > 0) {
          setRoadmapTasks(newRoadmapItems);
        }

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleToggleTask = (taskId) => {
    setRoadmapTasks(prev => 
      prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
    );
  };

  // Calculate statistics
  const avgATS = resumes.length > 0 
    ? Math.round(resumes.reduce((sum, r) => sum + r.atsScore, 0) / resumes.length) 
    : 0;

  const completedInterviews = interviews.filter(i => i.status === 'completed');
  const avgInterviewScore = completedInterviews.length > 0
    ? Math.round(completedInterviews.reduce((sum, i) => sum + i.feedback.score, 0) / completedInterviews.length)
    : 0;

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div className="wave-dot"></div>
          <span>Loading Dashboard Workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      
      {/* Welcome Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 700, color: 'white' }}>Candidate Command Hub</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Review metrics, complete interview schedules, and analyze resume matching.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => navigate('/interview')} className="btn-primary">
            <PlayCircle size={18} /> New Mock Interview
          </button>
          <button onClick={() => navigate('/resume')} className="btn-secondary">
            <FileSearch size={18} /> ATS Scanner
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.5rem'
      }}>
        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(0, 242, 254, 0.1)', padding: '0.75rem', borderRadius: '12px', color: 'var(--color-primary)' }}>
            <Award size={28} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Interviews Done</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'white' }}>{completedInterviews.length}</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(127, 0, 255, 0.1)', padding: '0.75rem', borderRadius: '12px', color: 'var(--color-secondary)' }}>
            <FileSearch size={28} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Avg. ATS Score</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'white' }}>{avgATS ? `${avgATS}%` : 'N/A'}</div>
          </div>
        </div>

        <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '0.75rem', borderRadius: '12px', color: 'var(--color-success)' }}>
            <GraduationCap size={28} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Interview Performance</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'white' }}>{avgInterviewScore ? `${avgInterviewScore}%` : 'N/A'}</div>
          </div>
        </div>
      </div>

      {/* Main split: Gaps study roadmap & Recent uploads */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '2rem',
      }} className="dashboard-split">
        
        {/* Study companion roadmap */}
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <GraduationCap size={22} color="var(--color-primary)" />
            <h3 style={{ fontSize: '1.3rem', color: 'white' }}>AI Study Companion & Roadmaps</h3>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            This target list compiles areas flagged during tests. Check off completed studies to boost metrics.
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {roadmapTasks.map(task => (
              <div 
                key={task.id} 
                onClick={() => handleToggleTask(task.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  borderRadius: 'var(--border-radius-sm)',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  cursor: 'pointer',
                  transition: 'var(--transition-smooth)',
                  textDecoration: task.completed ? 'line-through' : 'none',
                  opacity: task.completed ? 0.6 : 1
                }}
                className="roadmap-item"
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '4px',
                  border: '2px solid var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: task.completed ? 'var(--color-primary)' : 'transparent',
                  color: 'black',
                  flexShrink: 0
                }}>
                  {task.completed && <span style={{ fontWeight: 800, fontSize: '0.8rem' }}>✓</span>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.95rem', color: 'white' }}>{task.text}</div>
                  <span style={{
                    fontSize: '0.7rem',
                    background: 'rgba(0, 242, 254, 0.1)',
                    color: 'var(--color-primary)',
                    padding: '0.1rem 0.5rem',
                    borderRadius: '4px',
                    display: 'inline-block',
                    marginTop: '0.25rem'
                  }}>
                    {task.category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* History split */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Resume History */}
          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileSearch size={18} /> Recent ATS Scans
            </h3>
            {resumes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No resumes analyzed yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {resumes.slice(0, 3).map(res => (
                  <div key={res._id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--border-radius-sm)',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.03)'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 500 }}>
                        {res.targetJobDescription.slice(0, 32)}...
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.1rem' }}>
                        <Calendar size={12} /> {new Date(res.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div style={{
                      background: res.atsScore >= 75 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: res.atsScore >= 75 ? 'var(--color-success)' : 'var(--color-warning)',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      fontWeight: 700
                    }}>
                      Score: {res.atsScore}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Interview History */}
          <div className="glass-panel" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PlayCircle size={18} /> Mock Interviews Log
            </h3>
            {interviews.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No interviews started yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {interviews.slice(0, 3).map(int => (
                  <div key={int._id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--border-radius-sm)',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.03)'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.9rem', color: 'white', fontWeight: 500 }}>
                        {int.jobRole} ({int.difficulty})
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.1rem' }}>
                        <Calendar size={12} /> {new Date(int.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div>
                      {int.status === 'ongoing' ? (
                        <div style={{
                          background: 'rgba(0, 242, 254, 0.15)',
                          color: 'var(--color-primary)',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.25rem'
                        }}>
                          <Hourglass size={12} /> Active
                        </div>
                      ) : (
                        <div style={{
                          background: 'rgba(127, 0, 255, 0.15)',
                          color: 'var(--color-secondary)',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 700
                        }}>
                          Grade: {int.feedback?.score}%
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      <style>{`
        @media (max-width: 800px) {
          .dashboard-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

    </div>
  );
};

export default Dashboard;
