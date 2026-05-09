import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Calendar, Building2, Eye } from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ApplicationTracker = () => {
  const [applications, setApplications] = useState([]);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) fetchApplications();
  }, [user]);

  const fetchApplications = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/student/applications/${user.id}`);
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      const formattedData = data.map((item, index) => ({
        id: item.id || index + 1,
        internshipTitle: item.internshipTitle,
        companyName: item.company || 'Unknown Company',
        appliedDate: new Date(item.appliedAt || Date.now()).toISOString().split('T')[0],
        status: item.status.charAt(0).toUpperCase() + item.status.slice(1) // Capitalize status
      }));
      setApplications(formattedData);
    } catch (err) {
      console.error(err);
      setApplications([]);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Selected':
        return 'bg-green-100 text-green-700';
      case 'Shortlisted':
        return 'bg-blue-100 text-blue-700';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'Rejected':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const pendingCount = applications.filter(a => a.status === 'Pending').length;
  const shortlistedCount = applications.filter(a => a.status === 'Shortlisted').length;
  const selectedCount = applications.filter(a => a.status === 'Selected').length;
  const rejectedCount = applications.filter(a => a.status === 'Rejected').length;

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Application Tracker
          </h1>
          <p className="text-gray-600 mt-1">
            Track all your internship applications
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          <div className="card p-4 text-center">
            <p className="text-3xl font-bold text-yellow-600">{pendingCount}</p>
            <p className="text-gray-600 text-sm mt-1">Pending</p>
          </div>

          <div className="card p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">{shortlistedCount}</p>
            <p className="text-gray-600 text-sm mt-1">Shortlisted</p>
          </div>

          <div className="card p-4 text-center">
            <p className="text-3xl font-bold text-green-600">{selectedCount}</p>
            <p className="text-gray-600 text-sm mt-1">Selected</p>
          </div>

          <div className="card p-4 text-center">
            <p className="text-3xl font-bold text-red-600">{rejectedCount}</p>
            <p className="text-gray-600 text-sm mt-1">Rejected</p>
          </div>

        </div>

        {/* Applications Table */}
        <div className="card p-6">
          <h3 className="text-xl font-bold mb-4">All Applications</h3>

          {applications.length === 0 ? (
            <p className="text-center text-gray-500">
              You have not applied to any internships yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Internship</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Company</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Applied Date</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">

                      <td className="px-6 py-4 font-medium text-gray-800">
                        {app.internshipTitle}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Building2 size={16} className="text-gray-400" />
                          <span className="text-gray-700">
                            {app.companyName}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar size={16} />
                          <span>{app.appliedDate}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(app.status)}`}>
                          {app.status}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <button
                        className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
                        onClick={() => setSelectedApplication(app)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selectedApplication && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Application Details</h2>
                    <p className="text-sm text-gray-500">Review the selected internship application details.</p>
                  </div>
                  <button
                    className="text-gray-500 hover:text-gray-900"
                    onClick={() => setSelectedApplication(null)}
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-4 text-gray-700">
                  <div>
                    <p className="text-sm font-semibold text-gray-500">Internship</p>
                    <p className="text-lg font-semibold text-gray-900">{selectedApplication.internshipTitle}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Company</p>
                      <p>{selectedApplication.companyName || selectedApplication.company || 'Unknown Company'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Applied Date</p>
                      <p>{selectedApplication.appliedDate || selectedApplication.appliedAt || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Status</p>
                      <p>{selectedApplication.status}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-500">Application ID</p>
                      <p>{selectedApplication.id || selectedApplication._id || 'N/A'}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-500">Notes</p>
                    <p>{selectedApplication.notes || selectedApplication.description || 'No additional details available.'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </DashboardLayout>
  );
};

export default ApplicationTracker;
