import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter, FiGrid, FiList, FiX } from 'react-icons/fi';
import api from '../services/api';
import EventCard from '../components/ui/EventCard';
import { SkeletonGrid } from '../components/ui/SkeletonCard';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['All', 'Technology', 'Music', 'Sports', 'Art', 'Business', 'Education', 'Health', 'Food', 'Gaming', 'Other'];
const SORT_OPTIONS = [
  { value: 'date', label: 'Date (Soonest)' },
  { value: 'date-desc', label: 'Date (Latest)' },
  { value: 'price', label: 'Price (Low to High)' },
  { value: 'registeredCount', label: 'Most Popular' },
];

const EventsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [bookmarks, setBookmarks] = useState(new Set());
  const [viewMode, setViewMode] = useState('grid');

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'All',
    isFree: searchParams.get('isFree') || '',
    sortBy: 'date',
    order: 'asc',
    page: 1,
  });

  const { isAuthenticated, user } = useAuth();

  // Load bookmarks
  useEffect(() => {
    if (user?.bookmarkedEvents) {
      setBookmarks(new Set(user.bookmarkedEvents.map(e => e._id || e)));
    }
  }, [user]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.category !== 'All') params.set('category', filters.category);
      if (filters.isFree) params.set('isFree', filters.isFree);
      params.set('page', filters.page);
      params.set('limit', 12);

      // Handle sort
      if (filters.sortBy === 'date-desc') {
        params.set('sortBy', 'date');
        params.set('order', 'desc');
      } else {
        params.set('sortBy', filters.sortBy);
        params.set('order', 'asc');
      }

      const { data } = await api.get(`/events?${params}`);
      setEvents(data.events);
      setPagination(data.pagination);
    } catch (error) {
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(prev => ({ ...prev, page: 1 }));
  };

  const handleCategoryChange = (cat) => {
    setFilters(prev => ({ ...prev, category: cat, page: 1 }));
  };

  const handleBookmark = async (eventId) => {
    if (!isAuthenticated) {
      toast.error('Please login to bookmark events');
      return;
    }
    try {
      const { data } = await api.post(`/events/${eventId}/bookmark`);
      setBookmarks(prev => {
        const next = new Set(prev);
        if (data.isBookmarked) next.add(eventId);
        else next.delete(eventId);
        return next;
      });
      toast.success(data.message);
    } catch (error) {
      toast.error('Failed to update bookmark');
    }
  };

  const clearFilters = () => {
    setFilters({ search: '', category: 'All', isFree: '', sortBy: 'date', order: 'asc', page: 1 });
  };

  const hasActiveFilters = filters.search || filters.category !== 'All' || filters.isFree;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-black text-white mb-2"
          >
            Discover <span className="gradient-text">Events</span>
          </motion.h1>
          <p className="text-gray-400">
            {pagination.total > 0 ? `${pagination.total} events found` : 'Find your next experience'}
          </p>
        </div>

        {/* Search & Filters */}
        <div className="glass rounded-2xl p-4 mb-8">
          <form onSubmit={handleSearch} className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Search events, topics, locations..."
                className="input-field pl-11"
              />
            </div>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value, page: 1 }))}
              className="input-field w-48"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value} className="bg-gray-900">{opt.label}</option>
              ))}
            </select>
            <button type="submit" className="btn-primary px-6">Search</button>
          </form>

          {/* Category filters */}
          <div className="flex items-center gap-2 flex-wrap">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                  filters.category === cat
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
            <button
              onClick={() => setFilters(prev => ({ ...prev, isFree: prev.isFree ? '' : 'true', page: 1 }))}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                filters.isFree
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
              }`}
            >
              Free Only
            </button>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-colors">
                <FiX /> Clear
              </button>
            )}

            {/* View toggle */}
            <div className="ml-auto flex items-center gap-1 bg-white/5 rounded-lg p-1">
              <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>
                <FiGrid className="text-sm" />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-400'}`}>
                <FiList className="text-sm" />
              </button>
            </div>
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <SkeletonGrid count={12} />
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🎪</div>
            <h3 className="text-xl font-bold text-white mb-2">No events found</h3>
            <p className="text-gray-400 mb-6">Try adjusting your filters or search terms</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className={viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'flex flex-col gap-4'
            }>
              {events.map((event, i) => (
                <EventCard
                  key={event._id}
                  event={event}
                  index={i}
                  onBookmark={handleBookmark}
                  isBookmarked={bookmarks.has(event._id)}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={filters.page === 1}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setFilters(prev => ({ ...prev, page: p }))}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                      filters.page === p ? 'bg-indigo-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                    }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={filters.page === pagination.pages}
                  className="btn-secondary px-4 py-2 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
