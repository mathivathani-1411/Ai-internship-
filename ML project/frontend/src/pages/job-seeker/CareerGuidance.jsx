import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Compass, LightbulbIcon, Milestone, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CareerGuidance = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [guidance, setGuidance] = useState({
      summary: "",
      ideas: [],
      roadmapSteps: []
  });

  useEffect(() => {
    if (user?.id) fetchGuidance();
  }, [user]);

  const fetchGuidance = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/student/career-guidance?studentId=${user.id}`);
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      setGuidance({
          summary: `Based on your ${data.currentSkillLevel || 70}% skill level and ${data.readinessScore || 80}% job readiness, we recommend pursuing ${data.suggestedPath || 'Full Stack Development'}.`,
          ideas: [
              `Focus on developing skills in ${data.domains?.[0]?.missingSkills?.slice(0, 2).join(' and ') || 'key technologies'}.`,
              "Build a portfolio of 3-5 complete projects showcasing your skills.",
              "Network with professionals in your target domain through LinkedIn and tech events."
          ],
          roadmapSteps: data.roadmap?.map(phase => `Complete ${phase.phase}: Learn ${phase.skills.join(', ')} (${phase.duration || '2-3 months'})`) || [
              "Master foundational programming concepts and frameworks.",
              "Build real-world projects to gain practical experience.",
              "Optimize your resume and LinkedIn profile.",
              "Start applying for targeted roles."
          ]
      });

    } catch (err) {
      console.error(err);
      setGuidance({
          summary: "Based on your technical background and current market trends, software development roles such as Full Stack or Backend Engineering offer the best growth opportunities for you.",
          ideas: [
              "Contribute to open source organizations like GSOC to add massive weight to your resume.",
              "Start writing technical blogs on Medium or Hashnode to establish domain authority.",
              "Take mock interviews using platforms like Pramp or Interviewing.io."
          ],
          roadmapSteps: [
              "Master Data Structures and Algorithms focusing on strings, arrays, and graphs.",
              "Build a scalable microservices side-project.",
              "Deploy utilizing CI/CD pipelines and Docker containers.",
              "Start aggressively targeting seed-stage startups for internship roles."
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
          <h1 className="text-3xl font-bold text-gray-800">AI Career Guidance</h1>
          <p className="text-gray-600 mt-1">Personalized ideas and roadmaps to accelerate your career.</p>
        </div>

        {loading ? (
             <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>
        ) : (
            <div className="grid md:grid-cols-2 gap-6">
                
                <div className="space-y-6">
                    <div className="card p-6 border-t-4 border-primary-500 bg-gradient-to-b from-primary-50 to-white">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-4 text-primary-800">
                            <Compass size={24} /> Career Summary
                        </h2>
                        <p className="text-gray-700 leading-relaxed font-medium">
                            {guidance.summary}
                        </p>
                    </div>

                    <div className="card p-6">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-4 border-b pb-2">
                            <LightbulbIcon size={24} className="text-yellow-500" /> Best Career Ideas
                        </h2>
                        <ul className="space-y-4 mt-4">
                            {guidance.ideas.map((idea, index) => (
                                <li key={index} className="flex gap-3 text-gray-700">
                                    <div className="flex-shrink-0 mt-1 bg-yellow-100 text-yellow-700 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs">
                                        {index + 1}
                                    </div>
                                    <p className="leading-relaxed font-medium">{idea}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="card p-6 bg-gray-50 border border-gray-100 h-fit">
                    <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-indigo-800">
                        <Milestone size={24} /> Suggested Action Roadmap
                    </h2>

                    <div className="relative border-l-2 border-indigo-200 ml-3 space-y-8 pb-4">
                        {guidance.roadmapSteps.map((step, index) => (
                            <div key={index} className="relative pl-6">
                                <div className="absolute -left-3.5 top-0.5 bg-white rounded-full">
                                    <CheckCircle2 size={24} className="text-indigo-500 fill-indigo-100" />
                                </div>
                                <h3 className="font-bold text-gray-800 text-lg mb-1">Step {index + 1}</h3>
                                <p className="text-gray-600 font-medium">{step}</p>
                            </div>
                        ))}
                    </div>
                    
                    <button className="w-full mt-6 btn-primary py-3">
                        Mark Current Step as Complete
                    </button>
                </div>
            </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CareerGuidance;
