import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCalendar, FiBookmark, FiClock, FiZap, FiGrid, FiList } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import { format } from 'date-fns';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/ui/EventCard';
import toast from 'react-hot-toast';

const TicketCard = ({ registration }) => {
  const event = registration.event;
  if (!event) return null;

  const isPast = new Date(event.date) < new Date();
  const statusColors = {
    confirmed: 'text-green-400 bg-green-500/20 border-green-500/30',
    cancelled: 'text-red-400 bg-red-500/20 border-red-500/30',
    attended: 'text-blue-400 bg-blue-500/20 border-blue-500/30',
  };

  const getImageUrl = () => {
    if (!event.image) return 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400';
    if (event.image.startsWith('http')) return event.image;
    return `http://localhost:5000${event.image}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl overflow-hidden flex flex-col sm:flex-row"
    >
      <div className="w-full sm:w-32 h-32 sm:h-auto flex-shrink-0">
        <img src={getImageUrl()} alt={event.title} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400'; }} />
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <Link to={`/events/${event._id}`} className="font-bold text-white hover:text-indigo-300 transition-colors line-clamp-1">
              {event.title}
            </Link>
            <span className={`badge border text-xs flex-shrink-0 ${statusColors[registration.status] || statusColors.confirmed}`}>
              {registration.status}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <span className="flex items-center gap-1"><FiCalendar className="text-xs" /> {format(new Date(event.date), 'MMM dd, yyyy')}</span>
            <span className="flex items-center gap-1"><FiClock className="text-xs" /> {event.time}</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">{event.location?.city}</p>
        </div>
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-gray-500 font-mono">#{registration.ticketId}</span>
          {isPast ? (
            <span className="text-xs text-gray-500">Past Event</span>
          ) : (
            <Link to={`/events/${event._id}`} className="text-xs text-indigo-400 hover:text-indigo-300">View Details →</Link>
          )}
        </div>
      </div>
    </motion.div>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [regRes, recRes, bookRes] = await Promise.all([
        api.get('/registrations/my?limit=20'),
        api.get('/ai/recommendations'),
        api.get('/users/bookmarks'),
      ]);
      setRegistrations(regRes.data.registrations);
      setRecommendations(recRes.data.events);
      setBookmarks(bookRes.data.events);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const upcomingRegistrations = registrations.filter(r =>
    r.event && new Date(r.event.date) >= new Date() && r.status === 'confirmed'
  );
  const pastRegistrations = registrations.filter(r =>
    r.event && new Date(r.event.date) < new Date()
  );

  const getAvatarUrl = () => {
    if (user?.avatar) {
      if (user.avatar.startsWith('http')) return user.avatar;
      return `http://localhost:5000${user.avatar}`;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=6366f1&color=fff&size=80`;
  };

  const tabs = [
    { id: 'upcoming', label: 'Upcoming', count: upcomingRegistrations.length },
    { id: 'past', label: 'Past Events', count: pastRegistrations.length },
    { id: 'bookmarks', label: 'Bookmarks', count: bookmarks.length },
    { id: 'recommendations', label: 'For You', count: recommendations.length },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-4"
        >
          <img src={getAvatarUrl()} alt={user?.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/30" />
          <div className="flex-1">
            <h1 className="text-2xl font-black text-white">
              Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span>! 👋
            </h1>
            <p className="text-gray-400 text-sm mt-1">
              You have {upcomingRegistrations.length} upcoming event{upcomingRegistrations.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/ai-assistant" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-sm hover:bg-indigo-500/30 transition-colors">
              <HiSparkles /> AI Assistant
            </Link>
            <Link to="/events" className="btn-primary text-sm py-2 px-4">Browse Events</Link>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Registered', value: registrations.filter(r => r.status === 'confirmed').length, color: 'text-indigo-400' },
            { label: 'Upcoming', value: upcomingRegistrations.length, color: 'text-green-400' },
            { label: 'Attended', value: pastRegistrations.length, color: 'text-blue-400' },
            { label: 'Bookmarks', value: bookmarks.length, color: 'text-pink-400' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-5 text-center"
            >
              <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
              <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto custom-scrollbar pb-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20' : 'bg-white/10'}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-10 h-10 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === 'upcoming' && (
              <div>
                {upcomingRegistrations.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-4">🎪</div>
                    <h3 className="text-xl font-bold text-white mb-2">No upcoming events</h3>
                    <p className="text-gray-400 mb-6">Discover and register for events you'll love</p>
                    <Link to="/events" className="btn-primary">Browse Events</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {upcomingRegistrations.map(reg => <TicketCard key={reg._id} registration={reg} />)}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'past' && (
              <div>
                {pastRegistrations.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-4">📅</div>
                    <h3 className="text-xl font-bold text-white mb-2">No past events yet</h3>
                    <p className="text-gray-400">Your event history will appear here</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pastRegistrations.map(reg => <TicketCard key={reg._id} registration={reg} />)}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bookmarks' && (
              <div>
                {bookmarks.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-4">🔖</div>
                    <h3 className="text-xl font-bold text-white mb-2">No bookmarks yet</h3>
                    <p className="text-gray-400 mb-6">Save events you're interested in</p>
                    <Link to="/events" className="btn-primary">Explore Events</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bookmarks.map((event, i) => <EventCard key={event._id} event={event} index={i} />)}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'recommendations' && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <HiSparkles className="text-indigo-400" />
                  <p className="text-gray-400 text-sm">AI-powered recommendations based on your interests</p>
                </div>
                {recommendations.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-4">✨</div>
                    <h3 className="text-xl font-bold text-white mb-2">No recommendations yet</h3>
                    <p className="text-gray-400 mb-6">Update your interests to get personalized recommendations</p>
                    <Link to="/profile" className="btn-primary">Update Interests</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendations.map((event, i) => <EventCard key={event._id} event={event} index={i} />)}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
