import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { authAPI } from '../../services/api';
import { Card, Button, Input } from '../ui';
import { 
  Calendar, 
  Link2, 
  ExternalLink, 
  Edit, 
  Save, 
  X, 
  AlertCircle,
  Clock,
  Users,
  Settings,
  Info
} from 'lucide-react';

const BookingSection: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [calendlyLink, setCalendlyLink] = useState(user?.calendly_link || '');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSaveCalendlyLink = async () => {
    if (!calendlyLink.trim()) {
      setError('Please enter a booking link');
      return;
    }
    
    if (!validateCalendlyLink(calendlyLink)) {
      setError('Please enter a valid Calendly or Cal.com link');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await authAPI.updateProfile({ calendly_link: calendlyLink });
      updateUser(response.data.user);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating Calendly link:', error);
      setError('Failed to update booking link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const validateCalendlyLink = (link: string) => {
    try {
      const url = new URL(link);
      return url.hostname.includes('calendly.com') || 
             url.hostname.includes('cal.com') || 
             url.hostname.includes('acuityscheduling.com') ||
             url.hostname.includes('schedulicity.com');
    } catch {
      return false;
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setCalendlyLink(user?.calendly_link || '');
    setError('');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Booking Management</h3>
          <p className="text-gray-600">Manage your calendar integration and student bookings</p>
        </div>
        {user?.calendly_link && !isEditing && (
          <Button
            as="a"
            href={user.calendly_link}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            size="sm"
            icon={<ExternalLink className="w-4 h-4" />}
          >
            Open Calendar
          </Button>
        )}
      </div>

      {/* Main Content */}
      {!isEditing ? (
        <div className="space-y-6">
          {user?.calendly_link ? (
            <>
              {/* Current Link Card */}
              <Card variant="default" padding="lg">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-success-500 to-success-600 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">Active Booking Link</h4>
                    <p className="text-sm text-gray-600">Students can book sessions using this link</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Link2 className="w-5 h-5 text-gray-400" />
                      <a 
                        href={user.calendly_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 font-medium truncate max-w-md"
                      >
                        {user.calendly_link}
                      </a>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Edit className="w-4 h-4" />}
                      onClick={() => setIsEditing(true)}
                    >
                      Edit
                    </Button>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <Button
                    as="a"
                    href={user.calendly_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    icon={<Calendar className="w-4 h-4" />}
                  >
                    Test Booking
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<Settings className="w-4 h-4" />}
                    onClick={() => setIsEditing(true)}
                  >
                    Update Link
                  </Button>
                </div>
              </Card>

              {/* Calendar Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card variant="glass" padding="lg" className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">Active</div>
                  <div className="text-sm text-gray-600">Booking Status</div>
                </Card>

                <Card variant="glass" padding="lg" className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-secondary-500 to-primary-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">Available</div>
                  <div className="text-sm text-gray-600">For Students</div>
                </Card>

                <Card variant="glass" padding="lg" className="text-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-accent-500 to-secondary-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">24/7</div>
                  <div className="text-sm text-gray-600">Access</div>
                </Card>
              </div>

              {/* Calendar Embed */}
              <Card variant="default" padding="lg">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-gray-900">Live Calendar Preview</h4>
                    <p className="text-sm text-gray-600">See how students will view your booking calendar</p>
                  </div>
                </div>
                
                <div className="border-2 border-gray-200 rounded-2xl overflow-hidden">
                  <iframe
                    src={user.calendly_link.includes('?') ? user.calendly_link : `${user.calendly_link}?embed_domain=${window.location.hostname}&embed_type=Inline`}
                    width="100%"
                    height="600"
                    frameBorder="0"
                    title="Calendly Booking Preview"
                    className="w-full"
                  ></iframe>
                </div>
              </Card>
            </>
          ) : (
            /* No Link Configured */
            <Card variant="default" padding="xl" className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Calendar className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">No Booking Link Configured</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Connect your calendar to allow students to book sessions with you automatically.
              </p>
              <Button
                variant="primary"
                size="lg"
                gradient
                icon={<Calendar className="w-5 h-5" />}
                onClick={() => setIsEditing(true)}
              >
                Add Booking Link
              </Button>
            </Card>
          )}
        </div>
      ) : (
        /* Edit Mode */
        <Card variant="default" padding="lg">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900">Update Booking Link</h4>
              <p className="text-sm text-gray-600">Connect your calendar service for automatic booking</p>
            </div>
          </div>

          <div className="space-y-6">
            {error && (
              <Card variant="default" padding="md" className="border-error-200 bg-error-50">
                <div className="flex items-center space-x-3 text-error-700">
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </div>
              </Card>
            )}

            <Input
              label="Booking Link"
              type="url"
              value={calendlyLink}
              onChange={(e) => {
                setCalendlyLink(e.target.value);
                setError('');
              }}
              placeholder="https://calendly.com/your-username"
              error={calendlyLink && !validateCalendlyLink(calendlyLink) ? 'Please enter a valid booking link' : ''}
              helperText="Supported: Calendly, Cal.com, Acuity Scheduling, Schedulicity"
              leftIcon={<Link2 className="w-4 h-4" />}
            />

            {/* Info Card */}
            <Card variant="glass" padding="lg" className="border-primary-200 bg-primary-50/50">
              <div className="flex items-start space-x-3">
                <Info className="w-5 h-5 text-primary-600 mt-0.5" />
                <div>
                  <h5 className="font-semibold text-primary-900 mb-2">Setting up your booking link:</h5>
                  <ul className="text-sm text-primary-800 space-y-1">
                    <li>• Create an account with Calendly, Cal.com, or similar service</li>
                    <li>• Set your available hours and session types</li>
                    <li>• Copy your public booking link and paste it here</li>
                    <li>• Students will be able to book sessions automatically</li>
                  </ul>
                </div>
              </div>
            </Card>

            <div className="flex justify-end space-x-3">
              <Button
                variant="secondary"
                icon={<X className="w-4 h-4" />}
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                variant="success"
                icon={loading ? undefined : <Save className="w-4 h-4" />}
                onClick={handleSaveCalendlyLink}
                loading={loading}
                disabled={!calendlyLink.trim() || !validateCalendlyLink(calendlyLink)}
              >
                {loading ? 'Saving...' : 'Save Link'}
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default BookingSection; 