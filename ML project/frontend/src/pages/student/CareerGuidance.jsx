import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Compass, Award, TrendingUp, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAuth } from '../../context/AuthContext';

const safeArray = (val) => (Array.isArray(val) ? val : []);

const CareerGuidance = () => {
  const { user } = useAuth();
  const [careerData, setCareerData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedDomain, setExpandedDomain] = useState(null);

  useEffect(() => {
    if (user?.id) fetchGuidance();
  }, [user]);

  const fetchGuidance = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`http://127.0.0.1:5000/api/student/career-guidance?studentId=${user.id}`);
      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();
      setCareerData({
        suggestedPath: data.suggestedPath || 'Web Development',
        domains: safeArray(data.domains).map(d => ({
          name: d.name || '',
          suitability: d.suitability || 0,
          matchedSkills: safeArray(d.matchedSkills),
          missingSkills: safeArray(d.missingSkills),
          roadmap: safeArray(d.roadmap).map(p => ({
            phase: p.phase || '',
            skills: safeArray(p.skills),
            duration: p.duration || '',
            type: p.type || 'Free',
          })),
        })),
        currentSkillLevel: data.currentSkillLevel || 0,
        readinessScore: data.readinessScore || 0,
        certifications: safeArray(data.certifications),
      });
    } catch (err) {
      console.error(err);
      setError('Failed to load career guidance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDomainColor = (suitability) => {
    if (suitability >= 70) return '#10b981';
    if (suitability >= 40) return '#6366f1';
    return '#f59e0b';
  };

  const getFitLabel = (s) => s >= 70 ? 'High Fit' : s >= 40 ? 'Good Fit' : 'Developing';
  const getFitClass = (s) => s >= 70 ? 'bg-green-100 text-green-700' : s >= 40 ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700';

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Career Guidance</h1>
            <p className="text-gray-600 mt-1">AI-powered career path recommendations for all domains</p>
          </div>
          <button onClick={fetchGuidance} disabled={loading} className="btn-primary">
            {loading ? 'Generating...' : 'Refresh'}
          </button>
        </div>

        {loading && (
          <div className="card p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Generating your personalized career guidance...</p>
          </div>
        )}

        {error && !loading && (
          <div className="card p-6 text-center">
            <p className="text-red-600 mb-3">{error}</p>
            <button onClick={fetchGuidance} className="btn-primary">Try Again</button>
          </div>
        )}

        {careerData && !loading && (
          <>
            {/* Top Summary */}
            <div className="card p-6 bg-gradient-to-r from-primary-50 to-secondary-50 border-l-4 border-primary-500">
              <div className="flex items-center gap-3 mb-3">
                <Compass className="text-primary-600" size={32} />
                <h3 className="text-2xl font-bold text-primary-700">Your Best Career Path</h3>
              </div>
              <p className="text-xl text-gray-800 font-semibold mb-4">{careerData.suggestedPath}</p>
              <div className="flex gap-8">
                <div>
                  <p className="text-sm text-gray-500">Current Skill Level</p>
                  <p className="text-3xl font-bold text-blue-600">{careerData.currentSkillLevel}%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Job Readiness</p>
                  <p className="text-3xl font-bold text-green-600">{careerData.readinessScore}%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Domains Analyzed</p>
                  <p className="text-3xl font-bold text-purple-600">{careerData.domains.length}</p>
                </div>
              </div>
            </div>

            {/* Domain Suitability Chart */}
            <div className="card p-6">
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <TrendingUp className="text-primary-600" size={22} />
                Domain Suitability Overview
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={careerData.domains} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} />
                  <YAxis dataKey="name" type="category" width={160} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Suitability']} />
                  <Bar dataKey="suitability" radius={[0, 6, 6, 0]}>
                    {careerData.domains.map((d, i) => (
                      <Cell key={i} fill={getDomainColor(d.suitability)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* All Domains with Roadmaps */}
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar className="text-primary-600" size={22} />
                Career Paths & Learning Roadmaps — All Domains
              </h3>
              <div className="space-y-4">
                {careerData.domains.map((domain, domainIdx) => (
                  <div key={domainIdx} className="card overflow-hidden">
                    {/* Domain Header */}
                    <button
                      className="w-full p-5 flex items-center justify-between hover:bg-gray-50 transition"
                      onClick={() => setExpandedDomain(expandedDomain === domainIdx ? null : domainIdx)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-left">
                          <h4 className="text-lg font-bold text-gray-800">{domain.name}</h4>
                          <div className="flex items-center gap-3 mt-1">
                            <div className="w-32 bg-gray-200 rounded-full h-2">
                              <div
                                className="h-2 rounded-full transition-all"
                                style={{ width: `${domain.suitability}%`, backgroundColor: getDomainColor(domain.suitability) }}
                              />
                            </div>
                            <span className="text-sm font-semibold" style={{ color: getDomainColor(domain.suitability) }}>
                              {domain.suitability}%
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${getFitClass(domain.suitability)}`}>
                              {getFitLabel(domain.suitability)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {domain.matchedSkills.length > 0 && (
                          <span className="text-xs text-green-600 font-medium hidden md:block">
                            ✓ {domain.matchedSkills.length} skills matched
                          </span>
                        )}
                        {expandedDomain === domainIdx ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
                      </div>
                    </button>

                    {/* Expanded Content */}
                    {expandedDomain === domainIdx && (
                      <div className="border-t border-gray-100 p-5 space-y-5">

                        {/* Skills */}
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-semibold text-gray-700 mb-2">✅ Matched Skills</p>
                            <div className="flex flex-wrap gap-2">
                              {domain.matchedSkills.length > 0 ? domain.matchedSkills.map((s, i) => (
                                <span key={i} className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">{s}</span>
                              )) : <span className="text-gray-400 text-sm">No matched skills yet</span>}
                            </div>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-700 mb-2">📚 Skills to Learn</p>
                            <div className="flex flex-wrap gap-2">
                              {domain.missingSkills.length > 0 ? domain.missingSkills.map((s, i) => (
                                <span key={i} className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-medium">{s}</span>
                              )) : <span className="text-green-600 text-sm font-medium">🎉 All skills covered!</span>}
                            </div>
                          </div>
                        </div>

                        {/* Roadmap */}
                        {domain.roadmap.length > 0 && (
                          <div>
                            <p className="text-sm font-bold text-gray-700 mb-3">🗺️ Learning Roadmap</p>
                            <div className="space-y-3">
                              {domain.roadmap.map((phase, idx) => (
                                <div key={idx} className="relative pl-8 pb-4 border-l-2 border-primary-200 last:border-0 last:pb-0">
                                  <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center text-white text-xs font-bold">
                                    {idx + 1}
                                  </div>
                                  <div className="bg-gray-50 rounded-lg p-3">
                                    <div className="flex justify-between items-center mb-2">
                                      <h5 className="font-bold text-gray-800 text-sm">{phase.phase}</h5>
                                      <div className="flex gap-2">
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${phase.type === 'Free' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                          {phase.type}
                                        </span>
                                        {phase.duration && (
                                          <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded-full">{phase.duration}</span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {phase.skills.map((skill, si) => (
                                        <span key={si} className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs">{skill}</span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            {careerData.certifications.length > 0 && (
              <div className="card p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <Award className="text-primary-600" size={22} />
                  Recommended Certifications
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {careerData.certifications.map((cert, idx) => (
                    <div key={idx} className="border-2 border-primary-100 rounded-lg p-4 hover:border-primary-400 transition text-center">
                      <Award className="mx-auto text-primary-600 mb-2" size={28} />
                      <h4 className="font-bold text-gray-800 text-sm mb-2">{cert.name}</h4>
                      <div className="flex items-center justify-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cert.type === 'Free' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                          {cert.type}
                        </span>
                        <span className="text-gray-600 text-sm font-semibold">{cert.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CareerGuidance;
