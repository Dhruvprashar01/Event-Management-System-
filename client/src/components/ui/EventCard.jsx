import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCalendar, FiMapPin, FiUsers, FiBookmark, FiClock } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import { format } from 'date-fns';

const categoryColors = {
  Technology: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300',
  Music: 'from-pink-500/20 to-rose-500/20 border-pink-500/30 text-pink-300',
  Sports: 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-300',
  Art: 'from-purple-500/20 to-violet-500/20 border-purple-500/30 text-purple-300',
  Business: 'from-amber-500/20 to-yellow-500/20 border-amber-500/30 text-amber-300',
  Education: 'from-indigo-500/20 to-blue-500/20 border-indigo-500/30 text-indigo-300',
  Health: 'from-teal-500/20 to-green-500/20 border-teal-500/30 text-teal-300',
  Food: 'from-orange-500/20 to-red-500/20 border-orange-500/30 text-orange-300',
  Gaming: 'from-violet-500/20 to-purple-500/20 border-violet-500/30 text-violet-300',
  Other: 'from-gray-500/20 to-slate-500/20 border-gray-500/30 text-gray-300',
};

const EventCard = ({ event, onBookmark, isBookmarked, index = 0 }) => {
  const categoryStyle = categoryColors[event.category] || categoryColors.Other;
  const isFull = event.registeredCount >= event.capacity;
  const fillPercent = Math.min((event.registeredCount / event.capacity) * 100, 100);

  const getImageUrl = () => {
    if (!event.image) return `https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800`;
    if (event.image.startsWith('http')) return event.image;
    return `http://localhost:5000${event.image}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="group glass rounded-2xl overflow-hidden card-hover"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={getImageUrl()}
          alt={event.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className={`badge bg-gradient-to-r ${categoryStyle} border text-xs`}>
            {event.category}
          </span>
          {event.featured && (
            <span className="badge bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 text-yellow-300">
              <HiSparkles className="mr-1" /> Featured
            </span>
          )}
        </div>

        {/* Price */}
        <div className="absolute top-3 right-3">
          {event.isFree ? (
            <span className="badge-free text-xs font-bold">FREE</span>
          ) : (
            <span className="badge bg-gray-900/80 text-white border border-white/20 text-xs font-bold">
              ₹{event.price}
            </span>
          )}
        </div>

        {/* Bookmark */}
        {onBookmark && (
          <button
            onClick={(e) => { e.preventDefault(); onBookmark(event._id); }}
            className={`absolute bottom-3 right-3 p-2 rounded-lg backdrop-blur-sm transition-all duration-200 ${
              isBookmarked
                ? 'bg-indigo-500 text-white'
                : 'bg-gray-900/60 text-gray-300 hover:bg-indigo-500/20 hover:text-indigo-300'
            }`}
          >
            <FiBookmark className={`text-sm ${isBookmarked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <Link to={`/events/${event._id}`}>
          <h3 className="font-bold text-white text-lg leading-tight mb-3 group-hover:text-indigo-300 transition-colors line-clamp-2">
            {event.title}
          </h3>
        </Link>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <FiCalendar className="text-indigo-400 flex-shrink-0" />
            <span>{format(new Date(event.date), 'MMM dd, yyyy')}</span>
            <FiClock className="text-indigo-400 ml-1 flex-shrink-0" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <FiMapPin className="text-pink-400 flex-shrink-0" />
            <span className="truncate">{event.location?.venue}, {event.location?.city}</span>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <div className="flex items-center gap-1">
              <FiUsers className="text-xs" />
              <span>{event.registeredCount}/{event.capacity} registered</span>
            </div>
            {isFull && <span className="text-red-400 font-medium">Full</span>}
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                fillPercent > 80 ? 'bg-red-500' : fillPercent > 50 ? 'bg-yellow-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        <Link
          to={`/events/${event._id}`}
          className={`block w-full text-center py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
            isFull
              ? 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600/80 to-purple-600/80 hover:from-indigo-600 hover:to-purple-600 text-white hover:shadow-lg hover:shadow-indigo-500/20'
          }`}
        >
          {isFull ? 'Fully Booked' : 'View Details'}
        </Link>
      </div>
    </motion.div>
  );
};

export default EventCard;
