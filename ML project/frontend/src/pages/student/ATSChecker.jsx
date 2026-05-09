import { useState, useRef } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  Upload, FileText, CheckCircle, AlertCircle,
  RefreshCw, Sparkles, Target, Zap, BarChart2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ATSChecker = () => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [resumeFile, setResumeFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'paste'
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|txt|doc|docx)$/i)) {
      setError('Unsupported file type. Please upload PDF, DOCX, or TXT.');
      return;
    }
    setResumeFile(file);
    setError('');

    // For TXT files also read text for preview
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (e) => setResumeText(e.target.result);
      reader.readAsText(file);
    } else {
      setResumeText(''); // PDF/DOCX text will be extracted on backend
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleAnalyze = async () => {
    const hasFile = !!resumeFile;
    const hasText = resumeText.trim().length > 30;

    if (!hasFile && !hasText) {
      setError('Please upload a resume file or paste your resume text (minimum 30 characters).');
      return;
    }

    setLoading(true);
    setResult(null);
    setError('');

    try {
      let response;

      if (hasFile) {
        // Multipart upload (handles PDF, DOCX, TXT)
        const formData = new FormData();
        formData.append('resume', resumeFile);
        if (jobDescription) formData.append('jobDescription', jobDescription);
        if (user?.id) formData.append('studentId', user.id);

        response = await fetch('http://127.0.0.1:5000/api/student/ats-check', {
          method: 'POST',
          body: formData,
          // Do NOT set Content-Type — browser sets it with boundary
        });
      } else {
        // JSON body with pasted text
        response = await fetch('http://127.0.0.1:5000/api/student/ats-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resumeText: resumeText.trim(),
            jobDescription,
            studentId: user?.id,
          }),
        });
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || errData.message || `Server error ${response.status}`);
      }

      const data = await response.json();

      // Build local suggestions if backend doesn't return them
      const suggestions = data.suggestions?.length
        ? data.suggestions
        : buildSuggestions(data);

      setResult({
        score: data.score ?? 0,
        strengths: data.strengths || [],
        weaknesses: data.weaknesses || [],
        suggestions,
        keywords: {
          found: data.keywords?.found || [],
          missing: data.keywords?.missing || [],
        },
        keywordDensity: data.keyword_density ?? 0,
        structureScore: data.structure_score ?? 0,
      });
    } catch (err) {
      console.error('ATS analysis error:', err);
      if (err.message.includes('fetch') || err.message.includes('Failed to fetch')) {
        setError('Cannot reach the server. Make sure the backend is running on port 5000.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const buildSuggestions = (data) => {
    const s = [];
    if ((data.keyword_density ?? 0) < 60)
      s.push('Add more industry-standard technical keywords relevant to your target role.');
    if ((data.structure_score ?? 0) < 60)
      s.push('Use clear section headings: Summary, Experience, Education, Skills, Projects.');
    if ((data.keywords?.found?.length ?? 0) < 5)
      s.push('Include a dedicated Skills section listing languages, frameworks, and tools.');
    s.push('Quantify achievements: e.g., "Reduced API latency by 40%", "Led a team of 5".');
    s.push('Start bullet points with strong action verbs: Built, Designed, Optimized, Led.');
    return s;
  };

  const getScoreColor = (s) => s >= 80 ? '#10b981' : s >= 60 ? '#f59e0b' : '#ef4444';
  const getScoreBg = (s) => s >= 80 ? 'from-green-50 to-emerald-50' : s >= 60 ? 'from-yellow-50 to-amber-50' : 'from-red-50 to-rose-50';
  const getScoreLabel = (s) => s >= 80 ? 'Excellent' : s >= 60 ? 'Good' : 'Needs Work';
  const getScoreBadge = (s) => s >= 80 ? 'bg-green-100 text-green-700' : s >= 60 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700';

  // Circular progress SVG
  const CircularScore = ({ score }) => {
    const r = 54;
    const circ = 2 * Math.PI * r;
    const offset = circ - (score / 100) * circ;
    return (
      <div className="relative inline-flex items-center justify-center">
        <svg width="140" height="140" className="-rotate-90">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
          <circle
            cx="70" cy="70" r={r} fill="none"
            stroke={getScoreColor(score)} strokeWidth="10"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-3xl font-extrabold" style={{ color: getScoreColor(score) }}>{score}%</span>
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full mt-1 ${getScoreBadge(score)}`}>
            {getScoreLabel(score)}
          </span>
        </div>
      </div>
    );
  };

  const MiniBar = ({ value, label, color }) => (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs text-gray-500">{label}</span>
        <span className="text-xs font-bold" style={{ color }}>{value}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 rounded-xl">
            <Sparkles className="text-primary-600" size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">AI Resume ATS Checker</h1>
            <p className="text-gray-500 mt-0.5">
              Upload your resume — Gemini AI will analyze ATS compatibility instantly
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">

          {/* Left: Resume Input */}
          <div className="card p-6 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <FileText size={20} className="text-primary-600" />
              Your Resume
            </h3>

            {/* Tab */}
            <div className="flex border border-gray-200 rounded-xl overflow-hidden text-sm">
              {[['upload', 'Upload File'], ['paste', 'Paste Text']].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex-1 py-2.5 font-semibold transition ${
                    activeTab === key
                      ? 'bg-primary-600 text-white'
                      : 'bg-white text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {activeTab === 'upload' ? (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition ${
                  dragOver
                    ? 'border-primary-400 bg-primary-50'
                    : resumeFile
                    ? 'border-green-400 bg-green-50'
                    : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                }`}
              >
                {resumeFile ? (
                  <>
                    <CheckCircle className="mx-auto text-green-500 mb-3" size={40} />
                    <p className="font-semibold text-green-700">{resumeFile.name}</p>
                    <p className="text-xs text-green-600 mt-1">
                      {(resumeFile.size / 1024).toFixed(1)} KB — Ready to analyze
                    </p>
                    <p className="text-xs text-gray-400 mt-2">Click to replace</p>
                  </>
                ) : (
                  <>
                    <Upload className="mx-auto text-gray-400 mb-3" size={40} />
                    <p className="font-medium text-gray-600">
                      {dragOver ? 'Drop it here!' : 'Click or drag & drop your resume'}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">Supports PDF, DOCX, TXT</p>
                  </>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="input-field h-52 resize-none text-sm"
                  placeholder="Paste your complete resume text here..."
                />
                {resumeText && (
                  <p className="text-xs text-green-600 font-medium">
                    ✓ {resumeText.split(/\s+/).filter(Boolean).length} words ready
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Right: Job Description + Analyze */}
          <div className="card p-6 space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Target size={20} className="text-primary-600" />
              Job Description
              <span className="text-sm text-gray-400 font-normal">(optional but improves accuracy)</span>
            </h3>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="input-field h-44 resize-none text-sm"
              placeholder="Paste the job description to tailor the analysis to this specific role..."
            />

            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={loading || (!resumeFile && resumeText.trim().length < 30)}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base"
            >
              {loading ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  Analyzing with Gemini AI...
                </>
              ) : (
                <>
                  <Zap size={18} />
                  Analyze ATS Score
                </>
              )}
            </button>

            {!resumeFile && resumeText.trim().length < 30 && (
              <p className="text-xs text-gray-400 text-center">
                Upload a file or paste resume text to enable analysis
              </p>
            )}

            {/* Tips */}
            <div className="bg-blue-50 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-bold text-blue-700">💡 Tips for best results</p>
              <p className="text-xs text-blue-600">• PDF files work best for accurate text extraction</p>
              <p className="text-xs text-blue-600">• Adding a job description makes scoring more precise</p>
              <p className="text-xs text-blue-600">• Gemini AI suggests personalized improvements</p>
            </div>
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="card p-10 text-center">
            <div className="animate-spin rounded-full h-14 w-14 border-4 border-primary-200 border-t-primary-600 mx-auto mb-4" />
            <p className="text-gray-700 font-semibold">Gemini AI is analyzing your resume...</p>
            <p className="text-gray-400 text-sm mt-1">This takes about 5–10 seconds</p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="space-y-6">

            {/* Score + sub-scores */}
            <div className={`card p-8 bg-gradient-to-br ${getScoreBg(result.score)}`}>
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex flex-col items-center">
                  <CircularScore score={result.score} />
                  <p className="text-sm text-gray-500 mt-2">ATS Compatibility</p>
                </div>
                <div className="flex-1 space-y-4 w-full">
                  <h3 className="text-xl font-bold text-gray-800">Analysis Results</h3>
                  <MiniBar
                    value={result.keywordDensity}
                    label="Keyword Density"
                    color={getScoreColor(result.keywordDensity)}
                  />
                  <MiniBar
                    value={result.structureScore}
                    label="Resume Structure"
                    color={getScoreColor(result.structureScore)}
                  />
                  <div className="text-sm text-gray-600 pt-1">
                    Found <span className="font-bold text-primary-600">{result.keywords.found.length}</span> relevant keywords
                  </div>
                </div>
              </div>
            </div>

            {/* Strengths + Weaknesses */}
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="card p-6">
                <h4 className="text-lg font-bold mb-4 text-green-600 flex items-center gap-2">
                  <CheckCircle size={20} /> Strengths
                </h4>
                {result.strengths.length > 0 ? (
                  <ul className="space-y-2.5">
                    {result.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700 text-sm">
                        <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>{s}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-400 text-sm">No specific strengths identified.</p>
                )}
              </div>

              <div className="card p-6">
                <h4 className="text-lg font-bold mb-4 text-red-500 flex items-center gap-2">
                  <AlertCircle size={20} /> Areas to Improve
                </h4>
                {result.weaknesses.length > 0 ? (
                  <ul className="space-y-2.5">
                    {result.weaknesses.map((w, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700 text-sm">
                        <span className="text-red-400 mt-0.5 flex-shrink-0">✗</span>{w}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-400 text-sm">No major weaknesses found. Great work!</p>
                )}
              </div>
            </div>

            {/* Keywords */}
            <div className="card p-6">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                <BarChart2 size={20} className="text-primary-600" />
                Keywords Analysis
              </h4>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-semibold text-green-600 mb-2">
                    ✅ Detected Keywords ({result.keywords.found.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.keywords.found.length > 0
                      ? result.keywords.found.map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                            {kw}
                          </span>
                        ))
                      : <span className="text-gray-400 text-sm">No recognized keywords found</span>}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-red-500 mb-2">
                    ❌ Suggested Missing Keywords
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.keywords.missing.map((kw, i) => (
                      <span key={i} className="px-2.5 py-1 bg-red-100 text-red-600 rounded-full text-xs font-medium">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Suggestions */}
            {result.suggestions.length > 0 && (
              <div className="card p-6">
                <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Sparkles size={20} className="text-primary-600" />
                  AI-Powered Improvement Suggestions
                </h4>
                <div className="space-y-3">
                  {result.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-primary-50 rounded-xl">
                      <span className="bg-primary-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <p className="text-gray-700 text-sm">{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reanalyze */}
            <div className="text-center">
              <button
                onClick={() => { setResult(null); setResumeFile(null); setResumeText(''); setJobDescription(''); }}
                className="btn-secondary"
              >
                Analyze Another Resume
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ATSChecker;
