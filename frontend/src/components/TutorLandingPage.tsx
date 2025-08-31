import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { Card, Button, LoadingSpinner, StaggerContainer, StaggerItem } from './ui';
import { 
  Calendar, 
  Star, 
  BookOpen, 
  Users, 
  Award, 
  ArrowLeft,
  ExternalLink,
  Clock,
  CheckCircle,
  Sparkles,
  Brain,
  Target
} from 'lucide-react';

interface TutorInfo {
  id: number;
  first_name: string;
  last_name: string;
  bio?: string;
  profile_picture?: string;
  calendly_link?: string;
  specialties?: string;
  hourly_rate?: string;
  years_experience?: string;
  total_sessions: number;
}

const TutorLandingPage: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const [tutor, setTutor] = useState<TutorInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTutorInfo = useCallback(async () => {
    try {
      const response = await authAPI.getTutorByUsername(username!);
      setTutor(response.data.tutor);
    } catch (err: any) {
      console.log('API Error:', err);
      setError(err.response?.data?.detail || 'Tutor not found');
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    if (username) {
      fetchTutorInfo();
    } else {
      setLoading(false);
      setError('No tutor specified');
    }
  }, [username, fetchTutorInfo]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20"></div>
        <div className="relative z-10 flex justify-center items-center h-screen">
          <LoadingSpinner size="xl" text="Loading tutor profile..." />
        </div>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20"></div>
        <div className="relative z-10 container-custom pt-24">
          <Card variant="default" padding="xl" className="text-center max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Users className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Tutor Not Found</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              The tutor profile you're looking for doesn't exist or is currently unavailable.
            </p>
            <div className="space-y-4">
              <Button
                variant="primary"
                icon={<ArrowLeft className="w-4 h-4" />}
                onClick={() => navigate('/')}
              >
                Go to Homepage
              </Button>
              <p className="text-sm text-gray-500">
                Looking for a specific tutor? Try using username: <code className="bg-gray-100 px-2 py-1 rounded">hassan</code>
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const specialtiesArray = tutor.specialties ? tutor.specialties.split(',').map(s => s.trim()) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-mesh opacity-20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-primary-400/10 to-secondary-400/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/10 to-primary-400/10 rounded-full blur-3xl animate-float delay-1000"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-white/20">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-gray-900">
                Epistemy Sessions
              </span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/')}
            >
              Back to Home
            </Button>
          </div>
        </div>
      </nav>

      <div className="relative z-10 container-custom py-16">
        <StaggerContainer className="max-w-5xl mx-auto">
          {/* Hero Section */}
          <StaggerItem>
            <div className="text-center mb-16">
              <div className="mb-8">
                {tutor.profile_picture ? (
                  <img
                    src={tutor.profile_picture}
                    alt={`${tutor.first_name} ${tutor.last_name}`}
                    className="w-32 h-32 rounded-full mx-auto object-cover shadow-lg border-4 border-white"
                  />
                ) : (
                  <div className="w-32 h-32 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold shadow-lg">
                    {tutor.first_name?.[0]}{tutor.last_name?.[0]}
                  </div>
                )}
              </div>
              
              <h1 className="text-5xl md:text-6xl font-display font-bold text-gray-900 mb-4">
                {tutor.first_name} {tutor.last_name}
              </h1>
              
              <p className="text-2xl text-gray-600 mb-6">
                Professional Tutor & Educator
              </p>
              
              {specialtiesArray.length > 0 && (
                <div className="flex flex-wrap justify-center gap-3 mb-8">
                  {specialtiesArray.map((specialty, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              )}
              
              {tutor.bio && (
                <p className="text-lg text-gray-700 max-w-3xl mx-auto mb-8 leading-relaxed">
                  {tutor.bio}
                </p>
              )}
              
              {tutor.calendly_link && (
                <Button
                  as="a"
                  href={tutor.calendly_link}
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
          </StaggerItem>

          {/* Stats Section */}
          <StaggerItem>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {tutor.years_experience && (
                <Card variant="glass" padding="lg" className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Award className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-primary-600 mb-2">
                    {tutor.years_experience}+ Years
                  </div>
                  <div className="text-gray-600">Teaching Experience</div>
                </Card>
              )}
              
              <Card variant="glass" padding="lg" className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-secondary-500 to-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-secondary-600 mb-2">
                  {tutor.total_sessions}+
                </div>
                <div className="text-gray-600">Sessions Completed</div>
              </Card>
              
              {tutor.hourly_rate && (
                <Card variant="glass" padding="lg" className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-accent-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-8 h-8 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-accent-600 mb-2">
                    ${tutor.hourly_rate}/hr
                  </div>
                  <div className="text-gray-600">Starting Rate</div>
                </Card>
              )}
            </div>
          </StaggerItem>

          {/* Features Grid */}
          <StaggerItem>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {[
                {
                  icon: Brain,
                  title: "AI-Powered Learning",
                  description: "Advanced AI analysis provides personalized insights and feedback for every session",
                  gradient: "from-primary-500 to-accent-500"
                },
                {
                  icon: Target,
                  title: "Personalized Approach",
                  description: "Tailored learning experience designed specifically for your individual needs and goals",
                  gradient: "from-secondary-500 to-primary-500"
                },
                {
                  icon: CheckCircle,
                  title: "Proven Results",
                  description: "Track your progress with detailed analytics and measurable improvement metrics",
                  gradient: "from-success-500 to-success-600"
                }
              ].map((feature, index) => (
                <Card key={index} variant="default" padding="lg" hover className="text-center h-full">
                  <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </Card>
              ))}
            </div>
          </StaggerItem>




        </StaggerContainer>
      </div>
    </div>
  );
};

export default TutorLandingPage; 