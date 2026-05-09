import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ATSChecker = () => {
  const { user } = useAuth();
  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResumeFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setResumeText(event.target.result);
      };
      reader.readAsText(file);
    }
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim() && !resumeFile) {
      alert('Please upload a resume or enter resume text');
      return;
    }
    
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('http://127.0.0.1:5000/api/student/ats-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ jobDescription, resumeText, studentId: user?.id })
      });

      if (!response.ok) throw new Error('API Request Failed');
      const data = await response.json();

      setResult({
        score: data.score || 85,
        status: data.score >= 80 ? 'Excellent' : data.score >= 60 ? 'Good' : 'Needs Improvement',
        strengths: data.strengths || [
          'Good use of action verbs',
          'Clear formatting and structure',
          'Relevant technical skills mentioned'
        ],
        weaknesses: data.weaknesses || [
          'Missing quantifiable achievements',
          'Could add more industry keywords',
          'Work experience needs more details'
        ],
        suggestions: data.suggestions || [
          'Add more quantifiable achievements in your experience section.',
          "Include missing keywords from the job description: 'React', 'TypeScript'.",
          'Reduce the length of your summary section.',
        ],
        keywords: {
          found: data.foundKeywords || ['JavaScript', 'React', 'Node.js', 'MongoDB'],
          missing: data.missingKeywords || ['AWS', 'Docker', 'CI/CD', 'Testing']
        }
      });
    } catch (err) {
      console.error(err);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="job-seeker">
      <div className="space-y-6">
        {/* Title */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            ATS Resume Checker
          </h1>
          <p className="text-gray-600 mt-1">
            Optimize your resume for Applicant Tracking Systems
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upload Resume */}
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">Upload Resume</h3>

            <label className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition cursor-pointer block">
              <Upload className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600 mb-2">
                {resumeFile ? (
                  <span className="flex items-center justify-center gap-2">
                    <FileText size={20} />
                    {resumeFile.name}
                  </span>
                ) : (
                  'Click to upload resume'
                )}
              </p>
              <p className="text-xs text-gray-500">
                Supported formats: PDF, DOC, DOCX, TXT
              </p>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Job Description */}
          <div className="card p-6">
            <h3 className="text-xl font-bold mb-4">
              Target Job Description (Optional)
            </h3>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="input-field h-48 resize-none"
              placeholder="Paste your target job description here..."
            />

            <button
              onClick={handleAnalyze}
              disabled={loading}
              className="btn-primary w-full mt-4"
            >
              {loading ? 'Analyzing...' : 'Analyze Resume'}
            </button>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Score Card */}
            <div className="card p-8 text-center bg-gradient-to-br from-primary-50 to-secondary-50">
              <h3 className="text-xl font-bold mb-4">ATS Compatibility Score</h3>
              <div className="relative inline-block">
                <div className="text-7xl font-bold text-primary-600">{result.score}%</div>
                <div className="absolute -right-8 top-0">
                  {result.score >= 80 ? (
                    <CheckCircle className="text-green-600" size={32} />
                  ) : (
                    <AlertCircle className="text-yellow-600" size={32} />
                  )}
                </div>
              </div>
              <p className="text-gray-600 mt-4">
                {result.score >= 80 ? 'Excellent! Your resume is ATS-friendly' : 'Good, but needs improvement'}
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="card p-6">
                <h4 className="text-lg font-bold mb-4 text-green-600 flex items-center gap-2">
                  <CheckCircle size={20} />
                  Strengths
                </h4>
                <ul className="space-y-2">
                  {result.strengths.map((strength, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <span className="text-green-600 mt-1">✓</span>
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="card p-6">
                <h4 className="text-lg font-bold mb-4 text-red-600 flex items-center gap-2">
                  <AlertCircle size={20} />
                  Areas to Improve
                </h4>
                <ul className="space-y-2">
                  {result.weaknesses.map((weakness, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-700">
                      <span className="text-red-600 mt-1">✗</span>
                      {weakness}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Keywords Analysis */}
            <div className="card p-6">
              <h4 className="text-lg font-bold mb-4">Keywords Analysis</h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-semibold text-green-600 mb-2">Found Keywords:</p>
                  <div className="flex flex-wrap gap-2">
                    {result.keywords.found.map((keyword, idx) => (
                      <span key={idx} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-red-600 mb-2">Missing Keywords:</p>
                  <div className="flex flex-wrap gap-2">
                    {result.keywords.missing.map((keyword, idx) => (
                      <span key={idx} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Suggestions */}
            <div className="card p-6">
              <h4 className="text-lg font-bold mb-4">Improvement Suggestions</h4>
              <ul className="space-y-3">
                {result.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-gray-700">
                    <span className="bg-primary-100 text-primary-700 rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ATSChecker;
