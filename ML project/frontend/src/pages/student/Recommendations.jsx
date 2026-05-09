import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { MapPin, Clock, DollarSign, Sparkles, Upload, Search, X, Calendar, ChevronRight, ChevronLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Recommendations = () => {
  const { user } = useAuth();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [atsScore, setAtsScore] = useState(null);
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [resumeExtractedData, setResumeExtractedData] = useState({}); // Store extracted resume data
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All Internships');
  const [filteredInternships, setFilteredInternships] = useState([]);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [formStep, setFormStep] = useState(0); // Start at 0 to show skill summary first
  const [skillsParam, setSkillsParam] = useState('');
  const [formData, setFormData] = useState({
    // Personal Details
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    country: '',
    linkedIn: '',
    github: '',
    // Academic Details
    collegeName: '',
    degree: '',
    department: '',
    yearOfStudy: '',
    cgpa: '',
    graduationYear: '',
    // Document Upload
    resumeFile: null,
    coverLetterFile: null,
    certificateFile: null
  });

  useEffect(() => {
    if (user?.id || user?._id) {
      loadInternships();
    }
  }, [skillsParam, user]);

  useEffect(() => {
    filterInternships();
  }, [internships, searchTerm, selectedLocation]);

  const filterInternships = () => {
    let filtered = internships;

    if (searchTerm) {
      filtered = filtered.filter((internship) =>
        internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        internship.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        internship.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedLocation !== 'All Internships') {
      filtered = filtered.filter((internship) =>
        internship.location === selectedLocation
      );
    }

    setFilteredInternships(filtered);
  };

  const getUniqueLocations = () => {
    const locations = [...new Set(internships.map((inv) => inv.location))];
    return locations.sort();
  };

  const loadInternships = async (querySkills = skillsParam) => {
    setLoading(true);
    try {
      const studentId = user?.id || user?._id;
      const qs = querySkills ? `&skills=${encodeURIComponent(querySkills)}` : '';
      const response = await fetch(`http://127.0.0.1:5000/api/student/recommendations?studentId=${studentId || ''}${qs}`);
      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      
      // The ML algorithm returns some fields, let's decorate with defaults for frontend display formatting if missing
      const formattedData = data.map((item, index) => ({
        id: item.id || `rec-${index}`,
        title: item.title,
        company: item.company || 'Unknown Company',
        location: item.location || 'Remote',
        duration: item.duration || '3 months',
        deadline: item.deadline || 'Ongoing',
        type: item.type || 'Full-time',
        mode: item.mode || 'Online',
        stipend: item.stipend || 'Unpaid',
        description: item.description || '',
        skills: Array.isArray(item.skills)
          ? item.skills
          : typeof item.skills === 'string'
          ? item.skills.split(',').map(s => s.trim()).filter(Boolean)
          : [],
        matchScore: item.matchScore || 0,
        reason: item.aiReason || item.reason || 'AI Matched'
      }));
      setInternships(formattedData);
    } catch (err) {
      console.error('Failed to load internships', err);
      // Fallback if backend drops out
      setInternships([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setResumeFile(file);
    setLoading(true);

    try {
      // Use FormData so backend can properly parse PDF/DOCX/TXT with PyPDF2
      const formData = new FormData();
      formData.append('resume', file);
      const studentId = user?.id || user?._id;
      if (studentId) formData.append('studentId', studentId);

      const response = await fetch('http://127.0.0.1:5000/api/student/ats-check', {
        method: 'POST',
        body: formData,
        // Do NOT set Content-Type — browser sets it with correct multipart boundary
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Server error: ${response.status}`);
      }

      const data = await response.json();
      const foundSkills = Array.isArray(data.keywords?.found) ? data.keywords.found : [];
      setAtsScore(data.score ?? 0);
      setResumeAnalysis(data);
      
      // Extract name, email, phone from resume
      const extractedData = {};
      const resumeTextForExtract = file.type === 'text/plain' ? await file.text() : '';
      
      // Simple extraction patterns
      const emailMatch = resumeTextForExtract.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
      const phoneMatch = resumeTextForExtract.match(/\+?[0-9]{10,}|\d{3}[-.]?\d{3}[-.]?\d{4}/);
      const linkedInMatch = resumeTextForExtract.match(/linkedin\.com\/in\/[\w-]+/i);
      const gitHubMatch = resumeTextForExtract.match(/github\.com\/[\w-]+/i);
      
      if (emailMatch) extractedData.email = emailMatch[0];
      if (phoneMatch) extractedData.phone = phoneMatch[0];
      if (linkedInMatch) extractedData.linkedIn = 'https://' + linkedInMatch[0];
      if (gitHubMatch) extractedData.github = 'https://' + gitHubMatch[0];
      if (user?.name) extractedData.name = user.name;
      
      setResumeExtractedData(extractedData);
      
      if (foundSkills.length > 0) {
        setSkillsParam(foundSkills.join(', '));
      }

      // Reload recommendations with updated user skills and resume-extracted keywords
      await loadInternships(foundSkills.join(', '));
    } catch (err) {
      console.error('ATS check failed:', err);
      setAtsScore(0);
      setResumeAnalysis(null);
    } finally {
      setLoading(false);
    }
  };


  const getMatchColor = (score) => {
    if (score >= 85) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-blue-600 bg-blue-100';
    return 'text-yellow-600 bg-yellow-100';
  };

  const getATSColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const handleApply = (internship) => {
    setSelectedInternship(internship);
    setShowApplyForm(true);
    setFormStep(0); // Show skill summary first
    // Pre-fill form with resume data
    const extractedName = resumeExtractedData.name || user?.name || '';
    const extractedEmail = resumeExtractedData.email || user?.email || '';
    const extractedPhone = resumeExtractedData.phone || '';
    setFormData(prev => ({
      ...prev,
      fullName: extractedName,
      email: extractedEmail,
      phone: extractedPhone,
      linkedIn: resumeExtractedData.linkedIn || '',
      github: resumeExtractedData.github || ''
    }));
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const { name } = e.target;
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        [name]: file
      }));
    }
  };

  const handleNextStep = () => {
    if (formStep < 3) {
      setFormStep(formStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (formStep > 0) {
      setFormStep(formStep - 1);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/student/apply/${selectedInternship.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentId: user?.id || user?._id,
          // We could send more details if needed, but backend only uses studentId for now
          details: formData 
        })
      });

      if (!response.ok) throw new Error('Application failed');

      alert(`Application submitted for ${selectedInternship.title} at ${selectedInternship.company}!`);
      setShowApplyForm(false);
      setFormStep(0);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        city: '',
        state: '',
        country: '',
        linkedIn: '',
        github: '',
        collegeName: '',
        degree: '',
        department: '',
        yearOfStudy: '',
        cgpa: '',
        graduationYear: '',
        resumeFile: null,
        coverLetterFile: null,
        certificateFile: null
      });
    } catch (err) {
      console.error('Failed to submit application', err);
      alert('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            AI Recommendations
          </h1>
          <p className="text-gray-600 mt-1">
            Upload resume and get matched internships
          </p>
        </div>

        {/* Resume Upload & ATS Score */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Upload Section */}
          <div className="md:col-span-2 card p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Upload Resume</h2>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition">
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <label className="cursor-pointer">
                <span className="btn-primary inline-block">
                  Choose File
                </span>
                <input
                  type="file"
                  accept=".txt,.pdf,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <p className="text-sm text-gray-500 mt-2">
                Supported: PDF, DOC, DOCX, TXT
              </p>
              {resumeFile && (
                <div className="mt-3 text-left space-y-2">
                  <p className="text-sm text-green-600 font-semibold">✓ {resumeFile.name}</p>
                  {resumeAnalysis?.keywords?.found?.length > 0 && (
                    <p className="text-sm text-gray-700">
                      Detected skills: {resumeAnalysis.keywords.found.join(', ')}
                    </p>
                  )}
                  {resumeAnalysis?.suggestions?.length > 0 && (
                    <p className="text-xs text-gray-500">
                      Suggestions: {resumeAnalysis.suggestions.join(' ')}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ATS Score */}
          <div className="card p-6 bg-gradient-to-br from-primary-50 to-secondary-50 flex flex-col">
            <h2 className="text-lg font-bold text-gray-800 mb-3">ATS Score</h2>

            {loading && (
              <div className="flex-1 flex flex-col items-center justify-center py-6">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-200 border-t-primary-600 mb-3" />
                <p className="text-gray-500 text-sm">Analyzing resume...</p>
              </div>
            )}

            {!loading && atsScore === null && (
              <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
                <Upload className="text-gray-300 mb-3" size={40} />
                <p className="text-gray-500 text-sm">Upload your resume to get your ATS score</p>
              </div>
            )}

            {!loading && atsScore !== null && (
              <div className="flex-1 flex flex-col items-center justify-center">
                {/* Circular ring */}
                <div className="relative inline-flex items-center justify-center mb-3">
                  <svg width="110" height="110" className="-rotate-90">
                    <circle cx="55" cy="55" r="44" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                    <circle
                      cx="55" cy="55" r="44" fill="none"
                      stroke={atsScore >= 80 ? '#10b981' : atsScore >= 60 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="8"
                      strokeDasharray={2 * Math.PI * 44}
                      strokeDashoffset={2 * Math.PI * 44 * (1 - atsScore / 100)}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 1s ease' }}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className={`text-2xl font-extrabold ${getATSColor(atsScore)}`}>{atsScore}%</div>
                  </div>
                </div>

                <span className={`text-xs font-bold px-3 py-1 rounded-full mb-3 ${
                  atsScore >= 80 ? 'bg-green-100 text-green-700'
                  : atsScore >= 60 ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
                }`}>
                  {atsScore >= 80 ? 'Excellent' : atsScore >= 60 ? 'Good' : 'Needs Improvement'}
                </span>

                <p className="text-xs text-gray-500 text-center mb-3">
                  AI-analyzed by Gemini
                </p>

                <div className="text-left space-y-1 w-full bg-white rounded-lg p-3 text-xs text-gray-600">
                  <p className="font-semibold text-gray-700 mb-1">Quick Tips:</p>
                  <p>• Add domain-specific keywords</p>
                  <p>• Use strong action verbs</p>
                  <p>• Quantify your achievements</p>
                </div>

                {resumeAnalysis && (
                  <div className="text-left mt-3 bg-white rounded-lg p-3 text-xs text-gray-700 border border-gray-200">
                    <p className="font-semibold text-gray-800 mb-1">Resume Analysis</p>
                    <p className="truncate">Detected skills: {resumeAnalysis.keywords?.found?.join(', ') || 'None detected'}</p>
                    <p className="mt-2">Suggestions: {resumeAnalysis.suggestions?.join(' ') || 'No suggestions available.'}</p>
                  </div>
                )}

                <a
                  href="/student/ats-checker"
                  className="mt-3 text-xs text-primary-600 font-semibold hover:underline"
                >
                  View Full ATS Analysis →
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Internship Recommendations */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Recommended Internships</h2>
          
          {/* Search and Filter */}
          <div className="card p-6 mb-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">My Skills (For AI)</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="E.g. react, python, machine learning"
                    value={skillsParam}
                    onChange={(e) => setSkillsParam(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Search Internships</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search by title, company, or skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Filter by Location</label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
                >
                  <option value="All Internships">All Internships</option>
                  {getUniqueLocations().map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {filteredInternships.length > 0 && (
              <p className="text-sm text-gray-600 mt-4">
                Showing {filteredInternships.length} of {internships.length} internships
              </p>
            )}
          </div>

          <div className="grid gap-6">
            {filteredInternships.length > 0 ? (
              filteredInternships.map((internship) => (
              <div
                key={internship.id}
                className="card p-6 hover:scale-[1.01] transition-transform"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-gray-800">
                        {internship.title}
                      </h3>

                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${getMatchColor(
                          internship.matchScore
                        )}`}
                      >
                        {internship.matchScore}% Match
                      </span>
                    </div>

                    <p className="text-lg text-gray-600 font-medium">
                      {internship.company}
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-wrap gap-4 mb-4 text-gray-600">
                  <div className="flex items-center gap-2">
                    <MapPin size={18} />
                    <span>{internship.location}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock size={18} />
                    <span>{internship.duration}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar size={18} />
                    <span className="text-sm font-medium text-gray-600">Application Deadline: {internship.deadline}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-sm font-semibold ${
                      internship.type === 'Full-time' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-purple-100 text-purple-700'
                    }`}>
                      {internship.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-sm font-semibold ${
                      internship.mode === 'Online' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {internship.mode}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <DollarSign size={18} />
                    <span>{internship.stipend}</span>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-4">
                  <p className="text-gray-700">
                    {internship.description}
                  </p>
                </div>

                {/* Skills */}
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Required Skills:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {internship.skills?.map((skill, idx) => (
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
                  <div className="flex items-start gap-2">
                    <Sparkles
                      className="text-primary-600 mt-1"
                      size={20}
                    />
                    <div>
                      <p className="font-semibold text-primary-700 mb-1">
                        Why this is recommended:
                      </p>
                      <p className="text-gray-700 text-sm">
                        {internship.reason}
                      </p>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => handleApply(internship)}
                  className="btn-primary w-full">
                  Apply Now
                </button>
              </div>
            ))
            ) : (
              <div className="card p-12 text-center">
                <MapPin className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No internships found
                </h3>
                <p className="text-gray-500">
                  {searchTerm && selectedLocation !== 'All Internships' 
                    ? `No internships match "${searchTerm}" in ${selectedLocation}`
                    : searchTerm 
                    ? `No internships match "${searchTerm}"`
                    : `No internships available in ${selectedLocation}`
                  }
                </p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedLocation('All Internships');
                  }}
                  className="btn-primary mt-4"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Apply Form Modal - Multi-Step */}
      {showApplyForm && selectedInternship && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Apply for Internship</h2>
                <p className="text-gray-600 mt-1">{selectedInternship.title} at {selectedInternship.company}</p>
              </div>
              <button 
                onClick={() => {
                  setShowApplyForm(false);
                  setFormStep(0);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={24} />
              </button>
            </div>

            {/* Progress Indicator */}
            <div className="bg-gray-50 border-b border-gray-200 p-6">
              <div className="flex items-center justify-between max-w-3xl mx-auto">
                <div className={`flex flex-col items-center ${formStep >= 0 ? 'text-primary-600' : 'text-gray-400'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${formStep >= 0 ? 'bg-primary-600 text-white' : 'bg-gray-300 text-white'}`}>✓</div>
                  <p className="text-sm mt-2 font-medium">Skills</p>
                </div>
                <div className={`flex-1 h-1 mx-4 ${formStep >= 1 ? 'bg-primary-600' : 'bg-gray-300'}`}></div>
                <div className={`flex flex-col items-center ${formStep >= 1 ? 'text-primary-600' : 'text-gray-400'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${formStep >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-300 text-white'}`}>1</div>
                  <p className="text-sm mt-2 font-medium">Personal</p>
                </div>
                <div className={`flex-1 h-1 mx-4 ${formStep >= 2 ? 'bg-primary-600' : 'bg-gray-300'}`}></div>
                <div className={`flex flex-col items-center ${formStep >= 2 ? 'text-primary-600' : 'text-gray-400'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${formStep >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-300 text-white'}`}>2</div>
                  <p className="text-sm mt-2 font-medium">Academic</p>
                </div>
                <div className={`flex-1 h-1 mx-4 ${formStep >= 3 ? 'bg-primary-600' : 'bg-gray-300'}`}></div>
                <div className={`flex flex-col items-center ${formStep >= 3 ? 'text-primary-600' : 'text-gray-400'}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${formStep >= 3 ? 'bg-primary-600 text-white' : 'bg-gray-300 text-white'}`}>3</div>
                  <p className="text-sm mt-2 font-medium">Docs</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {/* Step 0: Skills Summary & Match Analysis */}
              {formStep === 0 && selectedInternship && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">📊 Your Skills vs Job Requirements</h3>
                  
                  {/* Your Skills */}
                  {skillsParam && (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <p className="text-sm font-semibold text-blue-900 mb-3">Your Skills:</p>
                      <div className="flex flex-wrap gap-2">
                        {skillsParam.split(',').map((skill, idx) => (
                          <span key={idx} className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                            {skill.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Job Requirements */}
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <p className="text-sm font-semibold text-purple-900 mb-3">Job Requires:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedInternship.skills && Array.isArray(selectedInternship.skills) && selectedInternship.skills.map((skill, idx) => (
                        <span key={idx} className="bg-purple-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {/* Matching Analysis */}
                  {skillsParam && selectedInternship.skills && (
                    (() => {
                      const userSkills = skillsParam.split(',').map(s => s.trim().toLowerCase());
                      const jobSkills = (Array.isArray(selectedInternship.skills) ? selectedInternship.skills : []).map(s => String(s).toLowerCase());
                      const matched = userSkills.filter(s => jobSkills.some(js => js.includes(s) || s.includes(js)));
                      const missing = jobSkills.filter(js => !userSkills.some(s => js.includes(s) || s.includes(js)));
                      
                      return (
                        <>
                          {matched.length > 0 && (
                            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                              <p className="text-sm font-semibold text-green-900 mb-3">✅ Skills You Have:</p>
                              <div className="flex flex-wrap gap-2">
                                {matched.map((skill, idx) => (
                                  <span key={idx} className="bg-green-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {missing.length > 0 && (
                            <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                              <p className="text-sm font-semibold text-yellow-900 mb-3">⚠️ Skills to Learn:</p>
                              <div className="flex flex-wrap gap-2">
                                {missing.slice(0, 5).map((skill, idx) => (
                                  <span key={idx} className="bg-yellow-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()
                  )}
                </div>
              )}

              {/* Step 1: Personal Details */}
              {formStep === 1 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Personal Details</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                      <input type="text" name="fullName" value={formData.fullName} onChange={handleFormChange} required placeholder="Enter your full name" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Email ID *</label>
                      <input type="email" name="email" value={formData.email} onChange={handleFormChange} required placeholder="Enter your email" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                      <input type="tel" name="phone" value={formData.phone} onChange={handleFormChange} required placeholder="Enter your phone number" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth *</label>
                      <input type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleFormChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Gender *</label>
                      <select name="gender" value={formData.gender} onChange={handleFormChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200">
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div></div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Address *</label>
                    <input type="text" name="address" value={formData.address} onChange={handleFormChange} required placeholder="Enter your address" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">City *</label>
                      <input type="text" name="city" value={formData.city} onChange={handleFormChange} required placeholder="City" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">State *</label>
                      <input type="text" name="state" value={formData.state} onChange={handleFormChange} required placeholder="State" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Country *</label>
                      <input type="text" name="country" value={formData.country} onChange={handleFormChange} required placeholder="Country" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">LinkedIn Profile</label>
                      <input type="url" name="linkedIn" value={formData.linkedIn} onChange={handleFormChange} placeholder="https://linkedin.com/in/yourprofile" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">GitHub Profile</label>
                      <input type="url" name="github" value={formData.github} onChange={handleFormChange} placeholder="https://github.com/yourprofile" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Academic Details */}
              {formStep === 2 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Academic Details</h3>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">College / University Name *</label>
                    <input type="text" name="collegeName" value={formData.collegeName} onChange={handleFormChange} required placeholder="Enter college name" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Degree *</label>
                      <select name="degree" value={formData.degree} onChange={handleFormChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200">
                        <option value="">Select Degree</option>
                        <option value="B.E">B.E</option>
                        <option value="B.Tech">B.Tech</option>
                        <option value="B.Sc">B.Sc</option>
                        <option value="BCA">BCA</option>
                        <option value="MBA">MBA</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Department *</label>
                      <select name="department" value={formData.department} onChange={handleFormChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200">
                        <option value="">Select Department</option>
                        <option value="CSE">CSE</option>
                        <option value="IT">IT</option>
                        <option value="ECE">ECE</option>
                        <option value="Mechanical">Mechanical</option>
                        <option value="Civil">Civil</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Year of Study *</label>
                      <select name="yearOfStudy" value={formData.yearOfStudy} onChange={handleFormChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200">
                        <option value="">Select Year</option>
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="Final Year">Final Year</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">CGPA / Percentage *</label>
                      <input type="number" step="0.01" name="cgpa" value={formData.cgpa} onChange={handleFormChange} required placeholder="e.g., 8.5" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Graduation Year *</label>
                    <input type="number" name="graduationYear" value={formData.graduationYear} onChange={handleFormChange} required placeholder="e.g., 2026" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200" />
                  </div>
                </div>
              )}

              {/* Step 3: Document Upload */}
              {formStep === 3 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Document Upload</h3>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Resume Upload (PDF) *</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition">
                      <input type="file" name="resumeFile" onChange={handleFileChange} accept=".pdf" required className="hidden" id="resume-input" />
                      <label htmlFor="resume-input" className="cursor-pointer">
                        <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                        <p className="text-gray-600 font-medium">Click to upload Resume (PDF)</p>
                        <p className="text-xs text-gray-500 mt-1">{formData.resumeFile?.name || 'No file selected'}</p>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Cover Letter Upload *</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition">
                      <input type="file" name="coverLetterFile" onChange={handleFileChange} accept=".pdf,.doc,.docx" required className="hidden" id="cover-input" />
                      <label htmlFor="cover-input" className="cursor-pointer">
                        <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                        <p className="text-gray-600 font-medium">Click to upload Cover Letter</p>
                        <p className="text-xs text-gray-500 mt-1">{formData.coverLetterFile?.name || 'No file selected'}</p>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Internship Related Certificates</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition">
                      <input type="file" name="certificateFile" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" className="hidden" id="cert-input" />
                      <label htmlFor="cert-input" className="cursor-pointer">
                        <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                        <p className="text-gray-600 font-medium">Click to upload Certificates (Optional)</p>
                        <p className="text-xs text-gray-500 mt-1">{formData.certificateFile?.name || 'No file selected'}</p>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={formStep === 1}
                  className="flex items-center justify-center gap-2 flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  <ChevronLeft size={18} /> Previous
                </button>
                
                {formStep < 3 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex items-center justify-center gap-2 flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold"
                  >
                    Next <ChevronRight size={18} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-semibold"
                  >
                    Submit Application
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Recommendations;
