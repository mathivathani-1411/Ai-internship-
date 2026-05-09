import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Edit, Trash2, Eye, ToggleLeft, ToggleRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ManageInternships = () => {
  const [internships, setInternships] = useState([]);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) fetchInternships();
  }, [user]);

  const fetchInternships = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/employer/internships?employerId=${user.id}`);
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      const formattedData = data.map((item, index) => ({
        ...item,
        _id: item.id || `internship-${index}`,
        title: item.title || "Untitled Internship",
        status: item.status === 'active' ? 'Active' : 'Closed',
        applicationsCount: 0, // Mock metric
        views: 0, // Mock metric
        createdAt: item.createdAt || new Date().toISOString()
      }));
      setInternships(formattedData);
    } catch (err) {
      console.error(err);
      setInternships([]);
    }
  };

  const deleteInternship = (id) => {
    if (confirm('Are you sure you want to delete this internship?')) {
      setInternships(internships.filter(i => i._id !== id));
    }
  };

  const toggleStatus = (id) => {
    setInternships(internships.map(i => 
      i._id === id ? { ...i, status: i.status === 'Active' ? 'Closed' : 'Active' } : i
    ));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "bg-green-100 text-green-700";
      case "Closed":
        return "bg-red-100 text-red-700";
      case "Draft":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Manage Internships
            </h1>
            <p className="text-gray-600 mt-1">
              View and manage your posted internships
            </p>
          </div>
          <button
            onClick={() => navigate("/employer/post-internship")}
            className="btn-primary"
          >
            Post New Internship
          </button>
        </div>

        <div className="card p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Applications
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Views
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Posted
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {internships.map((internship) => (
                  <tr key={internship._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-800">
                      {internship.title}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                          internship.status
                        )}`}
                      >
                        {internship.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {internship.applicationsCount}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {internship.views}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {new Date(internship.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            navigate(`/employer/internship/${internship._id}`)
                          }
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() =>
                            navigate(
                              `/employer/edit-internship/${internship._id}`,
                              { state: { internship } }
                            )
                          }
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                        >
                          <Edit size={18} />
                        </button>

                        <button
                          onClick={() => toggleStatus(internship._id)}
                          className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        >
                          {internship.status === "Active" ? (
                            <ToggleRight size={18} />
                          ) : (
                            <ToggleLeft size={18} />
                          )}
                        </button>

                        <button
                          onClick={() => deleteInternship(internship._id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {internships.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-8 text-gray-500"
                    >
                      No internships found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManageInternships;
