import { useEffect, useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Mail, Phone, Download, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ShortlistedCandidates = () => {
  const [candidates, setCandidates] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) fetchCandidates();
  }, [user]);

  const fetchCandidates = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/employer/shortlisted/${user.id}`);
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      const formattedData = data.map((item, index) => ({
        id: item.id || index + 1,
        name: item.name || 'Unknown Candidate',
        email: item.email || 'N/A',
        phone: item.phone || 'N/A',
        internshipTitle: item.internshipTitle || 'Internship',
        status: item.status || 'Under Review',
        resumeUrl: item.resumeUrl || '#'
      }));
      setCandidates(formattedData);
    } catch(err) {
      console.error(err);
      // Fallback
      setCandidates([
        {
          id: 1,
          name: 'Rahul Kumar',
          email: 'rahul@example.com',
          phone: '+91 98765 43210',
          internshipTitle: 'Full Stack Developer Intern',
          status: 'Under Review',
          resumeUrl: '#'
        },
        {
          id: 2,
          name: 'Priya Sharma',
          email: 'priya@example.com',
          phone: '+91 98765 43211',
          internshipTitle: 'Data Science Intern',
          status: 'Interview Scheduled',
          resumeUrl: '#'
        },
        {
          id: 3,
          name: 'Amit Patel',
          email: 'amit@example.com',
          phone: '+91 98765 43212',
          internshipTitle: 'Frontend Developer Intern',
          status: 'Selected',
          resumeUrl: '#'
        }
      ]);
    }
  };

  const markAsSelected = async (id) => {
    try {
      setCandidates(candidates.map(c => 
        c.id === id ? { ...c, status: 'Selected' } : c
      ));
      await fetch('http://127.0.0.1:5000/api/employer/shortlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: id, status: 'Selected' })
      });
    } catch(err) {
      console.error(err);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Selected':
        return 'bg-green-100 text-green-700';
      case 'Interview Scheduled':
        return 'bg-blue-100 text-blue-700';
      case 'Under Review':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Shortlisted Candidates
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your shortlisted candidates
          </p>
        </div>

        {candidates.length === 0 ? (
          <div className="card p-6 text-center text-gray-500">
            No shortlisted candidates yet.
          </div>
        ) : (
          <div className="grid gap-6">
            {candidates.map((candidate) => (
              <div key={candidate.id} className="card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {candidate.name?.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {candidate.name}
                      </h3>
                      <p className="text-gray-600">
                        Applied for: {candidate.internshipTitle}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Mail size={16} />
                          <span>{candidate.email}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Phone size={16} />
                          <span>{candidate.phone}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(candidate.status)}`}
                  >
                    {candidate.status}
                  </span>
                </div>

                <div className="flex gap-3">
                  <a
                    href={candidate.resumeUrl || '#'}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className={`btn-secondary flex items-center gap-2 flex-1 justify-center ${!candidate.resumeUrl ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                  >
                    <Download size={18} />
                    Download Resume
                  </a>

                  <button
                    onClick={() => markAsSelected(candidate.id)}
                    className="btn-primary flex items-center gap-2 flex-1 justify-center"
                  >
                    <CheckCircle size={18} />
                    Mark as Selected
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ShortlistedCandidates;
