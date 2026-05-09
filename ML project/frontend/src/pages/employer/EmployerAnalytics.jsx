import DashboardLayout from '../../layouts/DashboardLayout';
import { TrendingUp, Users, Briefcase, Eye } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const EmployerAnalytics = () => {
  const monthlyData = [
    { month: 'Jan', applications: 20, views: 150 },
    { month: 'Feb', applications: 35, views: 280 },
    { month: 'Mar', applications: 50, views: 420 },
    { month: 'Apr', applications: 75, views: 580 },
    { month: 'May', applications: 127, views: 750 },
  ];

  const internshipPerformance = [
    { name: 'Full Stack Dev', applications: 45, views: 230 },
    { name: 'Data Science', applications: 32, views: 180 },
    { name: 'Frontend Dev', applications: 28, views: 150 },
    { name: 'Backend Dev', applications: 22, views: 120 },
  ];

  const applicationStatus = [
    { name: 'Pending', value: 45, color: '#fbbf24' },
    { name: 'Shortlisted', value: 18, color: '#3b82f6' },
    { name: 'Selected', value: 8, color: '#10b981' },
    { name: 'Rejected', value: 56, color: '#ef4444' },
  ];

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Analytics</h1>
          <p className="text-gray-600 mt-1">Detailed insights and performance metrics</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Applications</p>
                <p className="text-3xl font-bold text-primary-600">127</p>
                <p className="text-sm text-green-600 mt-1">↑ 23% from last month</p>
              </div>
              <div className="gradient-bg p-3 rounded-lg">
                <Users className="text-white" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Profile Views</p>
                <p className="text-3xl font-bold text-blue-600">750</p>
                <p className="text-sm text-green-600 mt-1">↑ 15% from last month</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <Eye className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active Internships</p>
                <p className="text-3xl font-bold text-green-600">5</p>
                <p className="text-sm text-gray-600 mt-1">2 closing soon</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Briefcase className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Avg Response Rate</p>
                <p className="text-3xl font-bold text-purple-600">68%</p>
                <p className="text-sm text-green-600 mt-1">↑ 5% from last month</p>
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
            <h3 className="text-xl font-bold mb-4">Applications & Views Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="applications" stroke="#0ea5e9" strokeWidth={3} name="Applications" />
                <Line type="monotone" dataKey="views" stroke="#a855f7" strokeWidth={3} name="Views" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Application Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={applicationStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  dataKey="value"
                >
                  {applicationStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-xl font-bold mb-4">Internship Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={internshipPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="applications" fill="#0ea5e9" radius={[8, 8, 0, 0]} name="Applications" />
              <Bar dataKey="views" fill="#a855f7" radius={[8, 8, 0, 0]} name="Views" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EmployerAnalytics;
