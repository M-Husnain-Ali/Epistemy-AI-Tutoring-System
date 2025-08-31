import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
import TutorDashboard from './components/Tutor/TutorDashboard';
import UploadSession from './components/Tutor/UploadSession';
import LandingPageGenerator from './components/Tutor/LandingPageGenerator';
import StudentVault from './components/Student/StudentVault';
import TutorList from './components/Student/TutorList';
import SessionDetail from './components/Session/SessionDetail';
import TutorLandingPage from './components/TutorLandingPage';
import { Button, Card, LoadingSpinner } from './components/ui';
import { Play, Sparkles, Brain, TrendingUp, Target, Users, Star, CheckCircle } from 'lucide-react';
import './App.css';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner size="xl" text="Loading..." />
      </div>
    );
  }
  
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const DashboardRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return user?.user_type === 'tutor' ? 
    <Navigate to="/tutor/dashboard" /> : 
    <Navigate to="/student/vault" />;
};

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();
  
  if (isAuthenticated) {
    return <DashboardRedirect />;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 bg-mesh opacity-30"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-primary-400/20 to-secondary-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/20 to-primary-400/20 rounded-full blur-3xl animate-float delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-secondary-400/10 to-accent-400/10 rounded-full blur-3xl animate-spin-slow"></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-primary-400/20 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 pt-20">
        {/* Hero Section */}
        <section className="container-custom section-padding">
          <div className="text-center max-w-5xl mx-auto">
            {/* Hero Badge */}
            <div className="mb-8 animate-fade-in-up">
              <span className="inline-flex items-center glass rounded-full px-6 py-3 text-sm font-medium text-primary-700 shadow-lg">
                <Sparkles className="w-4 h-4 mr-2" />
                AI-Powered Learning Revolution
                <span className="ml-2 w-2 h-2 bg-success-400 rounded-full animate-pulse"></span>
              </span>
            </div>

            {/* Main Headline */}
            <div className="mb-12 animate-fade-in-up delay-200">
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold mb-8 leading-tight">
                <span className="text-gradient-rainbow">
                  Epistemy
                </span>
                <br />
                <span className="text-gray-900">Sessions</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-4xl mx-auto leading-relaxed">
                Transform tutoring with <span className="text-primary-600 font-semibold">GPT-4 powered insights</span>, 
                automated feedback, and <span className="text-secondary-600 font-semibold">intelligent progress tracking</span>
              </p>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-20 animate-fade-in-up delay-300">
                             <Button
                 as={Link}
                 to="/register"
                 variant="primary"
                 size="xl"
                 gradient
                 className="shadow-2xl hover:shadow-primary-500/25"
               >
                 Start Free Trial
               </Button>
              <Button
                variant="secondary"
                size="xl"
                icon={<Play className="w-5 h-5" />}
                className="shadow-lg hover:shadow-xl"
                onClick={() => {
                  const demoSection = document.getElementById('demo-section');
                  if (demoSection) {
                    demoSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Watch Demo
              </Button>
            </div>

            {/* Social Proof */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20 animate-fade-in-up delay-500">
              {[
                { number: "10K+", label: "Sessions Analyzed", icon: Target },
                { number: "95%", label: "Student Satisfaction", icon: Users },
                { number: "2.5x", label: "Faster Learning", icon: TrendingUp }
              ].map((stat, index) => (
                <Card
                  key={index}
                  variant="glass"
                  padding="lg"
                  hover
                  className="text-center group"
                >
                  <stat.icon className="w-12 h-12 text-primary-600 mx-auto mb-4 group-hover:scale-110 transition-transform duration-300" />
                  <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                  <div className="text-gray-600 font-medium">{stat.label}</div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="container-custom section-padding">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Powerful Features for
              <span className="text-gradient"> Modern Education</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Experience the future of tutoring with AI-driven insights and seamless collaboration tools
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {[
              {
                icon: Brain,
                title: "AI-Powered Analysis",
                description: "GPT-4 automatically extracts insights, generates quizzes, and provides personalized feedback from every session",
                gradient: "from-primary-500 to-accent-500",
                delay: "delay-100"
              },
              {
                icon: TrendingUp,
                title: "Real-time Progress",
                description: "Track learning progress with intelligent comparisons and detailed analytics across multiple sessions",
                gradient: "from-secondary-500 to-primary-500",
                delay: "delay-200"
              },
              {
                icon: Target,
                title: "Smart Quizzing",
                description: "Context-aware quiz generation with intelligent scoring for both multiple choice and open-ended questions",
                gradient: "from-accent-500 to-secondary-500",
                delay: "delay-300"
              }
            ].map((feature, index) => (
              <Card
                key={index}
                variant="gradient"
                padding="lg"
                hover
                className={`group animate-fade-in-up ${feature.delay}`}
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Testimonial Section */}
        <section className="container-custom section-padding">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Loved by <span className="text-gradient">Educators Worldwide</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {[
              {
                name: "Dr. Sarah Chen",
                role: "Math Professor",
                content: "Epistemy Sessions has revolutionized how I track student progress. The AI insights are incredibly accurate.",
                rating: 5
              },
              {
                name: "Michael Rodriguez",
                role: "Physics Tutor",
                content: "The automated quiz generation saves me hours of prep time while providing better learning outcomes.",
                rating: 5
              },
              {
                name: "Emily Johnson",
                role: "Language Teacher",
                content: "My students love the interactive features. Engagement has increased by 300% since we started using it.",
                rating: 5
              }
            ].map((testimonial, index) => (
              <Card
                key={index}
                variant="default"
                padding="lg"
                hover
                className={`animate-fade-in-up delay-${(index + 1) * 100}`}
              >
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-warning-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-6 italic">"{testimonial.content}"</p>
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-500">{testimonial.role}</div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Demo Video Section */}
        <section id="demo-section" className="container-custom section-padding bg-gradient-to-br from-gray-50 to-primary-50/20">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6 animate-fade-in-up">
              See Epistemy in Action
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto animate-fade-in-up delay-100">
              Watch how AI transforms tutoring sessions into comprehensive learning experiences
            </p>
          </div>

          <div className="max-w-5xl mx-auto animate-fade-in-up delay-200">
            <Card variant="glass" padding="lg" className="overflow-hidden">
              <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl flex items-center justify-center relative group cursor-pointer">
                {/* Video Thumbnail/Placeholder */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 to-secondary-600/20 opacity-90"></div>
                
                {/* Play Button */}
                <div className="relative z-10 flex flex-col items-center text-white">
                  <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 border-2 border-white/30">
                    <Play className="w-12 h-12 text-white ml-1" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Platform Demo</h3>
                  <p className="text-white/80 text-center max-w-md">
                    See how tutors upload sessions and students receive AI-powered insights
                  </p>
                </div>

                {/* Duration Badge */}
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm">
                  3:24
                </div>

                {/* Decorative Elements */}
                <div className="absolute top-8 left-8 w-3 h-3 bg-white/40 rounded-full animate-ping"></div>
                <div className="absolute bottom-8 right-12 w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
              </div>
              
              {/* Video Info */}
              <div className="mt-6 text-center">
                <p className="text-gray-600 text-sm">
                  🎥 Watch our 3-minute overview of the platform features
                </p>
              </div>
            </Card>
          </div>

          {/* Demo Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            {[
              {
                icon: "🎬",
                title: "Upload & Process",
                description: "See how tutors upload video sessions and our AI analyzes the content"
              },
              {
                icon: "🧠",
                title: "AI Insights",
                description: "Watch AI generate summaries, quizzes, and personalized feedback"
              },
              {
                icon: "📊",
                title: "Student Experience",
                description: "Explore how students access sessions and track their progress"
              }
            ].map((feature, index) => (
              <Card
                key={index}
                variant="glass"
                padding="lg"
                hover
                className="text-center group animate-fade-in-up"
                style={{ animationDelay: `${(index + 3) * 100}ms` }}
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="container-custom section-padding">
          <Card
            variant="gradient"
            padding="xl"
            className="text-center max-w-4xl mx-auto animate-fade-in-up"
          >
            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
              Ready to Transform Your Teaching?
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Join thousands of educators using AI to enhance learning outcomes and save time.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
                             <Button
                 as={Link}
                 to="/register"
                 variant="primary"
                 size="xl"
                 gradient
                 className="shadow-2xl hover:shadow-primary-500/25"
               >
                 Start Your Free Trial
               </Button>
              <span className="text-sm text-gray-500">No credit card required</span>
            </div>

            <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                14-day free trial
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 text-success-500 mr-2" />
                Cancel anytime
              </div>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:uidb64/:token" element={<ResetPassword />} />
            
            {/* Tutor Routes - Specific routes must come before dynamic routes */}
            <Route 
              path="/tutor/dashboard" 
              element={
                <ProtectedRoute>
                  <TutorDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/tutor/upload" 
              element={
                <ProtectedRoute>
                  <UploadSession />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/tutor/landing" 
              element={
                <ProtectedRoute>
                  <LandingPageGenerator />
                </ProtectedRoute>
              } 
            />
            
            {/* Public Tutor Landing Pages - Dynamic route comes last */}
            <Route path="/tutor/:username" element={<TutorLandingPage />} />
            
            {/* Student Routes */}
            <Route 
              path="/student/vault" 
              element={
                <ProtectedRoute>
                  <StudentVault />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student/sessions" 
              element={
                <ProtectedRoute>
                  <StudentVault />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/student/tutors" 
              element={
                <ProtectedRoute>
                  <TutorList />
                </ProtectedRoute>
              } 
            />
            
            {/* Session Routes */}
            <Route 
              path="/session/:id" 
              element={
                <ProtectedRoute>
                  <SessionDetail />
                </ProtectedRoute>
              } 
            />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
