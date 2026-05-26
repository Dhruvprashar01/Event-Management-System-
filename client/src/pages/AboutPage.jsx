import { motion } from 'framer-motion';
import { FiZap, FiUsers, FiCalendar, FiStar } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi';
import { Link } from 'react-router-dom';

const team = [
  { name: 'Arjun Sharma', role: 'CEO & Founder', avatar: 'AS', color: 'from-indigo-500 to-purple-600' },
  { name: 'Priya Patel', role: 'CTO', avatar: 'PP', color: 'from-pink-500 to-rose-600' },
  { name: 'Rahul Gupta', role: 'Head of AI', avatar: 'RG', color: 'from-blue-500 to-cyan-600' },
  { name: 'Sneha Reddy', role: 'Design Lead', avatar: 'SR', color: 'from-amber-500 to-orange-600' },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm mb-6"
          >
            <HiSparkles /> About Evento AI
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl font-black text-white mb-6"
          >
            We're Building the Future of <span className="gradient-text">Event Discovery</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-400 max-w-3xl mx-auto"
          >
            Evento AI combines cutting-edge artificial intelligence with a passion for connecting people through meaningful experiences. We believe every great event deserves the right audience.
          </motion.p>
        </div>

        {/* Mission */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {[
            { icon: FiZap, title: 'Our Mission', desc: 'To democratize event discovery using AI, making it effortless for anyone to find and attend events that truly matter to them.', color: 'from-indigo-500 to-purple-500' },
            { icon: FiUsers, title: 'Our Vision', desc: 'A world where technology bridges the gap between event organizers and attendees, creating unforgettable experiences for everyone.', color: 'from-pink-500 to-rose-500' },
            { icon: FiStar, title: 'Our Values', desc: 'Innovation, inclusivity, and impact. We build technology that empowers communities and creates lasting connections.', color: 'from-amber-500 to-orange-500' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4`}>
                <item.icon className="text-white text-xl" />
              </div>
              <h3 className="text-white font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <div className="glass rounded-3xl p-10 mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '500+', label: 'Events Hosted' },
              { value: '50K+', label: 'Happy Attendees' },
              { value: '25+', label: 'Cities Covered' },
              { value: '98%', label: 'Satisfaction Rate' },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <p className="text-4xl font-black gradient-text">{stat.value}</p>
                <p className="text-gray-400 text-sm mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div className="mb-20">
          <h2 className="text-3xl font-black text-white text-center mb-10">
            Meet the <span className="gradient-text">Team</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-6 text-center"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${member.color} flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl shadow-lg`}>
                  {member.avatar}
                </div>
                <h3 className="text-white font-bold">{member.name}</h3>
                <p className="text-gray-400 text-sm">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-3xl font-black text-white mb-4">Ready to Get Started?</h2>
          <p className="text-gray-400 mb-8">Join thousands of event enthusiasts on Evento AI</p>
          <div className="flex items-center justify-center gap-4">
            <Link to="/register" className="btn-primary">Create Free Account</Link>
            <Link to="/events" className="btn-secondary">Browse Events</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
