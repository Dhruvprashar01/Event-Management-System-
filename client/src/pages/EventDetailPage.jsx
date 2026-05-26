import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiCalendar, FiMapPin, FiUsers, FiClock, FiTag, FiShare2,
  FiBookmark, FiArrowLeft, FiCheck, FiX, FiExternalLink
} from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import { format } from 'date-fns';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CountdownTimer from '../components/ui/CountdownTimer';
import toast from 'react-hot-toast';

const EventDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data.event);
      setIsRegistered(data.isRegistered);
      setIsBookmarked(data.isBookmarked);
    } catch (error) {
      toast.error('Event not found');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to register for events');
      navigate('/login');
      return;
    }
    setRegistering(true);
    try {
      const { data } = await api.post(`/registrations/${id}`);
      setIsRegistered(true);
      setTicket(data.registration);
      setEvent(prev => ({ ...prev, registeredCount: prev.registeredCount + 1 }));
      toast.success('Successfully registered! Check your dashboard for your ticket.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!window.confirm('Are you sure you want to cancel your registration?')) return;
    try {
      await api.delete(`/registrations/${id}`);
      setIsRegistered(false);
      setEvent(prev => ({ ...prev, registeredCount: Math.max(0, prev.registeredCount - 1) }));
      toast.success('Registration cancelled');
    } catch (error) {
      toast.error('Failed to cancel registration');
    }
  };

  const handleBookmark = async () => {
    if (!isAuthenticated) { toast.error('Please login to bookmark'); return; }
    try {
      const { data } = await api.post(`/events/${id}/bookmark`);
      setIsBookmarked(data.isBookmarked);
      toast.success(data.message);
    } catch (error) {
      toast.error('Failed to update bookmark');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: event.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  const getImageUrl = () => {
    if (!event?.image) return 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200';
    if (event.image.startsWith('http')) return event.image;
    return `http://localhost:5000${event.image}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!event) return null;

  const isFull = event.registeredCount >= event.capacity;
  const fillPercent = Math.min((event.registeredCount / event.capacity) * 100, 100);
  const isPast = new Date(event.date) < new Date();

  return (
    <div className="min-h-screen pt-20 pb-16">
      {/* Hero Image */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        <img
          src={getImageUrl()}
          alt={event.title}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent" />

        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-950/60 backdrop-blur-sm text-white text-sm hover:bg-gray-950/80 transition-colors"
        >
          <FiArrowLeft /> Back
        </button>

        {/* Action buttons */}
        <div className="absolute top-6 right-6 flex items-center gap-2">
          <button onClick={handleShare} className="p-2.5 rounded-xl bg-gray-950/60 backdrop-blur-sm text-white hover:bg-gray-950/80 transition-colors">
            <FiShare2 />
          </button>
          <button
            onClick={handleBookmark}
            className={`p-2.5 rounded-xl backdrop-blur-sm transition-colors ${
              isBookmarked ? 'bg-indigo-600 text-white' : 'bg-gray-950/60 text-white hover:bg-gray-950/80'
            }`}
          >
            <FiBookmark className={isBookmarked ? 'fill-current' : ''} />
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-3xl p-8 mb-6"
            >
              {/* Category & Status */}
              <div className="flex items-center gap-3 mb-4">
                <span className="badge-primary">{event.category}</span>
                {event.featured && (
                  <span className="badge bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                    <HiSparkles className="mr-1" /> Featured
                  </span>
                )}
                {event.isFree ? (
                  <span className="badge-free">FREE</span>
                ) : (
                  <span className="badge bg-gray-700/50 text-white border border-white/20">₹{event.price}</span>
                )}
                {isPast && <span className="badge-danger">Past Event</span>}
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-white mb-6">{event.title}</h1>

              {/* Event Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="flex items-center gap-3 text-gray-300">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center">
                    <FiCalendar className="text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="font-medium">{format(new Date(event.date), 'EEEE, MMMM dd, yyyy')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <div className="w-10 h-10 rounded-xl bg-pink-500/20 flex items-center justify-center">
                    <FiClock className="text-pink-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Time</p>
                    <p className="font-medium">{event.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <FiMapPin className="text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="font-medium">{event.location?.venue}</p>
                    <p className="text-sm text-gray-400">{event.location?.city}, {event.location?.country}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                    <FiUsers className="text-amber-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Capacity</p>
                    <p className="font-medium">{event.registeredCount}/{event.capacity} registered</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white mb-3">About This Event</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-line">{event.description}</p>
              </div>

              {/* Tags */}
              {event.tags?.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-400 mb-2 flex items-center gap-2">
                    <FiTag /> Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {event.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Agenda */}
              {event.agenda?.length > 0 && (
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-white mb-4">Agenda</h2>
                  <div className="space-y-3">
                    {event.agenda.map((item, i) => (
                      <div key={i} className="flex items-start gap-4 p-3 rounded-xl bg-white/5">
                        <span className="text-indigo-400 font-mono text-sm font-bold min-w-[80px]">{item.time}</span>
                        <span className="text-gray-300 text-sm">{item.activity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Speakers */}
              {event.speakers?.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-white mb-4">Speakers</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {event.speakers.map((speaker, i) => (
                      <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-white/5">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                          {speaker.name[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{speaker.name}</p>
                          <p className="text-sm text-gray-400">{speaker.bio}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Registration Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-3xl p-6"
              >
                {/* Countdown */}
                {!isPast && (
                  <div className="mb-6">
                    <p className="text-sm text-gray-400 mb-3 text-center">Event starts in</p>
                    <CountdownTimer targetDate={event.date} />
                  </div>
                )}

                {/* Price */}
                <div className="text-center mb-4">
                  {event.isFree ? (
                    <p className="text-3xl font-black text-emerald-400">FREE</p>
                  ) : (
                    <p className="text-3xl font-black text-white">₹{event.price}</p>
                  )}
                  <p className="text-gray-500 text-sm">per person</p>
                </div>

                {/* Capacity bar */}
                <div className="mb-6">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{event.registeredCount} registered</span>
                    <span>{event.capacity - event.registeredCount} spots left</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        fillPercent > 80 ? 'bg-red-500' : fillPercent > 50 ? 'bg-yellow-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${fillPercent}%` }}
                    />
                  </div>
                </div>

                {/* Register Button */}
                {isPast ? (
                  <div className="text-center py-3 rounded-xl bg-gray-700/50 text-gray-500 text-sm">
                    This event has ended
                  </div>
                ) : isRegistered ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-green-500/20 border border-green-500/30 text-green-400 font-semibold">
                      <FiCheck /> You're Registered!
                    </div>
                    <Link
                      to="/dashboard"
                      className="block text-center py-2.5 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-sm hover:bg-indigo-500/30 transition-colors"
                    >
                      View My Ticket
                    </Link>
                    <button
                      onClick={handleCancelRegistration}
                      className="w-full py-2.5 rounded-xl text-red-400 text-sm hover:bg-red-500/10 border border-red-500/20 transition-colors"
                    >
                      Cancel Registration
                    </button>
                  </div>
                ) : isFull ? (
                  <div className="text-center py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-semibold">
                    Event is Fully Booked
                  </div>
                ) : (
                  <button
                    onClick={handleRegister}
                    disabled={registering}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {registering ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      `Register Now${event.isFree ? ' (Free)' : ` - ₹${event.price}`}`
                    )}
                  </button>
                )}
              </motion.div>

              {/* Organizer */}
              {event.organizer && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass rounded-2xl p-5"
                >
                  <h3 className="text-sm font-semibold text-gray-400 mb-3">Organized by</h3>
                  <div className="flex items-center gap-3">
                    <img
                      src={event.organizer.avatar
                        ? `http://localhost:5000${event.organizer.avatar}`
                        : `https://ui-avatars.com/api/?name=${encodeURIComponent(event.organizer.name)}&background=6366f1&color=fff`
                      }
                      alt={event.organizer.name}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div>
                      <p className="font-semibold text-white">{event.organizer.name}</p>
                      <p className="text-sm text-gray-400">{event.organizer.email}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;
