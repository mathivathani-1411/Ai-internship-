import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Users, Building2, Briefcase, TrendingUp, Activity } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const AdminAnalytics = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEmployers: 0,
    totalInternships: 0,
    totalApplications: 0,
    successRate: 0,
    pendingApprovals: 0
  });
  
  const [growthData, setGrowthData] = useState([]);
  const [applicationTrend, setApplicationTrend] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [statusData, setStatusData] = useState([]);

  useEffect(() => {
    fetchAnalytics();
    fetchInternships();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/admin/analytics');
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      const rate = data.totalApplications ? Math.round((data.totalInternships / data.totalApplications) * 100) : 0;
      
      setStats({
        totalStudents: data.totalStudents || 0,
        totalEmployers: data.totalEmployers || 0,
        totalInternships: data.totalInternships || 0,
        totalApplications: data.totalApplications || 0,
        successRate: rate,
        pendingApprovals: data.pendingApprovals || 0
      });
      
      setGrowthData(data.monthlyData || []);
      setApplicationTrend((data.monthlyData || []).map(d => ({ month: d.month, applications: d.applications })));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchInternships = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/admin/internships');
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      // Calculate categoryData
      const categoryCounts = {};
      data.forEach(internship => {
        const cat = internship.category || 'Others';
        categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      });
      const colors = ['#0ea5e9', '#10b981', '#f59e0b', '#a855f7', '#6b7280'];
      const formattedCategoryData = Object.keys(categoryCounts).map((key, index) => ({
        name: key,
        value: categoryCounts[key],
        color: colors[index % colors.length]
      }));
      setCategoryData(formattedCategoryData);

      // Calculate statusData
      const statusCounts = { Active: 0, Pending: 0, Closed: 0 };
      data.forEach(internship => {
        const status = internship.status || 'Active';
        const formattedStatus = status.charAt(0).toUpperCase() + status.slice(1);
        if (statusCounts[formattedStatus] !== undefined) {
          statusCounts[formattedStatus]++;
        } else {
          statusCounts[formattedStatus] = 1;
        }
      });
      const formattedStatusData = Object.keys(statusCounts).map(key => ({
        name: key,
        value: statusCounts[key]
      }));
      setStatusData(formattedStatusData);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Platform Analytics</h1>
          <p className="text-gray-600 mt-1">Comprehensive insights and metrics</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="text-primary-600" size={24} />
              <span className="text-xs text-green-600 font-semibold">↑</span>
            </div>
            <p className="text-gray-600 text-sm">Total Students</p>
            <p className="text-3xl font-bold text-gray-800">{stats.totalStudents}</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <Building2 className="text-blue-600" size={24} />
              <span className="text-xs text-green-600 font-semibold">↑</span>
            </div>
            <p className="text-gray-600 text-sm">Total Employers</p>
            <p className="text-3xl font-bold text-gray-800">{stats.totalEmployers}</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <Briefcase className="text-green-600" size={24} />
              <span className="text-xs text-green-600 font-semibold">↑</span>
            </div>
            <p className="text-gray-600 text-sm">Total Internships</p>
            <p className="text-3xl font-bold text-gray-800">{stats.totalInternships}</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <Activity className="text-purple-600" size={24} />
              <span className="text-xs text-green-600 font-semibold">↑</span>
            </div>
            <p className="text-gray-600 text-sm">Applications</p>
            <p className="text-3xl font-bold text-gray-800">{stats.totalApplications}</p>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="text-orange-600" size={24} />
              <span className="text-xs text-green-600 font-semibold">↑</span>
            </div>
            <p className="text-gray-600 text-sm">Success Rate</p>
            <p className="text-3xl font-bold text-gray-800">{stats.successRate}%</p>
          </div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Platform Growth</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={growthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="students" stroke="#0ea5e9" strokeWidth={3} name="Students" />
                <Line type="monotone" dataKey="employers" stroke="#10b981" strokeWidth={3} name="Employers" />
                <Line type="monotone" dataKey="internships" stroke="#a855f7" strokeWidth={3} name="Internships" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Application Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={applicationTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="applications" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Internships by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Internship Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAnalytics;
