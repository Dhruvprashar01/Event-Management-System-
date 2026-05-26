import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  FiUsers, FiCalendar, FiTrendingUp, FiDollarSign,
  FiPlus, FiEdit, FiTrash2, FiToggleLeft, FiToggleRight,
  FiStar, FiBell, FiSearch
} from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import api from '../services/api';
import StatsCard from '../components/ui/StatsCard';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const COLORS = ['#6366f1', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '', description: '', category: 'Technology', date: '', time: '10:00 AM',
    venue: '', city: '', capacity: 100, price: 0, tags: ''
  });
  const [creating, setCreating] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState({ title: '', message: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [analyticsRes, usersRes, eventsRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/admin/users?limit=10'),
        api.get('/admin/events?limit=20'),
      ]);
      setAnalytics(analyticsRes.data.analytics);
      setUsers(usersRes.data.users);
      setEvents(eventsRes.data.events);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle`);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: data.user.isActive } : u));
      toast.success(data.message);
    } catch (error) {
      toast.error('Failed to update user');
    }
  };

  const handleToggleFeature = async (eventId) => {
    try {
      const { data } = await api.patch(`/admin/events/${eventId}/feature`);
      setEvents(prev => prev.map(e => e._id === eventId ? { ...e, featured: data.event.featured } : e));
      toast.success(data.message);
    } catch (error) {
      toast.error('Failed to update event');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Delete this event? This cannot be undone.')) return;
    try {
      await api.delete(`/events/${eventId}`);
      setEvents(prev => prev.filter(e => e._id !== eventId));
      toast.success('Event deleted');
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const payload = {
        title: eventForm.title,
        description: eventForm.description,
        category: eventForm.category,
        date: eventForm.date,
        time: eventForm.time,
        location: JSON.stringify({ venue: eventForm.venue, city: eventForm.city, country: 'India' }),
        capacity: eventForm.capacity,
        price: eventForm.price,
        tags: JSON.stringify(eventForm.tags.split(',').map(t => t.trim()).filter(Boolean)),
        status: 'published'
      };

      const formData = new FormData();
      Object.entries(payload).forEach(([k, v]) => formData.append(k, v));

      const { data } = await api.post('/events', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setEvents(prev => [data.event, ...prev]);
      setShowCreateEvent(false);
      setEventForm({ title: '', description: '', category: 'Technology', date: '', time: '10:00 AM', venue: '', city: '', capacity: 100, price: 0, tags: '' });
      toast.success('Event created successfully!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create event');
    } finally {
      setCreating(false);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/notifications/broadcast', broadcastMsg);
      toast.success(data.message);
      setBroadcastMsg({ title: '', message: '' });
    } catch (error) {
      toast.error('Failed to send notification');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-12 h-12 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  const overview = analytics?.overview || {};
  const tabs = ['overview', 'events', 'users', 'notifications'];

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-2">
              <HiSparkles className="text-indigo-400" /> Admin Dashboard
            </h1>
            <p className="text-gray-400 mt-1">Manage your platform</p>
          </div>
          <button
            onClick={() => setShowCreateEvent(true)}
            className="btn-primary flex items-center gap-2"
          >
            <FiPlus /> Create Event
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto custom-scrollbar pb-2">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium capitalize whitespace-nowrap transition-all ${
                activeTab === tab ? 'bg-indigo-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatsCard icon={FiUsers} label="Total Users" value={overview.totalUsers || 0} color="indigo" index={0} />
              <StatsCard icon={FiCalendar} label="Total Events" value={overview.totalEvents || 0} color="pink" index={1} />
              <StatsCard icon={FiTrendingUp} label="Registrations" value={overview.totalRegistrations || 0} color="green" index={2} />
              <StatsCard icon={FiCalendar} label="Active Events" value={overview.activeEvents || 0} color="blue" index={3} />
              <StatsCard icon={FiUsers} label="New Users" value={overview.newUsersThisMonth || 0} color="amber" index={4} />
              <StatsCard icon={FiDollarSign} label="Revenue" value={`₹${(overview.totalRevenue || 0).toLocaleString()}`} color="green" index={5} />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Registrations over time */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-white font-bold mb-4">Registrations (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={analytics?.registrationsOverTime || []}>
                    <defs>
                      <linearGradient id="regGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="_id" tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#fff' }} />
                    <Area type="monotone" dataKey="count" stroke="#6366f1" fill="url(#regGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Events by category */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-white font-bold mb-4">Events by Category</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={analytics?.eventsByCategory || []}
                      dataKey="count"
                      nameKey="_id"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {(analytics?.eventsByCategory || []).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1e1b4b', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '12px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Events & Recent Registrations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass rounded-2xl p-6">
                <h3 className="text-white font-bold mb-4">Top Events</h3>
                <div className="space-y-3">
                  {(analytics?.topEvents || []).map((event, i) => (
                    <div key={event._id} className="flex items-center gap-3">
                      <span className="text-gray-500 text-sm w-5">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{event.title}</p>
                        <p className="text-gray-500 text-xs">{event.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-indigo-400 text-sm font-bold">{event.registeredCount}</p>
                        <p className="text-gray-500 text-xs">registered</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass rounded-2xl p-6">
                <h3 className="text-white font-bold mb-4">Recent Registrations</h3>
                <div className="space-y-3">
                  {(analytics?.recentRegistrations || []).slice(0, 5).map(reg => (
                    <div key={reg._id} className="flex items-center gap-3">
                      <img
                        src={reg.user?.avatar ? `http://localhost:5000${reg.user.avatar}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(reg.user?.name || 'U')}&background=6366f1&color=fff&size=32`}
                        alt={reg.user?.name}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{reg.user?.name}</p>
                        <p className="text-gray-500 text-xs truncate">{reg.event?.title}</p>
                      </div>
                      <span className="text-xs text-gray-500">{format(new Date(reg.createdAt), 'MMM dd')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-white font-bold">All Events ({events.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Event</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Category</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Date</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Registered</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Status</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map(event => (
                    <tr key={event._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                            <FiCalendar className="text-indigo-400 text-sm" />
                          </div>
                          <div>
                            <p className="text-white text-sm font-medium line-clamp-1">{event.title}</p>
                            <p className="text-gray-500 text-xs">{event.location?.city}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4"><span className="badge-primary text-xs">{event.category}</span></td>
                      <td className="p-4 text-gray-400 text-sm">{format(new Date(event.date), 'MMM dd, yyyy')}</td>
                      <td className="p-4 text-gray-300 text-sm">{event.registeredCount}/{event.capacity}</td>
                      <td className="p-4">
                        <span className={`badge text-xs ${event.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                          {event.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleFeature(event._id)}
                            className={`p-1.5 rounded-lg transition-colors ${event.featured ? 'text-yellow-400 bg-yellow-500/20' : 'text-gray-500 hover:text-yellow-400'}`}
                            title={event.featured ? 'Unfeature' : 'Feature'}
                          >
                            <FiStar className="text-sm" />
                          </button>
                          <Link to={`/events/${event._id}`} className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-400 transition-colors">
                            <FiEdit className="text-sm" />
                          </Link>
                          <button
                            onClick={() => handleDeleteEvent(event._id)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 transition-colors"
                          >
                            <FiTrash2 className="text-sm" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10">
              <h3 className="text-white font-bold">All Users ({users.length})</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">User</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Role</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Joined</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Status</th>
                    <th className="text-left p-4 text-gray-400 text-sm font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar ? `http://localhost:5000${user.avatar}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=6366f1&color=fff&size=36`}
                            alt={user.name}
                            className="w-9 h-9 rounded-lg object-cover"
                          />
                          <div>
                            <p className="text-white text-sm font-medium">{user.name}</p>
                            <p className="text-gray-500 text-xs">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`badge text-xs ${user.role === 'admin' ? 'badge-primary' : 'bg-white/10 text-gray-400 border border-white/10'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 text-gray-400 text-sm">{format(new Date(user.createdAt), 'MMM dd, yyyy')}</td>
                      <td className="p-4">
                        <span className={`badge text-xs ${user.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => handleToggleUser(user._id)}
                          className={`p-1.5 rounded-lg transition-colors ${user.isActive ? 'text-green-400 hover:text-red-400' : 'text-red-400 hover:text-green-400'}`}
                          title={user.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {user.isActive ? <FiToggleRight className="text-lg" /> : <FiToggleLeft className="text-lg" />}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="max-w-xl">
            <div className="glass rounded-2xl p-6">
              <h3 className="text-white font-bold mb-2 flex items-center gap-2">
                <FiBell className="text-indigo-400" /> Broadcast Notification
              </h3>
              <p className="text-gray-400 text-sm mb-6">Send a notification to all active users</p>
              <form onSubmit={handleBroadcast} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                  <input
                    type="text"
                    value={broadcastMsg.title}
                    onChange={(e) => setBroadcastMsg(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Notification title"
                    required
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Message</label>
                  <textarea
                    value={broadcastMsg.message}
                    onChange={(e) => setBroadcastMsg(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Notification message..."
                    required
                    rows={4}
                    className="input-field resize-none"
                  />
                </div>
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
                  <FiBell /> Send to All Users
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showCreateEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Create New Event</h2>
              <button onClick={() => setShowCreateEvent(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-1">Title *</label>
                  <input type="text" value={eventForm.title} onChange={e => setEventForm(p => ({ ...p, title: e.target.value }))} required className="input-field" placeholder="Event title" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-1">Description *</label>
                  <textarea value={eventForm.description} onChange={e => setEventForm(p => ({ ...p, description: e.target.value }))} required rows={3} className="input-field resize-none" placeholder="Event description" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Category *</label>
                  <select value={eventForm.category} onChange={e => setEventForm(p => ({ ...p, category: e.target.value }))} className="input-field">
                    {['Technology', 'Music', 'Sports', 'Art', 'Business', 'Education', 'Health', 'Food', 'Gaming', 'Other'].map(c => (
                      <option key={c} value={c} className="bg-gray-900">{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Date *</label>
                  <input type="date" value={eventForm.date} onChange={e => setEventForm(p => ({ ...p, date: e.target.value }))} required className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Time *</label>
                  <input type="text" value={eventForm.time} onChange={e => setEventForm(p => ({ ...p, time: e.target.value }))} required className="input-field" placeholder="10:00 AM" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Venue *</label>
                  <input type="text" value={eventForm.venue} onChange={e => setEventForm(p => ({ ...p, venue: e.target.value }))} required className="input-field" placeholder="Venue name" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">City *</label>
                  <input type="text" value={eventForm.city} onChange={e => setEventForm(p => ({ ...p, city: e.target.value }))} required className="input-field" placeholder="City" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Capacity *</label>
                  <input type="number" value={eventForm.capacity} onChange={e => setEventForm(p => ({ ...p, capacity: e.target.value }))} required min={1} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">Price (₹, 0 = Free)</label>
                  <input type="number" value={eventForm.price} onChange={e => setEventForm(p => ({ ...p, price: e.target.value }))} min={0} className="input-field" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-1">Tags (comma separated)</label>
                  <input type="text" value={eventForm.tags} onChange={e => setEventForm(p => ({ ...p, tags: e.target.value }))} className="input-field" placeholder="AI, Tech, Workshop" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreateEvent(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={creating} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {creating ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Create Event'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
