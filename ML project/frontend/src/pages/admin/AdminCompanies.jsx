import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Building2, CheckCircle, XCircle } from "lucide-react";
import { adminAPI } from "../../services/api";

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Companies
  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = () => {
    setTimeout(() => {
      setCompanies([
        {
          _id: '1',
          companyName: 'Tech Solutions Inc',
          email: 'contact@techsolutions.com',
          status: 'pending'
        },
        {
          _id: '2',
          companyName: 'Analytics Pro',
          email: 'hr@analyticspro.com',
          status: 'approved'
        },
        {
          _id: '3',
          companyName: 'Design Studio',
          email: 'info@designstudio.com',
          status: 'pending'
        },
        {
          _id: '4',
          companyName: 'Code Masters',
          email: 'jobs@codemasters.com',
          status: 'rejected'
        }
      ]);
      setLoading(false);
    }, 300);
  };

  // Approve Company
  const handleApprove = (id) => {
    setCompanies(companies.map(c => 
      c._id === id ? { ...c, status: 'approved' } : c
    ));
  };

  // Reject Company
  const handleReject = (id) => {
    setCompanies(companies.map(c => 
      c._id === id ? { ...c, status: 'rejected' } : c
    ));
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Company Approvals
          </h1>
          <p className="text-gray-600 mt-1">
            Review and manage registered companies
          </p>
        </div>

        {loading ? (
          <p className="text-gray-600">Loading companies...</p>
        ) : companies.length === 0 ? (
          <p className="text-gray-600">No companies found.</p>
        ) : (
          <div className="grid gap-6">
            {companies.map((company) => (
              <div
                key={company._id}
                className="card p-6 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="text-primary-600" />
                      <h3 className="text-xl font-bold text-gray-800">
                        {company.companyName}
                      </h3>
                    </div>

                    <p className="text-gray-600 mb-2">
                      {company.email}
                    </p>

                    <p className="text-gray-700">
                      Status:{" "}
                      <span
                        className={`font-semibold ${
                          company.status === "approved"
                            ? "text-green-600"
                            : company.status === "rejected"
                            ? "text-red-600"
                            : "text-yellow-600"
                        }`}
                      >
                        {company.status}
                      </span>
                    </p>
                  </div>

                  {company.status === "pending" && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApprove(company._id)}
                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                      >
                        <CheckCircle size={18} />
                        Approve
                      </button>

                      <button
                        onClick={() => handleReject(company._id)}
                        className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                      >
                        <XCircle size={18} />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminCompanies;
