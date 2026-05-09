import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Users, Building2, Briefcase, TrendingUp } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEmployers: 0,
    totalInternships: 0,
    activeApplications: 0,
    pendingApprovals: 0
  });

  const [monthlyData, setMonthlyData] = useState([]);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/admin/analytics');
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      setStats({
        totalStudents: data.totalStudents || 0,
        totalEmployers: data.totalEmployers || 0,
        totalInternships: data.totalInternships || 0,
        activeApplications: data.totalApplications || 0,
        pendingApprovals: data.pendingApprovals || 0
      });
      setMonthlyData(data.monthlyData || []);
    } catch (err) {
      console.error(err);
      setStats({ totalStudents: 0, totalEmployers: 0, totalInternships: 0, activeApplications: 0, pendingApprovals: 0 });
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">

        <div>
          <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Platform overview and management</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Students</p>
                <p className="text-3xl font-bold text-primary-600">{stats.totalStudents}</p>
              </div>
              <div className="gradient-bg p-3 rounded-lg">
                <Users className="text-white" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Employers</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalEmployers}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Building2 className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Internships</p>
                <p className="text-3xl font-bold text-green-600">{stats.totalInternships}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Briefcase className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Applications</p>
                <p className="text-3xl font-bold text-purple-600">{stats.activeApplications}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <TrendingUp className="text-purple-600" size={24} />
              </div>
            </div>
          </div>

        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Platform Growth</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="students" stroke="#0ea5e9" strokeWidth={2} />
                <Line type="monotone" dataKey="internships" stroke="#a855f7" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Monthly Applications</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="applications" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

        {/* Pending Approvals */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Pending Approvals</h3>
            <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full font-semibold">
              {stats.pendingApprovals} Pending
            </span>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
