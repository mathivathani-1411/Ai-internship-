import { useState, useEffect } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { Building2, Mail, Phone, MapPin, Globe, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const EmployerProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    companyName: user?.company || '',
    email: user?.email || '',
    phone: '',
    location: '',
    website: '',
    industry: '',
    companySize: '',
    description: '',
    founded: '',
  });

  useEffect(() => {
    if (user?.id) {
      fetch(`http://127.0.0.1:5000/api/employer/profile/${user.id}`)
        .then(res => res.json())
        .then(data => {
            if(data?.profileDetails) {
                setProfile(prev => ({ ...prev, ...data.profileDetails }));
            }
        })
        .catch(console.error);
    }
  }, [user]);

  const handleSave = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/employer/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileDetails: profile })
      });
      if (response.ok) {
        alert('Profile updated successfully!');
      } else {
        alert('Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating profile');
    }
  };

  return (
    <DashboardLayout role="employer">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Company Profile</h1>
          <p className="text-gray-600 mt-1">Manage your company information</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Company Logo */}
          <div className="card p-6 text-center">
            <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-4xl font-bold">
              {profile.companyName?.split(' ').map(n => n[0]).join('')}
            </div>
            <h3 className="text-xl font-bold text-gray-800">{profile.companyName}</h3>
            <p className="text-gray-600">{profile.industry}</p>
            <button className="btn-secondary mt-4">Change Logo</button>
          </div>

          {/* Company Info Form */}
          <div className="lg:col-span-2 card p-6">
            <h3 className="text-xl font-bold mb-4">Company Information</h3>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      type="text"
                      className="input-field pl-10"
                      value={profile.companyName}
                      onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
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
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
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
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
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
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3.5 text-gray-400" size={20} />
                    <input
                      type="text"
                      className="input-field pl-10"
                      value={profile.website}
                      onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Industry
                  </label>
                  <select
                    className="input-field"
                    value={profile.industry}
                    onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                  >
                    <option>Information Technology</option>
                    <option>Finance</option>
                    <option>Healthcare</option>
                    <option>Education</option>
                    <option>E-commerce</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Size
                  </label>
                  <select
                    className="input-field"
                    value={profile.companySize}
                    onChange={(e) => setProfile({ ...profile, companySize: e.target.value })}
                  >
                    <option>1-10 employees</option>
                    <option>11-50 employees</option>
                    <option>50-200 employees</option>
                    <option>200-500 employees</option>
                    <option>500+ employees</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Founded Year
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={profile.founded}
                    onChange={(e) => setProfile({ ...profile, founded: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Description
                </label>
                <textarea
                  className="input-field h-32 resize-none"
                  value={profile.description}
                  onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                />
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
      </div>
    </DashboardLayout>
  );
};

export default EmployerProfile;
