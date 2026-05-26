import { motion } from 'framer-motion';

const StatsCard = ({ icon: Icon, label, value, change, color = 'indigo', index = 0 }) => {
  const colorMap = {
    indigo: 'from-indigo-500/20 to-purple-500/20 border-indigo-500/20 text-indigo-400',
    pink: 'from-pink-500/20 to-rose-500/20 border-pink-500/20 text-pink-400',
    green: 'from-green-500/20 to-emerald-500/20 border-green-500/20 text-green-400',
    amber: 'from-amber-500/20 to-yellow-500/20 border-amber-500/20 text-amber-400',
    blue: 'from-blue-500/20 to-cyan-500/20 border-blue-500/20 text-blue-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className={`glass rounded-2xl p-6 bg-gradient-to-br ${colorMap[color]} border`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          {change !== undefined && (
            <p className={`text-xs mt-1 ${change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% this month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorMap[color]}`}>
          <Icon className="text-2xl" />
        </div>
      </div>
    </motion.div>
  );
};

export default StatsCard;
