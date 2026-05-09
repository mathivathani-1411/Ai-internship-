import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { User, Mail, BookOpen, MapPin, Briefcase, Save, Target } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ProfileSettings = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    location: '',
    education: '',
    skills: '', // String to be comma separated
    areasOfInterest: '', // String to be comma separated
  });

  useEffect(() => {
    if (user?.id) {
      fetch(`http://127.0.0.1:5000/api/student/profile/${user.id}`)
        .then(res => res.json())
        .then(data => {
            if(data) {
                setProfile(prev => ({ 
                  ...prev, 
                  ...data,
                  skills: Array.isArray(data.skills) ? data.skills.join(', ') : (data.skills || ''),
                  areasOfInterest: Array.isArray(data.areasOfInterest) ? data.areasOfInterest.join(', ') : (data.areasOfInterest || ''),
                }));
            }
        })
        .catch(console.error);
    }
  }, [user]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...profile,
        skills: profile.skills.split(',').map(s => s.trim()).filter(Boolean),
        areasOfInterest: profile.areasOfInterest.split(',').map(s => s.trim()).filter(Boolean)
      };

      const response = await fetch(`http://127.0.0.1:5000/api/student/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        alert('Profile updated successfully!');
      } else {
        alert('Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="job-seeker">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Profile Settings</h1>
          <p className="text-gray-600 mt-1">Update your personal details, skills, and areas of interest</p>
        </div>

        <div className="card p-6 max-w-4xl">
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Basic Info */}
            <div>
              <h3 className="text-xl font-bold mb-4 border-b pb-2">Basic Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input name="name" type="text" className="input-field pl-10" value={profile.name} onChange={handleChange} required />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input name="email" type="email" readOnly className="input-field pl-10 bg-gray-50" value={profile.email} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <div className="relative">
                    <input name="phone" type="text" className="input-field px-4" placeholder="+1 234 567 890" value={profile.phone} onChange={handleChange} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input name="location" type="text" className="input-field pl-10" placeholder="City, Country" value={profile.location} onChange={handleChange} />
                  </div>
                </div>
              </div>
            </div>

            {/* Academic & Professional Info */}
            <div>
              <h3 className="text-xl font-bold mb-4 border-b pb-2">Academic & Professional</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Education</label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input name="education" type="text" className="input-field pl-10" placeholder="B.Tech Computer Science, XYZ University" value={profile.education} onChange={handleChange} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Skills (Comma separated)</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input name="skills" type="text" className="input-field pl-10" placeholder="React, Python, Machine Learning" value={profile.skills} onChange={handleChange} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Areas of Interest (Comma separated)</label>
                  <div className="relative">
                    <Target className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input name="areasOfInterest" type="text" className="input-field pl-10" placeholder="Web Development, Data Science" value={profile.areasOfInterest} onChange={handleChange} />
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              <Save size={20} />
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
            
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfileSettings;
