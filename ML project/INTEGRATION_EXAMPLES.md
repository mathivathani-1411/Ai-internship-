# Multi-Step Form Integration Examples

## Example 1: Updated Recommendations Component

Here's how to update your Recommendations page to use the new multi-step application form:

```jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import {
  MapPin,
  Clock,
  DollarSign,
  Briefcase,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Recommendations = ({ role = "student" }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All Internships");
  const [filteredInternships, setFilteredInternships] = useState([]);

  useEffect(() => {
    if (user?.id) {
      loadInternships();
    }
  }, [user]);

  useEffect(() => {
    filterInternships();
  }, [internships, searchTerm, selectedLocation]);

  const filterInternships = () => {
    let filtered = internships;

    if (searchTerm) {
      filtered = filtered.filter(
        (internship) =>
          internship.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          internship.company.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (selectedLocation !== "All Internships") {
      filtered = filtered.filter(
        (internship) => internship.location === selectedLocation,
      );
    }

    setFilteredInternships(filtered);
  };

  const loadInternships = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:5000/api/student/recommendations?studentId=${user.id}`,
      );
      if (!response.ok) throw new Error("Failed to load internships");
      const data = await response.json();
      setInternships(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = (internshipId) => {
    navigate(`/${role}/apply/${internshipId}`);
  };

  const getUniqueLocations = () => {
    const locations = [...new Set(internships.map((inv) => inv.location))];
    return locations.sort();
  };

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Recommendations for You
          </h1>
          <p className="text-gray-600 mt-1">
            Internships matched based on your profile
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Internships
              </label>
              <input
                type="text"
                placeholder="Search by title or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>All Internships</option>
                {getUniqueLocations().map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Results
              </label>
              <div className="flex items-center justify-center h-10 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">
                  {filteredInternships.length} internships found
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center min-h-96">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading recommendations...</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredInternships.length === 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
            <p className="text-blue-800">
              No internships found matching your criteria.
            </p>
          </div>
        )}

        {/* Internship Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInternships.map((internship) => (
            <div
              key={internship._id || internship.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition p-6"
            >
              {/* Company Logo / Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">
                    {internship.title}
                  </h3>
                  <p className="text-sm text-gray-600">{internship.company}</p>
                </div>
                <Briefcase className="text-blue-600" size={24} />
              </div>

              {/* Details */}
              <div className="space-y-2 mb-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin size={16} />
                  <span>{internship.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{internship.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign size={16} />
                  <span>{internship.stipend || "Not specified"}</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {internship.description}
              </p>

              {/* Skills */}
              {internship.skills && internship.skills.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {internship.skills.slice(0, 3).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                    {internship.skills.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                        +{internship.skills.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleApply(internship._id || internship.id)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2"
                >
                  Apply Now
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Recommendations;
```

## Example 2: Quick Link Component

Create a reusable component for displaying internships with apply button:

```jsx
import { useNavigate } from "react-router-dom";
import { MapPin, Clock, DollarSign, ChevronRight } from "lucide-react";

const InternshipCard = ({ internship, role = "student" }) => {
  const navigate = useNavigate();

  const handleApply = () => {
    navigate(`/${role}/apply/${internship._id || internship.id}`);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-bold text-lg text-gray-800">
            {internship.title}
          </h3>
          <p className="text-sm text-gray-600">{internship.company}</p>
        </div>
      </div>

      <div className="space-y-2 text-sm text-gray-600 mb-4">
        <div className="flex items-center gap-2">
          <MapPin size={16} />
          <span>{internship.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={16} />
          <span>{internship.duration}</span>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign size={16} />
          <span>{internship.stipend}</span>
        </div>
      </div>

      <button
        onClick={handleApply}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
      >
        Apply Now
        <ChevronRight size={18} />
      </button>
    </div>
  );
};

export default InternshipCard;
```

## Example 3: Dashboard Integration

How to add "Apply" action in your dashboard recommendations section:

```jsx
const StudentDashboard = () => {
  const navigate = useNavigate();
  const [topRecs, setTopRecs] = useState([]);

  const handleApplyClick = (internshipId) => {
    navigate(`/student/apply/${internshipId}`);
  };

  return (
    <DashboardLayout role="student">
      {/* ... other content ... */}

      {/* Top Recommendations Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Top Recommendations</h2>
        <div className="space-y-4">
          {topRecs.map((rec) => (
            <div
              key={rec._id}
              className="flex justify-between items-center p-4 border rounded-lg hover:bg-gray-50"
            >
              <div>
                <h3 className="font-bold text-gray-800">{rec.title}</h3>
                <p className="text-sm text-gray-600">
                  {rec.company} • {rec.location}
                </p>
              </div>
              <button
                onClick={() => handleApplyClick(rec._id)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Apply
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};
```

## Key Points to Remember

1. **Route Pattern**:
   - Student: `/student/apply/:internshipId`
   - Job Seeker: `/job-seeker/apply/:internshipId`

2. **Navigation Import**: Always import `useNavigate` from `react-router-dom`

3. **Pass Role**: Pass the `role` prop to identify whether it's a student or job-seeker

4. **Data Structure**: The internship object needs an `_id` or `id` field for routing

5. **Back Navigation**: The ApplyInternship component includes a back button, so no need to add separate navigation

6. **Styling**: Uses Tailwind CSS classes that match your existing design system

## Testing the Integration

1. Create some test internship records in your backend
2. Navigate to `/student/dashboard` or `/job-seeker/dashboard`
3. Click "Apply Now" on any internship
4. The multi-step form should appear
5. Fill out each step's required fields
6. Submit the application

The form will validate all fields and prevent progression until each step is complete!
