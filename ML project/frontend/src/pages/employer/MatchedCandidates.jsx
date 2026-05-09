import { useEffect, useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Star, Download, CheckCircle, GraduationCap } from "lucide-react";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const MatchedCandidates = () => {
  const { user } = useAuth();
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    fetchMatchedCandidates();
  }, []);

  const fetchMatchedCandidates = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/employer/matched/1');
      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();
      
      const formattedData = data.map((item, index) => ({
        _id: item.id || `candidate-${index}`,
        name: item.name,
        education: item.education || 'CS Student', // Optional fallback
        experience: item.experience || 'Entry Level',
        matchScore: item.matchScore || 0,
        skills: Array.isArray(item.skills) ? item.skills : (typeof item.skills === 'string' ? item.skills.split(',').map(s => s.trim()).filter(Boolean) : []),
        aiReason: item.aiReason || item.reason || 'Strong candidate.',
        resumeUrl: item.resumeUrl || '#'
      }));
      setCandidates(formattedData);
    } catch(err) {
      console.error(err);
      setCandidates([]);
    }
  };

  const shortlistCandidate = async (id) => {
    try {
      await fetch('http://127.0.0.1:5000/api/employer/shortlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          candidateId: id, 
          employerId: user?.id,
          internshipId: '1' // Mocking internship ID for now
        })
      });
      alert('Candidate shortlisted successfully!');
      setCandidates(candidates.filter(c => c._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to shortlist candidate');
    }
  };

  const getMatchColor = (score) => {
    if (score >= 90) return "text-green-600 bg-green-100";
    if (score >= 80) return "text-blue-600 bg-blue-100";
    return "text-yellow-600 bg-yellow-100";
  };

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            AI Matched Candidates
          </h1>
          <p className="text-gray-600 mt-1">
            Top candidates matched to your internship postings
          </p>
        </div>

        <div className="grid gap-6">
          {candidates.map((candidate) => (
            <div key={candidate._id} className="card p-6 hover:shadow-xl transition">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {candidate.name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-gray-800">
                      {candidate.name}
                    </h3>

                    <div className="flex items-center gap-2 mt-1">
                      <GraduationCap size={18} className="text-gray-500" />
                      <p className="text-gray-600">
                        {candidate.education}
                      </p>
                    </div>

                    <p className="text-sm text-gray-500 mt-1">
                      {candidate.experience}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Star
                    className="text-yellow-500"
                    size={24}
                    fill="currentColor"
                  />
                  <span
                    className={`px-4 py-2 rounded-full text-lg font-bold ${getMatchColor(
                      candidate.matchScore
                    )}`}
                  >
                    {candidate.matchScore}% Match
                  </span>
                </div>
              </div>

              {/* Skills */}
              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  Skills:
                </p>

                <div className="flex flex-wrap gap-2">
                  {candidate.skills?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* AI Reason */}
              <div className="bg-gradient-to-r from-primary-50 to-secondary-50 p-4 rounded-lg mb-4">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">
                    Why this candidate:
                  </span>{" "}
                  {candidate.aiReason}
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <a
                  href={candidate.resumeUrl || '#'}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className={`btn-secondary flex items-center gap-2 flex-1 justify-center ${!candidate.resumeUrl ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                >
                  <Download size={20} />
                  Download Resume
                </a>

                <button
                  onClick={() => shortlistCandidate(candidate._id)}
                  className="btn-primary flex items-center gap-2 flex-1"
                >
                  <CheckCircle size={20} />
                  Shortlist Candidate
                </button>
              </div>
            </div>
          ))}

          {candidates.length === 0 && (
            <div className="text-center py-10 text-gray-500">
              No matched candidates found.
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default MatchedCandidates;
