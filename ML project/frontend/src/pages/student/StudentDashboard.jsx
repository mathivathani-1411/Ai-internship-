import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { TrendingUp, Briefcase, CheckCircle, Target } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [userName, setUserName] = useState("");
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [recommendedCount, setRecommendedCount] = useState(0);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [matchScore, setMatchScore] = useState(0);
  const [skillData, setSkillData] = useState([]);
  const [applicationData, setApplicationData] = useState([]);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [topRecs, setTopRecs] = useState([]);

  useEffect(() => {
    if (user?.id) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch both profile and dashboard data concurrently
      const [profileResponse, dashboardResponse] = await Promise.all([
        fetch(`http://127.0.0.1:5000/api/student/profile/${user.id}`),
        fetch(`http://127.0.0.1:5000/api/student/dashboard/${user.id}`)
      ]);

      if (!profileResponse.ok || !dashboardResponse.ok) throw new Error('API Request Failed');
      
      const profileData = await profileResponse.json();
      const dashboardData = await dashboardResponse.json();
      
      setUserName(profileData.name || user?.name || '');
      setProfileCompletion(profileData.profileCompletion || 0); 
      
      setRecommendedCount(dashboardData.totalRecommendations || 0);
      setApplicationsCount(profileData.applications || 0);
      setMatchScore(dashboardData.avgMatchScore || 0);
      setTopRecs((dashboardData.topRecommendations || []).map(r => ({
        ...r,
        skills: Array.isArray(r.skills)
          ? r.skills
          : typeof r.skills === 'string'
          ? r.skills.split(',').map(s => s.trim()).filter(Boolean)
          : []
      })));
      
      const skillsArr = Array.isArray(profileData.skills) ? profileData.skills : [];
      setSkillData(skillsArr.map(s => ({ name: s.trim(), value: 0 }))); 
      
      setApplicationData([
        { name: 'Pending', value: profileData.pendingApplications || 0, color: '#fbbf24' },
        { name: 'Shortlisted', value: profileData.shortlistedApplications || 0, color: '#3b82f6' },
        { name: 'Selected', value: profileData.selectedApplications || 0, color: '#10b981' }
      ]);
      setAiSuggestion(profileData.aiSuggestion || (dashboardData.topRecommendations?.length > 0 ? `Consider applying to ${dashboardData.topRecommendations[0].title}!` : "Upload your resume to get AI suggestions."));
    } catch (err) {
      console.error(err);
      setUserName(user?.name || '');
      setProfileCompletion(0);
      setRecommendedCount(0);
      setApplicationsCount(0);
      setMatchScore(0);
      setSkillData([]);
    }
  };

  const handleApply = async (id) => {
    try {
      await fetch(`http://127.0.0.1:5000/api/student/apply/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: user.id })
      });
      alert('Applied successfully!');
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome Back, {userName}!
            </h1>
            <p className="text-gray-600 mt-1">
              Here's your internship journey overview
            </p>
          </div>
          <button 
            onClick={() => window.location.href='/student/recommendations'}
            className="btn-primary"
          >
            View All Recommendations
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Profile Completion</p>
                <p className="text-3xl font-bold text-primary-600">
                  {profileCompletion}%
                </p>
              </div>
              <div className="gradient-bg p-3 rounded-lg">
                <Target className="text-white" size={24} />
              </div>
            </div>
            <div className="mt-4 bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full"
                style={{ width: `${profileCompletion}%` }}
              ></div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Recommended</p>
                <p className="text-3xl font-bold text-secondary-600">
                  {recommendedCount}
                </p>
              </div>
              <div className="bg-secondary-100 p-3 rounded-lg">
                <Briefcase className="text-secondary-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Applications</p>
                <p className="text-3xl font-bold text-blue-600">
                  {applicationsCount}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <CheckCircle className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Avg Match Score</p>
                <p className="text-3xl font-bold text-green-600">
                  {matchScore}%
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <TrendingUp className="text-green-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Section (New) */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Top Recommended Internships</h3>
            <span className="text-sm text-primary-600 font-medium cursor-pointer" onClick={() => window.location.href='/student/recommendations'}>
              View More ➜
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topRecs.length > 0 ? (
              topRecs.map((intern) => (
                <div key={intern.id} className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-bold text-gray-800 mb-1">{intern.title}</h4>
                      <p className="text-sm text-gray-600">{intern.company}</p>
                    </div>
                    <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">
                      {intern.matchScore}% Match
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <span>{intern.location}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {intern.skills?.slice(0, 3).map((skill, idx) => (
                      <span key={idx} className="bg-gray-100 text-gray-600 text-[10px] px-2 py-0.5 rounded">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <button 
                    onClick={() => handleApply(intern.id)}
                    className="w-full py-2 bg-gray-50 text-primary-600 font-semibold rounded-lg hover:bg-primary-600 hover:text-white transition-colors"
                  >
                    Quick Apply
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-full py-8 text-center text-gray-500 italic">
                Wait a moment, we're generating AI matches for your profile...
              </div>
            )}
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Your Skills Overview</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={skillData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar
                  dataKey="value"
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Application Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={applicationData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label
                >
                  {applicationData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Suggestion */}
        <div className="card p-6 bg-gradient-to-r from-primary-50 to-secondary-50 border-l-4 border-primary-500">
          <h3 className="text-xl font-bold mb-2 text-primary-700">
            🤖 AI Suggestion
          </h3>
          <p className="text-gray-700">{aiSuggestion}</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
