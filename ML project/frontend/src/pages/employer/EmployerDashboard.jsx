import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Briefcase, Users, CheckCircle, Eye } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { useAuth } from "../../context/AuthContext";

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    activeInternships: 0,
    totalApplications: 0,
    shortlisted: 0,
    profileViews: 0,
  });

  const [applicationTrend, setApplicationTrend] = useState([]);
  const [internshipStats, setInternshipStats] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);

  useEffect(() => {
    if (user?.id) fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/employer/analytics?employerId=${user.id}`);
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      setStats({
        activeInternships: data.stats?.activeInternships || 0,
        totalApplications: data.stats?.totalApplications || 0,
        shortlisted: data.stats?.shortlisted || 0,
        profileViews: data.stats?.profileViews || 0,
      });
      setApplicationTrend(data.applicationTrend || []);
      setInternshipStats(data.internshipStats || []);
      setRecentApplications(data.recentApplications || []);
    } catch(err) {
      console.error(err);
      setStats({ activeInternships: 0, totalApplications: 0, shortlisted: 0, profileViews: 0 });
    }
  };

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Employer Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your internship postings and candidates
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active Internships</p>
                <p className="text-3xl font-bold text-primary-600">
                  {stats.activeInternships}
                </p>
              </div>
              <div className="gradient-bg p-3 rounded-lg">
                <Briefcase className="text-white" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Applications</p>
                <p className="text-3xl font-bold text-blue-600">
                  {stats.totalApplications}
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Users className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Shortlisted</p>
                <p className="text-3xl font-bold text-green-600">
                  {stats.shortlisted}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Profile Views</p>
                <p className="text-3xl font-bold text-purple-600">
                  {stats.profileViews}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Eye className="text-purple-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Application Trend</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={applicationTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="applications"
                  stroke="#0ea5e9"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Internship Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={internshipStats}>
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
        </div>

        {/* Recent Applications */}
        <div className="card p-6">
          <h3 className="text-xl font-bold mb-4">Recent Applications</h3>
          <div className="space-y-3">
            {recentApplications.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {app.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    Applied for {app.position}
                  </p>
                </div>
                <button className="btn-secondary py-2 px-4">
                  View Profile
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmployerDashboard;
