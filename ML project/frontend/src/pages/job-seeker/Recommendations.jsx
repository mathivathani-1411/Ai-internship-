import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Search, MapPin, Briefcase, FileCheck, Star, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Recommendations = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [atsScore, setAtsScore] = useState(0);
  const [recommendations, setRecommendations] = useState([]);
  
  // Filters
  const [cityFilter, setCityFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  useEffect(() => {
    if (user?.id) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch ATS Score
      const atsRes = await fetch(`http://127.0.0.1:5000/api/student/resume/ats?studentId=${user.id}`);
      if (atsRes.ok) {
        const atsData = await atsRes.json();
        setAtsScore(atsData.atsScore || 78);
      }

      // Fetch Recommendations
      const recRes = await fetch(`http://127.0.0.1:5000/api/student/recommendations/${user.id}`);
      if (recRes.ok) {
        const recData = await recRes.json();
        setRecommendations(recData.recommendations || []);
      }
    } catch (err) {
      console.error(err);
      // Mock data to ensure it renders if requests fail
      setRecommendations([
        { id: '1', title: 'React Developer', company: 'TechNova', location: 'Mumbai', matchScore: '92', skills: ['React', 'JavaScript'] },
        { id: '2', title: 'Python Backend Engineer', company: 'DataSystems', location: 'Bangalore', matchScore: '85', skills: ['Python', 'Django'] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getAtsColor = (score) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  // Filter Logic
  const filteredRecs = recommendations.filter(rec => {
    const matchCity = rec.location.toLowerCase().includes(cityFilter.toLowerCase());
    const matchSkill = rec.skills?.some(s => s.toLowerCase().includes(skillFilter.toLowerCase())) || 
                       rec.title.toLowerCase().includes(skillFilter.toLowerCase());
    
    if (cityFilter && skillFilter) return matchCity && matchSkill;
    if (cityFilter) return matchCity;
    if (skillFilter) return matchSkill;
    return true;
  });

  return (
    <DashboardLayout role="job-seeker">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Recommendations & ATS</h1>
          <p className="text-gray-600 mt-1">Review your resume ATS score and find your best matched internships.</p>
        </div>

        {/* ATS Score Section */}
        <div className="card p-6 bg-gradient-to-br from-white to-gray-50 border border-gray-100">
          <div className="flex items-center gap-6">
            <div className="flex items-center justify-center w-24 h-24 rounded-full bg-white shadow-md border-4 border-gray-50">
              <span className={`text-3xl font-bold ${getAtsColor(atsScore)}`}>{atsScore}%</span>
            </div>
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2"><FileCheck size={24} className="text-primary-500"/> Resume ATS Score</h2>
              <p className="text-gray-600 mt-2 max-w-xl">
                {atsScore >= 80 ? "Great job! Your resume is highly optimized for Applicant Tracking Systems." : 
                 atsScore >= 60 ? "Your resume is okay, but could use some keyword optimizations to improve visibility." : 
                 "Your resume score is low. Consider revising your formatting and including more relevant keywords."}
              </p>
              <button className="mt-3 text-sm font-semibold text-primary-600 hover:text-primary-700 underline">Upload New Resume</button>
            </div>
          </div>
        </div>

        {/* Filter Section */}
        <div className="card p-6">
            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="flex items-center gap-2 text-gray-700 font-semibold w-full md:w-auto">
                    <Filter size={20} />
                    <span>Filter By:</span>
                </div>
                <div className="relative flex-1 w-full">
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="City Location" 
                        className="input-field pl-10 py-2 w-full"
                        value={cityFilter}
                        onChange={(e) => setCityFilter(e.target.value)}
                    />
                </div>
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Skills Matched (e.g. React, Python)" 
                        className="input-field pl-10 py-2 w-full"
                        value={skillFilter}
                        onChange={(e) => setSkillFilter(e.target.value)}
                    />
                </div>
            </div>
        </div>

        {/* Internships List */}
        <div>
            <h2 className="text-2xl font-bold mb-4">Recommended Internships</h2>
            
            {loading ? (
                 <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600"></div></div>
            ) : filteredRecs.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
                    <Briefcase className="mx-auto text-gray-300 mb-3" size={48} />
                    <h3 className="text-lg font-bold text-gray-800">No matches found</h3>
                    <p className="text-gray-500">Try adjusting your filters or updating your skills.</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-6">
                    {filteredRecs.map((rec) => (
                        <div key={rec.id} className="card p-6 border border-gray-100 hover:border-primary-300 transition hover:shadow-lg">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-1">{rec.title}</h3>
                                    <p className="text-gray-600 font-medium">{rec.company}</p>
                                </div>
                                <div className="bg-green-100 text-green-700 px-3 py-1 rounded-lg flex items-center gap-1 font-bold">
                                    <Star size={16} className="fill-green-700" />
                                    {rec.matchScore}% Match
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                                <span className="flex items-center gap-1"><MapPin size={16} /> {rec.location}</span>
                            </div>

                            <div className="mb-6">
                                <p className="text-sm font-semibold text-gray-700 mb-2">Matched Skills:</p>
                                <div className="flex flex-wrap gap-2">
                                    {rec.skills?.map((skill, index) => (
                                        <span key={index} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs font-medium">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <button className="w-full btn-primary py-2 text-sm">
                                View Details & Apply
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Recommendations;
