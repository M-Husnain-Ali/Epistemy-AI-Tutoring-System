import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../services/api';
import { Card, Button, Input, StaggerContainer, StaggerItem } from '../ui';
import { 
  Eye, 
  Copy, 
  Edit, 
  Save, 
  X, 
  ExternalLink, 
  User, 
  Calendar, 
  CheckCircle,
  Sparkles,
  Settings,
  Link2
} from 'lucide-react';

const LandingPageGenerator: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [previewMode, setPreviewMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profileData, setProfileData] = useState({
    bio: user?.bio || '',
    calendly_link: user?.calendly_link || '',
    specialties: user?.specialties || '',
    hourly_rate: user?.hourly_rate || '',
    years_experience: user?.years_experience || '',
  });

  // Update profileData when user changes
  useEffect(() => {
    if (user) {
      setProfileData({
        bio: user.bio || '',
        calendly_link: user.calendly_link || '',
        specialties: user.specialties || '',
        hourly_rate: user.hourly_rate || '',
        years_experience: user.years_experience || '',
      });
    }
  }, [user]);

  const generateLandingPageUrl = () => {
    return `${window.location.origin}/tutor/${user?.username}`;
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generateLandingPageUrl());
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProfileData({
      ...profileData,
      [name]: value,
    });
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await authAPI.updateProfile(profileData);
      
      // Handle different response formats
      const updatedUser = response.data.user || response.data;
      updateUser(updatedUser);
      
      setEditMode(false);
      setSuccess('Profile updated successfully!');
      setError('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(
        error.response?.data?.message || 
        error.response?.data?.error ||
        error.message ||
        'Failed to update profile. Please try again.'
      );
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  const getProfileCompleteness = () => {
    const fields = [
      user?.first_name,
      user?.last_name,
      profileData.bio,
      profileData.calendly_link,
      profileData.specialties,
    ];
    const completed = fields.filter(field => field && field.trim().length > 0).length;
    return Math.round((completed / fields.length) * 100);
  };

  if (previewMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30">
        {/* Preview Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="container-custom py-4 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900">Landing Page Preview</h2>
            <div className="flex space-x-3">
              <Button
                variant="secondary"
                size="sm"
                icon={<Edit className="w-4 h-4" />}
                onClick={() => {
                  setPreviewMode(false);
                  setEditMode(true);
                }}
              >
                Edit Profile
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => setPreviewMode(false)}
              >
                Close Preview
              </Button>
            </div>
          </div>
        </div>

        {/* Landing Page Content */}
        <div className="container-custom py-16">
          <div className="max-w-4xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="mb-8">
                {user?.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={`${user.first_name} ${user.last_name}`}
                    className="w-32 h-32 rounded-full mx-auto object-cover shadow-lg border-4 border-white"
                  />
                ) : (
                  <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                    {user?.first_name?.[0]}{user?.last_name?.[0]}
                  </div>
                )}
              </div>
              
              <h1 className="text-5xl font-display font-bold text-gray-900 mb-4">
                {user?.first_name} {user?.last_name}
              </h1>
              
              <p className="text-2xl text-gray-600 mb-6">
                Professional Tutor & Educator
              </p>
              
              {profileData.specialties && (
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                                     {profileData.specialties.split(',').map((specialty: string, index: number) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                    >
                      {specialty.trim()}
                    </span>
                  ))}
                </div>
              )}
              
              {profileData.bio && (
                <p className="text-lg text-gray-700 max-w-3xl mx-auto mb-8 leading-relaxed">
                  {profileData.bio}
                </p>
              )}
              
              {profileData.calendly_link && (
                <Button
                  as="a"
                  href={profileData.calendly_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="xl"
                  gradient
                  icon={<Calendar className="w-5 h-5" />}
                  className="shadow-2xl hover:shadow-primary-500/25"
                >
                  Book a Session
                </Button>
              )}
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {[
                {
                  icon: Sparkles,
                  title: "AI-Powered Learning",
                  description: "Advanced AI analysis provides personalized insights and feedback",
                  gradient: "from-primary-500 to-accent-500"
                },
                {
                  icon: CheckCircle,
                  title: "Proven Results",
                  description: "Track your progress with detailed analytics and improvement metrics",
                  gradient: "from-success-500 to-success-600"
                },
                {
                  icon: User,
                  title: "Personalized Approach",
                  description: "Tailored learning experience designed specifically for your needs",
                  gradient: "from-secondary-500 to-primary-500"
                }
              ].map((feature, index) => (
                <Card key={index} variant="default" padding="lg" hover className="text-center">
                  <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </Card>
              ))}
            </div>

            {/* Experience Stats */}
            {(profileData.years_experience || profileData.hourly_rate) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
                {profileData.years_experience && (
                  <Card variant="glass" padding="lg" className="text-center">
                    <div className="text-3xl font-bold text-primary-600 mb-2">
                      {profileData.years_experience}+ Years
                    </div>
                    <div className="text-gray-600">Teaching Experience</div>
                  </Card>
                )}
                {profileData.hourly_rate && (
                  <Card variant="glass" padding="lg" className="text-center">
                    <div className="text-3xl font-bold text-secondary-600 mb-2">
                      ${profileData.hourly_rate}/hr
                    </div>
                    <div className="text-gray-600">Starting Rate</div>
                  </Card>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Landing Page Generator</h3>
          <p className="text-gray-600">Create and customize your professional tutoring page</p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="secondary"
            size="sm"
            icon={<Eye className="w-4 h-4" />}
            onClick={() => setPreviewMode(true)}
          >
            Preview
          </Button>
          <Button
            as="a"
            href={generateLandingPageUrl()}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            size="sm"
            icon={<ExternalLink className="w-4 h-4" />}
          >
            View Live
          </Button>
        </div>
      </div>

      {/* Profile Completeness */}
      <Card variant="glass" padding="lg" className="border-primary-200 bg-primary-50/50">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold text-primary-900">Profile Completeness</h4>
          <span className="text-2xl font-bold text-primary-600">{getProfileCompleteness()}%</span>
        </div>
        <div className="w-full bg-primary-200 rounded-full h-3 mb-4">
          <div
            className="bg-gradient-to-r from-primary-500 to-secondary-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${getProfileCompleteness()}%` }}
          ></div>
        </div>
        <p className="text-sm text-primary-800">
          Complete your profile to create a more engaging landing page for your students
        </p>
      </Card>

      {/* Landing Page URL */}
      <Card variant="default" padding="lg">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-gradient-to-r from-accent-500 to-secondary-500 rounded-lg flex items-center justify-center">
            <Link2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-gray-900">Your Landing Page URL</h4>
            <p className="text-sm text-gray-600">Share this link with your students</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="text"
            value={generateLandingPageUrl()}
            readOnly
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 font-mono text-sm"
          />
          <Button
            variant={copySuccess ? "success" : "secondary"}
            size="sm"
            icon={copySuccess ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            onClick={copyToClipboard}
          >
            {copySuccess ? "Copied!" : "Copy"}
          </Button>
        </div>
      </Card>

      {/* Profile Information */}
      <Card variant="default" padding="lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-secondary-500 to-primary-500 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900">Profile Information</h4>
              <p className="text-sm text-gray-600">Customize how you appear to students</p>
            </div>
          </div>
          
          {!editMode ? (
            <Button
              variant="primary"
              size="sm"
              icon={<Edit className="w-4 h-4" />}
              onClick={() => setEditMode(true)}
            >
              Edit Profile
            </Button>
          ) : (
            <div className="flex space-x-2">
              <Button
                variant="secondary"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={() => setEditMode(false)}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                size="sm"
                icon={<Save className="w-4 h-4" />}
                onClick={handleSaveProfile}
                loading={loading}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save'}
              </Button>
            </div>
          )}
        </div>

        {editMode ? (
          <StaggerContainer className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-600 text-sm">{success}</p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <StaggerItem>
                <Input
                  label="Bio"
                  name="bio"
                  value={profileData.bio}
                  onChange={handleProfileChange}
                  placeholder="Tell students about yourself..."
                  helperText="Describe your teaching style and expertise"
                />
              </StaggerItem>
              
              <StaggerItem>
                <Input
                  label="Specialties"
                  name="specialties"
                  value={profileData.specialties}
                  onChange={handleProfileChange}
                  placeholder="Math, Physics, Chemistry"
                  helperText="Comma-separated list of subjects"
                />
              </StaggerItem>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <StaggerItem>
                <Input
                  label="Years of Experience"
                  name="years_experience"
                  type="number"
                  value={profileData.years_experience}
                  onChange={handleProfileChange}
                  placeholder="5"
                  helperText="How many years have you been teaching?"
                />
              </StaggerItem>
              
              <StaggerItem>
                <Input
                  label="Hourly Rate ($)"
                  name="hourly_rate"
                  type="number"
                  value={profileData.hourly_rate}
                  onChange={handleProfileChange}
                  placeholder="50"
                  helperText="Your starting hourly rate"
                />
              </StaggerItem>
            </div>

            <StaggerItem>
              <Input
                label="Booking Link"
                name="calendly_link"
                type="url"
                value={profileData.calendly_link}
                onChange={handleProfileChange}
                placeholder="https://calendly.com/your-username"
                helperText="Link to your Calendly or booking system"
              />
            </StaggerItem>
          </StaggerContainer>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Name</label>
                <p className="text-gray-900">{user?.first_name} {user?.last_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Email</label>
                <p className="text-gray-900">{user?.email}</p>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Bio</label>
              <p className="text-gray-900">{profileData.bio || 'No bio added yet'}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Specialties</label>
                <p className="text-gray-900">{profileData.specialties || 'Not specified'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Booking Link</label>
                <p className="text-gray-900">{profileData.calendly_link || 'No booking link configured'}</p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Tips Card */}
      <Card variant="glass" padding="lg" className="border-accent-200 bg-accent-50/50">
        <div className="flex items-start space-x-3">
          <Sparkles className="w-5 h-5 text-accent-600 mt-1" />
          <div>
            <h4 className="font-semibold text-accent-900 mb-2">Pro Tips for Your Landing Page</h4>
            <ul className="text-sm text-accent-800 space-y-1">
              <li>• Add a professional bio to build trust with potential students</li>
              <li>• Include your specialties to attract the right students</li>
              <li>• Set up a booking link for easy session scheduling</li>
              <li>• Keep your profile information up to date</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default LandingPageGenerator; 