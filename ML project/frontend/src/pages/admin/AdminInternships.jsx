import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Briefcase, CheckCircle, XCircle, Eye, AlertTriangle } from 'lucide-react';
import API from '../../services/api';

const AdminInternships = () => {
  const [internships, setInternships] = useState([]);

  useEffect(() => {
    fetchInternships();
  }, []);

  const fetchInternships = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/admin/internships');
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      const formattedData = data.map((item, index) => ({
        id: item.id || index + 1,
        title: item.title,
        companyName: item.company || 'Unknown Company',
        applicationCount: 0, // mock since backend doesn't link applications to internship yet
        createdAt: new Date().toISOString().split('T')[0], // mock date
        status: item.status === 'active' ? 'Verified' : 'Pending',
        flagged: false
      }));
      setInternships(formattedData);
    } catch(err) {
      console.error(err);
      setInternships([]);
    }
  };

  const updateStatus = (id, status) => {
    setInternships(internships.map(i => 
      i.id === id ? { ...i, status } : i
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Verified':
        return 'bg-green-100 text-green-700';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'Rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const verifiedCount = internships.filter(i => i.status === 'Verified').length;
  const pendingCount = internships.filter(i => i.status === 'Pending').length;
  const flaggedCount = internships.filter(i => i.flagged).length;
  const totalCount = internships.length;

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Internship Management
            </h1>
            <p className="text-gray-600 mt-1">
              Verify and moderate internship listings
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{verifiedCount}</p>
            <p className="text-gray-600 text-sm">Verified</p>
          </div>

          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            <p className="text-gray-600 text-sm">Pending</p>
          </div>

          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-red-600">{flaggedCount}</p>
            <p className="text-gray-600 text-sm">Flagged</p>
          </div>

          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{totalCount}</p>
            <p className="text-gray-600 text-sm">Total</p>
          </div>
        </div>

        {/* Internships Table */}
        <div className="card p-6">
          <h3 className="text-xl font-bold mb-4">All Internships</h3>

          {internships.length === 0 ? (
            <p className="text-center text-gray-500">
              No internships available.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Internship</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Company</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Applications</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Posted</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {internships.map((internship) => (
                    <tr
                      key={internship.id}
                      className={`hover:bg-gray-50 ${internship.flagged ? 'bg-red-50' : ''}`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Briefcase size={18} className="text-gray-400" />
                          <span className="font-medium text-gray-800">
                            {internship.title}
                          </span>
                          {internship.flagged && (
                            <AlertTriangle size={18} className="text-red-600" />
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {internship.companyName}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {internship.applicationCount}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {internship.createdAt}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(internship.status)}`}>
                          {internship.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                            <Eye size={18} />
                          </button>

                          {internship.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => updateStatus(internship.id, 'Verified')}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                              >
                                <CheckCircle size={18} />
                              </button>

                              <button
                                onClick={() => updateStatus(internship.id, 'Rejected')}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                              >
                                <XCircle size={18} />
                              </button>
                            </>
                          )}

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminInternships;
