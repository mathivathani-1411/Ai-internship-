import { useState } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Briefcase, MapPin, Clock, DollarSign, FileText } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const PostInternship = () => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    skills: "",
    location: "",
    type: "Remote",
    duration: "",
    stipend: "",
    requirements: "",
    status: "Active", 
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (statusType) => {
    setLoading(true);
    try {
      const payload = { 
        ...formData, 
        status: statusType, 
        employerId: user?.id,
        company: user?.company || ""
      };
      const response = await fetch('http://127.0.0.1:5000/api/employer/internships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('API Request Failed');
      
      alert(statusType === 'Active' ? 'Internship posted successfully!' : 'Internship saved as draft!');
      setFormData({
        title: "",
        description: "",
        skills: "",
        location: "",
        type: "Remote",
        duration: "",
        stipend: "",
        requirements: "",
        status: "Active",
      });
    } catch (err) {
      console.error(err);
      alert('Failed to post internship. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Post New Internship
          </h1>
          <p className="text-gray-600 mt-1">
            Create a new internship opportunity
          </p>
        </div>

        <div className="card p-6 space-y-6">

          {/* Basic Info */}
          <div>
            <h3 className="text-xl font-bold mb-4">Basic Information</h3>

            <div className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Internship Title *
                </label>

                <div className="relative">
                  <Briefcase className="absolute left-3 top-3.5 text-gray-400" size={20} />
                  <input
                    name="title"
                    required
                    className="input-field pl-10"
                    placeholder="Full Stack Developer Intern"
                    value={formData.title}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description *
                </label>

                <div className="relative">
                  <FileText className="absolute left-3 top-3.5 text-gray-400" size={20} />
                  <textarea
                    name="description"
                    required
                    className="input-field pl-10 h-32 resize-none"
                    placeholder="Describe role responsibilities..."
                    value={formData.description}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Location *
                  </label>

                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      name="location"
                      required
                      className="input-field pl-10"
                      placeholder="Mumbai / Remote"
                      value={formData.location}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Type *
                  </label>

                  <select
                    name="type"
                    className="input-field"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    <option>Remote</option>
                    <option>Onsite</option>
                    <option>Hybrid</option>
                  </select>
                </div>

              </div>

              <div className="grid md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Duration *
                  </label>

                  <div className="relative">
                    <Clock className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      name="duration"
                      required
                      className="input-field pl-10"
                      placeholder="6 Months"
                      value={formData.duration}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Stipend *
                  </label>

                  <div className="relative">
                    <DollarSign className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      name="stipend"
                      required
                      className="input-field pl-10"
                      placeholder="₹15,000/month"
                      value={formData.stipend}
                      onChange={handleChange}
                    />
                  </div>
                </div>

              </div>

            </div>
          </div>

          {/* Requirements */}
          <div>
            <h3 className="text-xl font-bold mb-4">Requirements</h3>

            <div className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-2">
                  Required Skills *
                </label>

                <input
                  name="skills"
                  required
                  className="input-field"
                  placeholder="React, Node.js, MongoDB"
                  value={formData.skills}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Additional Requirements
                </label>

                <textarea
                  name="requirements"
                  className="input-field h-24 resize-none"
                  placeholder="Optional requirements..."
                  value={formData.requirements}
                  onChange={handleChange}
                />
              </div>

            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => handleSubmit("Active")}
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? "Posting..." : "Post Internship"}
            </button>

            <button
              type="button"
              onClick={() => handleSubmit("Draft")}
              disabled={loading}
              className="btn-secondary flex-1"
            >
              Save as Draft
            </button>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
};

export default PostInternship;
