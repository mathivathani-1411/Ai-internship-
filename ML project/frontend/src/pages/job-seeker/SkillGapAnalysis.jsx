import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Target, BookOpen, AlertCircle, PlayCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SkillGapAnalysis = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [gaps, setGaps] = useState({
    missingSkills: [],
    learningResources: [],
    analysisText: ''
  });

  useEffect(() => {
    if (user?.id) {
      fetchSkillGap();
    }
  }, [user]);

  const fetchSkillGap = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/student/skill-gap?studentId=${user.id}`);
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      
      // Handle both array and object response formats
      let gaps = [];
      let missingSkills = [];
      
      if (Array.isArray(data)) {
        gaps = data;
        missingSkills = gaps.filter(g => g.required > g.current).map(g => g.skill);
      } else {
        gaps = data.gaps || [];
        missingSkills = data.missingSkills || [];
      }
      
      setGaps({
        analysisText: `We identified ${missingSkills.length} key skills you should develop to improve your job readiness.`,
        missingSkills: missingSkills,
        learningResources: missingSkills.map(skill => ({
          title: `${skill} Mastery Course`,
          type: 'Course',
          url: '#',
          duration: '2-4 Weeks'
        }))
      });
    } catch (err) {
      console.error(err);
      // Fallback mock data
      setGaps({
          analysisText: "Based on your current resume and the internships you are targeting, we identified a few key areas for improvement.",
          missingSkills: ['Docker', 'Next.js', 'PostgreSQL'],
          learningResources: [
              { title: 'Next.js 14 Full Course', type: 'Video', url: 'https://youtube.com', duration: '4 Hours' },
              { title: 'PostgreSQL Database Tutorial', type: 'Video', url: 'https://youtube.com', duration: '2 Hours' },
              { title: 'Docker & Kubernetes', type: 'Course', url: 'https://udemy.com', duration: 'Self-paced' }
          ]
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="job-seeker">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Skill Gap Analysis</h1>
          <p className="text-gray-600 mt-1">Discover what skills you need to land your dream internship.</p>
        </div>

        {loading ? (
             <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
        ) : (
            <>
                <div className="card p-6 border-l-4 border-yellow-500 bg-yellow-50/50">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-2 text-yellow-800">
                        <AlertCircle size={24} /> AI Analysis
                    </h2>
                    <p className="text-gray-700 leading-relaxed">
                        {gaps.analysisText}
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 card p-6 h-fit bg-gradient-to-b from-white to-gray-50 border border-gray-100">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Target className="text-red-500" size={20} /> Skills to Develop
                        </h3>
                        <ul className="space-y-3">
                            {gaps.missingSkills.map((skill, index) => (
                                <li key={index} className="flex items-start gap-2 text-gray-700 font-medium">
                                    <div className="mt-1 w-2 h-2 rounded-full bg-red-400"></div>
                                    {skill}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="md:col-span-2 card p-6">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2 border-b pb-2">
                            <BookOpen className="text-primary-500" size={20} /> Recommended Learning Resources
                        </h3>
                        <div className="space-y-4">
                            {gaps.learningResources.map((resource, index) => (
                                <div key={index} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:shadow-md transition bg-white">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-full ${resource.type === 'Video' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                                            {resource.type === 'Video' ? <PlayCircle size={24} /> : <BookOpen size={24} />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800">{resource.title}</h4>
                                            <p className="text-sm text-gray-500 font-medium flex gap-3 mt-1">
                                                <span>{resource.type}</span>
                                                <span>•</span>
                                                <span>{resource.duration}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <a href={resource.url} target="_blank" rel="noopener noreferrer" className="btn-secondary px-3 py-1.5 text-sm flex items-center gap-1">
                                        Start <ExternalLink size={14} />
                                    </a>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SkillGapAnalysis;
