import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { TrendingUp, BookOpen, ExternalLink } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';

const SkillGapAnalysis = () => {
  const { user } = useAuth();
  const [skillData, setSkillData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    if (user?.id) handleGenerateAnalysis();
  }, [user]);

  const handleGenerateAnalysis = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/student/skill-gap?studentId=${user.id}`);
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      // Handle both array and object response formats
      if (Array.isArray(data)) {
        setSkillData(data);
        setAnalysis({ currentSkills: [], missingSkills: [] });
      } else {
        setSkillData(data.gaps || []);
        setAnalysis({
          currentSkills: data.currentSkills || [],
          missingSkills: data.missingSkills || []
        });
      }
    } catch(err) {
      console.error(err);
      setSkillData([]);
      setAnalysis({ currentSkills: [], missingSkills: [] });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Skill Gap Analysis
            </h1>
            <p className="text-gray-600 mt-1">
              Identify and bridge your skill gaps
            </p>
          </div>

          <button onClick={handleGenerateAnalysis} className="btn-primary">
            Generate Analysis
          </button>
        </div>

        {/* Empty State */}
        {loading && (
          <div className="card p-10 text-center">
            <p className="text-gray-600">Analyzing your skills...</p>
          </div>
        )}

        {/* Chart */}
        {skillData.length > 0 && (
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">
              Current vs Required Skills
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={skillData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="skill" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="current"
                  fill="#0ea5e9"
                  name="Current Level"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="required"
                  fill="#a855f7"
                  name="Required Level"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Skill Table */}
        {skillData.length > 0 && (
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">
              Detailed Analysis
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Skill
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Current Level
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Required Level
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Gap
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Priority
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {skillData.map((skill, idx) => {
                    const gap = skill.required - skill.current;

                    return (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-800">
                          {skill.skill}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-500 h-2 rounded-full"
                                style={{ width: `${skill.current}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">
                              {skill.current}%
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-purple-500 h-2 rounded-full"
                                style={{ width: `${skill.required}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">
                              {skill.required}%
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              gap > 20
                                ? 'bg-red-100 text-red-700'
                                : gap > 10
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {gap}%
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              gap > 20
                                ? 'bg-red-100 text-red-700'
                                : gap > 10
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-green-100 text-green-700'
                            }`}
                          >
                            {gap > 20
                              ? 'High'
                              : gap > 10
                              ? 'Medium'
                              : 'Low'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Learning Resources */}
        {skillData.length > 0 && (
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <BookOpen className="text-primary-600" />
              Suggested Learning Resources
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              {skillData.map((skill, idx) => {
                const gap = skill.required - skill.current;

                if (gap <= 0) return null;

                return (
                  <div
                    key={idx}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <h4 className="font-bold text-gray-800 mb-2">
                      {skill.skill} Mastery
                    </h4>

                    <p className="text-sm text-gray-600 mb-3">
                      Bridge the {gap}% gap with learning resources
                    </p>

                    <div className="space-y-2">
                      <a
                        href="#"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm"
                      >
                        <ExternalLink size={16} />
                        <span>Official Documentation</span>
                      </a>

                      <a
                        href="#"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm"
                      >
                        <ExternalLink size={16} />
                        <span>Complete Online Course</span>
                      </a>

                      <a
                        href="#"
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700 text-sm"
                      >
                        <ExternalLink size={16} />
                        <span>Practice Projects</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default SkillGapAnalysis;
