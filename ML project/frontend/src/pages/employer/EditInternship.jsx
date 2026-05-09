import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Briefcase, MapPin, Clock, DollarSign, FileText } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const EditInternship = () => {
  const [loading, setLoading] = useState(false);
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
  const [error, setError] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  useEffect(() => {
    const internshipState = location.state?.internship;
    if (internshipState) {
      setFormData({
        title: internshipState.title || "",
        description: internshipState.description || "",
        skills: Array.isArray(internshipState.skills)
          ? internshipState.skills.join(", ")
          : internshipState.skills || "",
        location: internshipState.location || "",
        type: internshipState.type || "Remote",
        duration: internshipState.duration || "",
        stipend: internshipState.stipend || "",
        requirements: internshipState.requirements || "",
        status: internshipState.status || "Active",
      });
      return;
    }

    const fetchInternship = async () => {
      if (!user?.id) return;
      try {
        const response = await fetch(`http://127.0.0.1:5000/api/employer/internships?employerId=${user.id}`);
        if (!response.ok) throw new Error("Failed to load internship details");
        const data = await response.json();
        const internship = data.find(
          (item) => item.id === id || item._id === id
        );
        if (!internship) {
          setError("Unable to find the internship to edit.");
          return;
        }
        setFormData({
          title: internship.title || "",
          description: internship.description || "",
          skills: Array.isArray(internship.skills)
            ? internship.skills.join(", ")
            : internship.skills || "",
          location: internship.location || "",
          type: internship.type || "Remote",
          duration: internship.duration || "",
          stipend: internship.stipend || "",
          requirements: internship.requirements || "",
          status: internship.status || "Active",
        });
      } catch (err) {
        console.error(err);
        setError("Unable to load internship data for editing.");
      }
    };

    fetchInternship();
  }, [id, location.state, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        skills: formData.skills,
        employerId: user?.id,
        company: user?.company || "",
      };

      const response = await fetch(
        `http://127.0.0.1:5000/api/employer/internships/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update internship");
      }

      alert("Internship updated successfully!");
      navigate("/employer/internships");
    } catch (err) {
      console.error(err);
      setError("Could not update the internship. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Edit Internship</h1>
          <p className="text-gray-600 mt-1">
            Update the internship details and save your changes.
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="card p-6 space-y-6">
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

          <div className="flex gap-4">
            <button
              onClick={handleUpdate}
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? "Updating..." : "Update Internship"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/employer/internships")}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EditInternship;
