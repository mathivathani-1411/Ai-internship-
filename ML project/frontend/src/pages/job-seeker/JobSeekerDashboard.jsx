import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { TrendingUp, Briefcase, CheckCircle, Target } from 'lucide-react';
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
} from 'recharts';

import { useAuth } from '../../context/AuthContext';

const JobSeekerDashboard = () => {
  const { user } = useAuth();
  const [userName, setUserName] = useState('');
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [recommendedCount, setRecommendedCount] = useState(0);
  const [applicationsCount, setApplicationsCount] = useState(0);
  const [matchScore, setMatchScore] = useState(0);
  const [skillData, setSkillData] = useState([]);
  const [applicationData, setApplicationData] = useState([]);
  const [aiSuggestion, setAiSuggestion] = useState('');

  useEffect(() => {
    if (user?.id) fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/student/profile/${user.id}`);
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();

      setUserName(data.name || '');
      setProfileCompletion(data.profileCompletion || 0);
      setRecommendedCount(data.recommendedCount || 0);
      setApplicationsCount(data.applications || 0);
      setMatchScore(data.matchScore || 0);

      const skillsArr = Array.isArray(data.skills) ? data.skills : [];
      setSkillData(skillsArr.map(s => ({ name: s.trim(), value: 0 })));

      setApplicationData([
        { name: 'Pending', value: data.pendingApplications || 0, color: '#fbbf24' },
        { name: 'Shortlisted', value: data.shortlistedApplications || 0, color: '#3b82f6' },
        { name: 'Selected', value: data.selectedApplications || 0, color: '#10b981' }
      ]);
      setAiSuggestion(data.aiSuggestion || '');
    } catch (err) {
      console.error(err);
      setUserName('');
      setProfileCompletion(0);
      setRecommendedCount(0);
      setApplicationsCount(0);
      setMatchScore(0);
      setSkillData([]);
    }
  };

  return (
    <DashboardLayout role="job-seeker">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Welcome Back{userName ? `, ${userName}` : ''}!
          </h1>
          <p className="text-gray-600 mt-1">
            Your job search journey overview
          </p>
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

        {/* Charts */}
        {(skillData.length > 0 || applicationData.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {skillData.length > 0 && (
              <div className="card p-6">
                <h3 className="text-xl font-bold mb-4">Your Skills Overview</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={skillData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {applicationData.some(d => d.value > 0) && (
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
            )}
          </div>
        )}

        {/* Empty state if no data */}
        {skillData.length === 0 && (
          <div className="card p-8 text-center text-gray-500">
            <Briefcase className="mx-auto mb-4 text-gray-300" size={48} />
            <h3 className="text-lg font-semibold mb-2">Complete your profile to get started</h3>
            <p className="text-sm">Add your skills and start applying to get personalized recommendations.</p>
          </div>
        )}

        {/* AI Suggestion */}
        {aiSuggestion && (
          <div className="card p-6 bg-gradient-to-r from-primary-50 to-secondary-50 border-l-4 border-primary-500">
            <h3 className="text-xl font-bold mb-2 text-primary-700">
              🤖 AI Suggestion
            </h3>
            <p className="text-gray-700">{aiSuggestion}</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default JobSeekerDashboard;
