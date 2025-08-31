import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { sessionsAPI, paymentsAPI } from '../../services/api';
import { Session } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import BookingSection from './BookingSection';
import LandingPageGenerator from './LandingPageGenerator';
import { Card, Button, LoadingSpinner, StaggerContainer, StaggerItem, HoverScale } from '../ui';
import { 
  BookOpen, 
  Upload, 
  Users, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Brain, 
  Target,
  Clock,
  CheckCircle,
  Globe,
  BarChart3,
  Plus,
  Eye,
  Share,
  Award,
  Sparkles
} from 'lucide-react';

const TutorDashboard: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [earnings, setEarnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'booking' | 'earnings' | 'landing'>('overview');
  const { user } = useAuth();

  useEffect(() => {
    fetchSessions();
    fetchEarnings();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await sessionsAPI.tutorSessions();
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEarnings = async () => {
    try {
      const response = await paymentsAPI.tutorEarnings();
      setEarnings(response.data);
    } catch (error) {
      console.error('Error fetching earnings:', error);
    }
  };

  const stats = {
    totalSessions: sessions.length,
    completedSessions: sessions.filter(s => s.status === 'completed').length,
    studentsReached: new Set(sessions.map(s => s.student?.id).filter(Boolean)).size,
    totalEarnings: earnings?.total_earnings || 0,
    pendingPayments: earnings?.pending_earnings || 0,
    thisMonthSessions: sessions.filter(s => {
      const sessionDate = new Date(s.created_at);
      const now = new Date();
      return sessionDate.getMonth() === now.getMonth() && sessionDate.getFullYear() === now.getFullYear();
    }).length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-secondary-50/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20"></div>
        <div className="relative z-10 flex justify-center items-center h-screen">
          <LoadingSpinner size="xl" text="Loading your dashboard..." />
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'sessions', label: 'Sessions', icon: BookOpen, count: sessions.length },
    { id: 'booking', label: 'Booking', icon: Calendar },
    { id: 'earnings', label: 'Earnings', icon: DollarSign },
    { id: 'landing', label: 'Landing Page', icon: Globe },
  ];

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: 'Total Sessions',
            value: stats.totalSessions,
            icon: BookOpen,
            gradient: 'from-primary-500 to-accent-500',
            description: 'All time sessions',
            trend: `+${stats.thisMonthSessions} this month`
          },
          {
            title: 'Students Reached',
            value: stats.studentsReached,
            icon: Users,
            gradient: 'from-secondary-500 to-primary-500',
            description: 'Unique students',
            trend: 'Growing audience'
          },
          {
            title: 'Completion Rate',
            value: `${stats.totalSessions > 0 ? Math.round((stats.completedSessions / stats.totalSessions) * 100) : 0}%`,
            icon: Target,
            gradient: 'from-success-500 to-success-600',
            description: 'Session success',
            trend: 'Excellent rate'
          },
          {
            title: 'Total Earnings',
            value: `$${stats.totalEarnings.toFixed(2)}`,
            icon: DollarSign,
            gradient: 'from-accent-500 to-secondary-500',
            description: 'Revenue generated',
            trend: `$${stats.pendingPayments.toFixed(2)} pending`
          }
        ].map((stat, index) => (
          <HoverScale key={stat.title} scale={1.02}>
            <Card variant="glass" padding="lg" className="group">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${stat.gradient} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                  <div className="text-xs text-gray-500">{stat.description}</div>
                </div>
              </div>
              <div className="text-sm font-medium text-gray-700 mb-1">{stat.title}</div>
              <div className="text-xs text-gray-500">{stat.trend}</div>
            </Card>
          </HoverScale>
        ))}
      </div>

      {/* Quick Actions */}
      <Card variant="default" padding="lg">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            as={Link}
            to="/tutor/upload"
            variant="primary"
            size="lg"
            gradient
            icon={<Upload className="w-5 h-5" />}
            className="justify-center"
          >
            Upload New Session
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon={<Calendar className="w-5 h-5" />}
            onClick={() => setActiveTab('booking')}
            className="justify-center"
          >
            Manage Booking
          </Button>
          <Button
            variant="secondary"
            size="lg"
            icon={<Globe className="w-5 h-5" />}
            onClick={() => setActiveTab('landing')}
            className="justify-center"
          >
            Customize Landing
          </Button>
        </div>
      </Card>

      {/* Recent Sessions Preview */}
      <Card variant="default" padding="lg">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Recent Sessions</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setActiveTab('sessions')}
            icon={<Eye className="w-4 h-4" />}
          >
            View All
          </Button>
        </div>
        <div className="space-y-4">
          {sessions.slice(0, 3).map((session) => (
            <div key={session.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  session.status === 'completed' 
                    ? 'bg-success-100 text-success-600'
                    : session.status === 'processing'
                    ? 'bg-warning-100 text-warning-600'
                    : 'bg-primary-100 text-primary-600'
                }`}>
                  {session.status === 'completed' ? <CheckCircle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{session.title}</div>
                  <div className="text-sm text-gray-500">
                    {new Date(session.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  as={Link}
                  to={`/session/${session.id}`}
                  variant="ghost"
                  size="sm"
                >
                  View
                </Button>
              </div>
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Upload className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No sessions yet. Upload your first session to get started!</p>
            </div>
          )}
        </div>
      </Card>

      {/* Achievement */}
      {stats.totalSessions >= 10 && (
        <Card variant="gradient" padding="lg" className="text-center">
          <div className="flex items-center justify-center mb-4">
            <Award className="w-8 h-8 text-secondary-600 mr-2" />
            <h3 className="text-xl font-bold text-gray-900">Teaching Excellence!</h3>
          </div>
          <p className="text-gray-600 mb-4">
            You've created {stats.totalSessions} sessions and helped {stats.studentsReached} students learn!
          </p>
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-secondary-100 border border-secondary-200 rounded-full text-secondary-700 text-sm">
            <Sparkles className="w-4 h-4" />
            <span>Master Educator</span>
          </div>
        </Card>
      )}
    </div>
  );

  const renderSessions = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900">All Sessions</h3>
        <Button
          as={Link}
          to="/tutor/upload"
          variant="primary"
          gradient
          icon={<Plus className="w-5 h-5" />}
        >
          Upload Session
        </Button>
      </div>

      {sessions.length === 0 ? (
        <Card variant="default" padding="xl" className="text-center">
          <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Upload className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-4">No Sessions Yet</h3>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Upload your first tutoring session to start using AI-powered insights and analytics.
          </p>
          <Button
            as={Link}
            to="/tutor/upload"
            variant="primary"
            size="lg"
            gradient
            icon={<Upload className="w-5 h-5" />}
          >
            Upload Your First Session
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sessions.map((session) => (
            <HoverScale key={session.id} scale={1.02}>
              <Card variant="default" padding="lg" hover className="h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                      session.status === 'completed' 
                        ? 'bg-gradient-to-r from-success-500 to-success-600'
                        : session.status === 'processing'
                        ? 'bg-gradient-to-r from-warning-500 to-warning-600'
                        : 'bg-gradient-to-r from-primary-500 to-secondary-600'
                    }`}>
                      {session.status === 'completed' ? (
                        <CheckCircle className="w-6 h-6 text-white" />
                      ) : session.status === 'processing' ? (
                        <Clock className="w-6 h-6 text-white" />
                      ) : (
                        <Upload className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 line-clamp-1">
                        {session.title}
                      </h3>
                      <div className="text-sm text-gray-500 mt-1">
                        {new Date(session.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>
                  
                  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                    session.status === 'completed'
                      ? 'bg-success-100 text-success-700'
                      : session.status === 'processing'
                      ? 'bg-warning-100 text-warning-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {session.status === 'completed' ? 'Complete' : 
                     session.status === 'processing' ? 'Processing' : 'New'}
                  </div>
                </div>

                {session.topics && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      📚 {session.topics.main_topic}
                    </p>
                    {session.topics.subtopics && session.topics.subtopics.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {session.topics.subtopics.slice(0, 2).map((subtopic, index) => (
                          <span
                            key={index}
                            className="inline-block bg-secondary-100 text-secondary-700 text-xs px-2 py-1 rounded-full"
                          >
                            {subtopic}
                          </span>
                        ))}
                        {session.topics.subtopics.length > 2 && (
                          <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">
                            +{session.topics.subtopics.length - 2} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    {session.student && (
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        Shared
                      </div>
                    )}
                    {session.has_ai_outputs && (
                      <div className="flex items-center text-primary-600">
                        <Brain className="w-4 h-4 mr-1" />
                        AI Ready
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      as={Link}
                      to={`/session/${session.id}`}
                      variant="ghost"
                      size="sm"
                      icon={<Eye className="w-4 h-4" />}
                    >
                      View
                    </Button>
                    {session.is_shared && (
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Share className="w-4 h-4" />}
                      >
                        Share
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            </HoverScale>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-secondary-50/30 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-mesh opacity-20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-secondary-400/10 to-primary-400/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/10 to-secondary-400/10 rounded-full blur-3xl animate-float delay-1000"></div>
      </div>

      <div className="relative z-10 container-custom pt-24 pb-12">
        {/* Header */}
        <StaggerContainer className="mb-12">
          <StaggerItem>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
                  Welcome back, <span className="text-gradient">{user?.first_name}</span>
                </h1>
                <p className="text-xl text-gray-600">
                  Manage your sessions, track student progress, and grow your tutoring business
                </p>
              </div>
              <div className="hidden md:block">
                <div className="w-20 h-20 bg-gradient-to-br from-secondary-500 to-primary-600 rounded-3xl flex items-center justify-center shadow-lg animate-pulse-gentle">
                  <BookOpen className="w-10 h-10 text-white" />
                </div>
              </div>
            </div>
          </StaggerItem>
        </StaggerContainer>

        {/* Navigation Tabs */}
        <Card variant="glass" padding="sm" className="mb-8 inline-block">
          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-secondary-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.id
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </Card>

        {/* Tab Content */}
        <StaggerContainer>
          <StaggerItem>
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'sessions' && renderSessions()}
            {activeTab === 'booking' && <BookingSection />}
            {activeTab === 'earnings' && (
              <Card variant="default" padding="lg">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Earnings Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card variant="glass" padding="lg" className="text-center">
                    <DollarSign className="w-12 h-12 text-success-600 mx-auto mb-4" />
                    <div className="text-2xl font-bold text-gray-900">${stats.totalEarnings.toFixed(2)}</div>
                    <div className="text-sm text-gray-500">Total Earnings</div>
                  </Card>
                  <Card variant="glass" padding="lg" className="text-center">
                    <Clock className="w-12 h-12 text-warning-600 mx-auto mb-4" />
                    <div className="text-2xl font-bold text-gray-900">${stats.pendingPayments.toFixed(2)}</div>
                    <div className="text-sm text-gray-500">Pending Payments</div>
                  </Card>
                  <Card variant="glass" padding="lg" className="text-center">
                    <TrendingUp className="w-12 h-12 text-primary-600 mx-auto mb-4" />
                    <div className="text-2xl font-bold text-gray-900">${(stats.totalEarnings / Math.max(stats.totalSessions, 1)).toFixed(2)}</div>
                    <div className="text-sm text-gray-500">Avg per Session</div>
                  </Card>
                </div>
              </Card>
            )}
            {activeTab === 'landing' && <LandingPageGenerator />}
          </StaggerItem>
        </StaggerContainer>
      </div>
    </div>
  );
};

export default TutorDashboard; 