import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usersAPI } from '../../services/api';
import { User } from '../../types';
import { Card, Button, LoadingSpinner, StaggerContainer, StaggerItem, HoverScale } from '../ui';
import { 
  Users, 
  Star, 
  BookOpen, 
  Calendar, 
  MapPin, 
  Clock, 
  DollarSign, 
  User as UserIcon,
  Award,
  ChevronRight,
  Search
} from 'lucide-react';

const TutorList: React.FC = () => {
  const [tutors, setTutors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const response = await usersAPI.list('tutor');
      
      // Handle paginated response - data is in response.data.results
      const tutorsData = (response.data as any).results || response.data;
      
      if (Array.isArray(tutorsData)) {
        setTutors(tutorsData);
      } else {
        console.error('Tutors API response is not an array:', tutorsData);
        setTutors([]);
      }
    } catch (error) {
      console.error('Error fetching tutors:', error);
      setError('Failed to load tutors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filteredTutors = (Array.isArray(tutors) ? tutors : []).filter(tutor => {
    const searchLower = searchTerm.toLowerCase();
    return (
      tutor.first_name?.toLowerCase().includes(searchLower) ||
      tutor.last_name?.toLowerCase().includes(searchLower) ||
      tutor.specialties?.toLowerCase().includes(searchLower) ||
      tutor.bio?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 pt-20 flex items-center justify-center">
        <LoadingSpinner size="xl" text="Loading tutors..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 pt-20 p-6">
        <div className="max-w-4xl mx-auto">
          <Card variant="default" padding="xl" className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Error Loading Tutors</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <Button onClick={fetchTutors} variant="primary">
              Try Again
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl mb-6">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Find Your Perfect Tutor
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Browse through our expert tutors and discover personalized learning experiences tailored just for you.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, specialties, or bio..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-2xl bg-white shadow-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card variant="glass" padding="lg" className="text-center">
            <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-white" />
            </div>
                         <div className="text-2xl font-bold text-gray-900 mb-1">{Array.isArray(tutors) ? tutors.length : 0}</div>
             <div className="text-gray-600">Expert Tutors</div>
           </Card>
           
           <Card variant="glass" padding="lg" className="text-center">
             <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
               <BookOpen className="w-6 h-6 text-white" />
             </div>
             <div className="text-2xl font-bold text-gray-900 mb-1">
               {Array.isArray(tutors) ? tutors.reduce((acc, tutor) => {
                 const specialties = tutor.specialties?.split(',').length || 0;
                 return acc + specialties;
               }, 0) : 0}
             </div>
             <div className="text-gray-600">Subject Areas</div>
           </Card>
           
           <Card variant="glass" padding="lg" className="text-center">
             <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-4">
               <Star className="w-6 h-6 text-white" />
             </div>
             <div className="text-2xl font-bold text-gray-900 mb-1">
               {Array.isArray(tutors) ? tutors.filter(tutor => tutor.calendly_link).length : 0}
             </div>
            <div className="text-gray-600">Available Now</div>
          </Card>
        </div>

        {/* Tutors Grid */}
        {filteredTutors.length === 0 ? (
          <Card variant="default" padding="xl" className="text-center">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No Tutors Found</h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {searchTerm 
                ? `No tutors match your search for "${searchTerm}". Try adjusting your search terms.`
                : "No tutors are currently available. Please check back later."
              }
            </p>
            {searchTerm && (
              <Button 
                onClick={() => setSearchTerm('')} 
                variant="secondary"
              >
                Clear Search
              </Button>
            )}
          </Card>
        ) : (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTutors.map((tutor, index) => (
              <StaggerItem key={tutor.id}>
                <HoverScale>
                  <Card variant="default" padding="lg" className="h-full flex flex-col">
                    {/* Tutor Header */}
                    <div className="flex items-start space-x-4 mb-6">
                      <div className="relative">
                        {tutor.profile_picture ? (
                          <img
                            src={tutor.profile_picture}
                            alt={`${tutor.first_name} ${tutor.last_name}`}
                            className="w-16 h-16 rounded-2xl object-cover"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center">
                            <UserIcon className="w-8 h-8 text-white" />
                          </div>
                        )}
                        {tutor.calendly_link && (
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold text-gray-900 mb-1">
                          {tutor.first_name} {tutor.last_name}
                        </h3>
                        <p className="text-sm text-gray-500">@{tutor.username}</p>
                        {tutor.years_experience && (
                          <div className="flex items-center mt-2 text-sm text-gray-600">
                            <Award className="w-4 h-4 mr-1" />
                            {tutor.years_experience} years experience
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bio */}
                    {tutor.bio && (
                      <p className="text-gray-600 mb-4 line-clamp-3 flex-1">
                        {tutor.bio}
                      </p>
                    )}

                    {/* Specialties */}
                    {tutor.specialties && (
                      <div className="mb-4">
                        <div className="flex flex-wrap gap-2">
                          {tutor.specialties.split(',').slice(0, 3).map((specialty, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium"
                            >
                              {specialty.trim()}
                            </span>
                          ))}
                          {tutor.specialties.split(',').length > 3 && (
                            <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                              +{tutor.specialties.split(',').length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Rate */}
                    {tutor.hourly_rate && (
                      <div className="flex items-center mb-4 text-gray-600">
                        <DollarSign className="w-4 h-4 mr-1" />
                        <span className="text-sm">${tutor.hourly_rate}/hour</span>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 mt-auto">
                      <Button
                        as={Link}
                        to={`/tutor/${tutor.username}`}
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        icon={<ChevronRight className="w-4 h-4" />}
                      >
                        View Profile
                      </Button>
                      
                      {tutor.calendly_link && (
                        <Button
                          as="a"
                          href={tutor.calendly_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="primary"
                          size="sm"
                          icon={<Calendar className="w-4 h-4" />}
                        >
                          Book
                        </Button>
                      )}
                    </div>
                  </Card>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>
        )}
      </div>
    </div>
  );
};

export default TutorList; 