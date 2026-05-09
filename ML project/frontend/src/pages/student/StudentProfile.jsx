import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Save,
} from 'lucide-react';
import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const StudentProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    education: '',
    college: '',
    year: '',
    skills: [],
    interests: [],
  });

  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');

  useEffect(() => {
    if (user?.id) {
      fetch(`http://127.0.0.1:5000/api/student/profile/${user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data?.profileDetails) {
            setProfile(prev => ({ ...prev, ...data.profileDetails }));
          } else {
            // Pre-fill from AuthContext if endpoint doesn't return profile details yet
            setProfile(prev => ({ ...prev, name: user.name, email: user.email }));
          }
        })
        .catch(console.error);
    }
  }, [user]);

  const addSkill = () => {
    if (newSkill.trim()) {
      setProfile({
        ...profile,
        skills: [...profile.skills, newSkill.trim()],
      });
      setNewSkill('');
    }
  };

  const removeSkill = (index) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter((_, i) => i !== index),
    });
  };

  const addInterest = () => {
    if (newInterest.trim()) {
      setProfile({
        ...profile,
        interests: [...profile.interests, newInterest.trim()],
      });
      setNewInterest('');
    }
  };

  const removeInterest = (index) => {
    setProfile({
      ...profile,
      interests: profile.interests.filter((_, i) => i !== index),
    });
  };

  const handleSave = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/student/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileDetails: profile })
      });
      if (response.ok) {
        alert('Profile saved successfully!');
      } else {
        alert('Failed to save profile');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    }
  };

  return (
    <DashboardLayout role="student">
      <div className="space-y-6">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Profile Settings
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your personal information
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">

          {/* Profile Avatar */}
          <div className="card p-6 text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-4xl font-bold">
              {profile.name
                ? profile.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                : '👤'}
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              {profile.name || 'Your Name'}
            </h3>

            <p className="text-gray-600">
              {profile.education || 'Your Education'}
            </p>

            <button className="btn-secondary mt-4">
              Change Photo
            </button>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2 card p-6">
            <h3 className="text-xl font-bold mb-4">
              Personal Information
            </h3>

            <div className="space-y-4">

              <div className="grid md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      type="text"
                      className="input-field pl-10"
                      value={profile.name}
                      onChange={(e) =>
                        setProfile({ ...profile, name: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      type="email"
                      className="input-field pl-10"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile({ ...profile, email: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      type="tel"
                      className="input-field pl-10"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile({ ...profile, phone: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      type="text"
                      className="input-field pl-10"
                      value={profile.location}
                      onChange={(e) =>
                        setProfile({ ...profile, location: e.target.value })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    College
                  </label>
                  <div className="relative">
                    <GraduationCap className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      type="text"
                      className="input-field pl-10"
                      value={profile.college}
                      onChange={(e) =>
                        setProfile({ ...profile, college: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Year
                  </label>
                  <select
                    className="input-field"
                    value={profile.year}
                    onChange={(e) =>
                      setProfile({ ...profile, year: e.target.value })
                    }
                  >
                    <option value="">Select Year</option>
                    <option>1st Year</option>
                    <option>2nd Year</option>
                    <option>3rd Year</option>
                    <option>4th Year</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleSave}
                className="btn-primary flex items-center gap-2"
              >
                <Save size={20} />
                Save Changes
              </button>

            </div>
          </div>
        </div>

        {/* Skills Section */}
        <div className="card p-6">
          <h3 className="text-xl font-bold mb-4">Skills</h3>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              className="input-field flex-1"
              placeholder="Add a skill..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addSkill()}
            />
            <button onClick={addSkill} className="btn-primary">
              Add
            </button>
          </div>

          {profile.skills.length === 0 && (
            <p className="text-gray-500 text-sm">
              No skills added yet.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-4 py-2 bg-primary-100 text-primary-700 rounded-full font-medium flex items-center gap-2"
              >
                {skill}
                <button
                  onClick={() => removeSkill(idx)}
                  className="text-primary-900 hover:text-red-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Interests Section */}
        <div className="card p-6">
          <h3 className="text-xl font-bold mb-4">Interests</h3>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              className="input-field flex-1"
              placeholder="Add an interest..."
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addInterest()}
            />
            <button onClick={addInterest} className="btn-primary">
              Add
            </button>
          </div>

          {profile.interests.length === 0 && (
            <p className="text-gray-500 text-sm">
              No interests added yet.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {profile.interests.map((interest, idx) => (
              <span
                key={idx}
                className="px-4 py-2 bg-secondary-100 text-secondary-700 rounded-full font-medium flex items-center gap-2"
              >
                {interest}
                <button
                  onClick={() => removeInterest(idx)}
                  className="hover:text-red-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;
