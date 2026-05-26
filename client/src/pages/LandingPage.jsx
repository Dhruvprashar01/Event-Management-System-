import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiCalendar, FiUsers, FiZap, FiStar, FiMapPin } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import api from '../services/api';
import EventCard from '../components/ui/EventCard';

const stats = [
  { label: 'Events Hosted', value: '500+' },
  { label: 'Happy Attendees', value: '50K+' },
  { label: 'Cities', value: '25+' },
  { label: 'Categories', value: '10+' },
];

const features = [
  {
    icon: FiZap,
    title: 'AI-Powered Assistant',
    description: 'Get personalized event recommendations and instant answers with our intelligent AI assistant.',
    color: 'from-indigo-500 to-purple-500'
  },
  {
    icon: FiCalendar,
    title: 'Smart Event Discovery',
    description: 'Find events that match your interests with advanced search, filters, and AI recommendations.',
    color: 'from-pink-500 to-rose-500'
  },
  {
    icon: FiUsers,
    title: 'Seamless Registration',
    description: 'Register for events in seconds and get QR code tickets delivered instantly.',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: FiStar,
    title: 'Real-time Updates',
    description: 'Stay informed with instant notifications about event changes, reminders, and updates.',
    color: 'from-amber-500 to-orange-500'
  },
];

const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get('/events/featured');
        setFeaturedEvents(data.events.slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch featured events');
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-600/5 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm font-medium mb-8"
          >
            <HiSparkles className="text-indigo-400" />
            AI-Powered Event Management Platform
            <HiSparkles className="text-indigo-400" />
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-white leading-tight mb-6"
          >
            Discover Events
            <br />
            <span className="gradient-text">Powered by AI</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Evento AI uses artificial intelligence to help you discover, register, and manage events effortlessly. Your personal AI assistant is always ready to help.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/events" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
              Explore Events <FiArrowRight />
            </Link>
            <Link to="/register" className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
              Get Started Free
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 max-w-3xl mx-auto"
          >
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-black gradient-text">{stat.value}</p>
                <p className="text-gray-500 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-1">
            <div className="w-1.5 h-3 rounded-full bg-indigo-400 animate-bounce" />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl font-black text-white mb-4"
            >
              Why Choose <span className="gradient-text">Evento AI?</span>
            </motion.h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              Everything you need to discover and manage events, powered by cutting-edge AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="glass rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="text-white text-xl" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <motion.h2
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="text-4xl font-black text-white"
              >
                Featured <span className="gradient-text">Events</span>
              </motion.h2>
              <p className="text-gray-400 mt-2">Handpicked events you'll love</p>
            </div>
            <Link to="/events" className="btn-secondary text-sm py-2.5 px-5 flex items-center gap-2">
              View All <FiArrowRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredEvents.map((event, i) => (
                <EventCard key={event._id} event={event} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AI Assistant CTA */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(168,85,247,0.2) 50%, rgba(236,72,153,0.2) 100%)',
              border: '1px solid rgba(99,102,241,0.3)'
            }}
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
            </div>
            <div className="relative p-12 md:p-16 text-center">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-indigo-500/30">
                <HiSparkles className="text-white text-3xl" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-4">
                Meet Your AI Event Assistant
              </h2>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto mb-8">
                Ask anything, get instant answers. Our AI assistant helps you find events, register, and navigate the platform using voice or text commands.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                  <HiSparkles /> Try AI Assistant
                </Link>
                <Link to="/events" className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
                  Browse Events <FiArrowRight />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-black text-white text-center mb-10">
            Browse by <span className="gradient-text">Category</span>
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {['Technology', 'Music', 'Sports', 'Art', 'Business', 'Education', 'Health', 'Food', 'Gaming'].map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/events?category=${cat}`}
                  className="px-5 py-2.5 rounded-full glass hover:bg-indigo-500/20 hover:border-indigo-500/40 border border-white/10 text-gray-300 hover:text-indigo-300 text-sm font-medium transition-all duration-200"
                >
                  {cat}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
