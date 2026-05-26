const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const Notification = require('../models/Notification');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/evento_ai';

const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@evento.ai',
    password: 'Admin@123',
    role: 'admin',
    bio: 'Platform administrator',
    interests: ['Technology', 'Business']
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'User@123',
    role: 'user',
    bio: 'Tech enthusiast and event lover',
    interests: ['Technology', 'Gaming', 'Music']
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'User@123',
    role: 'user',
    bio: 'Designer and creative professional',
    interests: ['Art', 'Music', 'Education']
  },
  {
    name: 'Raj Kumar',
    email: 'raj@example.com',
    password: 'User@123',
    role: 'user',
    bio: 'Startup founder and entrepreneur',
    interests: ['Business', 'Technology', 'Education']
  }
];

const getEventImages = (category) => {
  const images = {
    Technology: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    Music: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800',
    Sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
    Art: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800',
    Business: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800',
    Education: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800',
    Health: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800',
    Food: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
    Gaming: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800',
    Other: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800'
  };
  return images[category] || images.Other;
};

const createSampleEvents = (adminId) => {
  const now = new Date();
  return [
    {
      title: 'AI & Machine Learning Summit 2026',
      description: 'Join the biggest AI conference of the year! Explore cutting-edge developments in artificial intelligence, machine learning, and deep learning. Network with industry leaders, attend workshops, and discover how AI is transforming every industry.',
      category: 'Technology',
      image: getEventImages('Technology'),
      date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      time: '09:00 AM',
      location: { venue: 'Bangalore International Convention Centre', address: 'Tumkur Road', city: 'Bangalore', country: 'India' },
      organizer: adminId,
      capacity: 500,
      price: 999,
      isFree: false,
      tags: ['AI', 'Machine Learning', 'Deep Learning', 'Tech'],
      featured: true,
      status: 'published',
      agenda: [
        { time: '09:00 AM', activity: 'Registration & Networking' },
        { time: '10:00 AM', activity: 'Keynote: Future of AI' },
        { time: '12:00 PM', activity: 'Lunch Break' },
        { time: '02:00 PM', activity: 'Workshop Sessions' },
        { time: '05:00 PM', activity: 'Panel Discussion' }
      ],
      speakers: [
        { name: 'Dr. Priya Sharma', bio: 'AI Research Lead at Google', avatar: '' },
        { name: 'Arjun Mehta', bio: 'Founder of TechVentures', avatar: '' }
      ]
    },
    {
      title: 'React & Next.js Workshop',
      description: 'A hands-on workshop for developers to master React.js and Next.js. Learn advanced patterns, performance optimization, and build production-ready applications. Perfect for intermediate to advanced developers.',
      category: 'Technology',
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800',
      date: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      time: '10:00 AM',
      location: { venue: 'TechHub Coworking', address: 'Koramangala', city: 'Bangalore', country: 'India' },
      organizer: adminId,
      capacity: 50,
      price: 0,
      isFree: true,
      tags: ['React', 'Next.js', 'JavaScript', 'Web Development'],
      featured: true,
      status: 'published'
    },
    {
      title: 'Startup Pitch Night',
      description: 'Watch 10 promising startups pitch their ideas to top investors. Network with entrepreneurs, investors, and industry experts. Great opportunity to learn, connect, and potentially find your next investment or co-founder.',
      category: 'Business',
      image: getEventImages('Business'),
      date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      time: '06:00 PM',
      location: { venue: 'WeWork Galaxy', address: 'Residency Road', city: 'Mumbai', country: 'India' },
      organizer: adminId,
      capacity: 200,
      price: 499,
      isFree: false,
      tags: ['Startup', 'Entrepreneurship', 'Investment', 'Networking'],
      featured: true,
      status: 'published'
    },
    {
      title: 'Electronic Music Festival',
      description: 'Three days of non-stop electronic music featuring top DJs from around the world. Experience mind-blowing light shows, immersive art installations, and the best beats in the industry.',
      category: 'Music',
      image: getEventImages('Music'),
      date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000),
      time: '04:00 PM',
      location: { venue: 'MMRDA Grounds', address: 'BKC', city: 'Mumbai', country: 'India' },
      organizer: adminId,
      capacity: 5000,
      price: 1999,
      isFree: false,
      tags: ['EDM', 'Music', 'Festival', 'DJ'],
      featured: false,
      status: 'published'
    },
    {
      title: 'Yoga & Wellness Retreat',
      description: 'A full-day wellness retreat featuring yoga sessions, meditation, nutrition workshops, and mindfulness practices. Rejuvenate your mind, body, and soul with expert instructors in a serene environment.',
      category: 'Health',
      image: getEventImages('Health'),
      date: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
      time: '07:00 AM',
      location: { venue: 'Lal Bagh Botanical Garden', address: 'Lal Bagh', city: 'Bangalore', country: 'India' },
      organizer: adminId,
      capacity: 100,
      price: 0,
      isFree: true,
      tags: ['Yoga', 'Wellness', 'Meditation', 'Health'],
      featured: false,
      status: 'published'
    },
    {
      title: 'Digital Art Exhibition',
      description: 'Explore the intersection of technology and art at this groundbreaking digital art exhibition. Featuring NFT art, generative art, interactive installations, and works from 50+ digital artists.',
      category: 'Art',
      image: getEventImages('Art'),
      date: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
      time: '11:00 AM',
      location: { venue: 'National Gallery of Modern Art', address: 'Dr. D.N. Road', city: 'Delhi', country: 'India' },
      organizer: adminId,
      capacity: 300,
      price: 299,
      isFree: false,
      tags: ['Digital Art', 'NFT', 'Exhibition', 'Creative'],
      featured: false,
      status: 'published'
    },
    {
      title: 'Python for Data Science Bootcamp',
      description: 'Intensive 2-day bootcamp covering Python programming, data analysis with Pandas, visualization with Matplotlib, and introduction to machine learning with Scikit-learn. Bring your laptop!',
      category: 'Education',
      image: getEventImages('Education'),
      date: new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000),
      time: '09:00 AM',
      location: { venue: 'IIT Bombay Campus', address: 'Powai', city: 'Mumbai', country: 'India', isOnline: false },
      organizer: adminId,
      capacity: 80,
      price: 1499,
      isFree: false,
      tags: ['Python', 'Data Science', 'Machine Learning', 'Bootcamp'],
      featured: true,
      status: 'published'
    },
    {
      title: 'Food & Culture Festival',
      description: 'Celebrate the diversity of Indian cuisine at this amazing food festival. 100+ food stalls, live cooking demonstrations, celebrity chef appearances, and cultural performances.',
      category: 'Food',
      image: getEventImages('Food'),
      date: new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000),
      time: '12:00 PM',
      location: { venue: 'Palace Grounds', address: 'Jayamahal Road', city: 'Bangalore', country: 'India' },
      organizer: adminId,
      capacity: 2000,
      price: 199,
      isFree: false,
      tags: ['Food', 'Culture', 'Festival', 'Cuisine'],
      featured: false,
      status: 'published'
    },
    {
      title: 'Gaming Championship 2026',
      description: 'The biggest esports tournament in India! Compete in BGMI, Valorant, and FIFA. ₹10 Lakh prize pool. Open for all skill levels. Spectators welcome!',
      category: 'Gaming',
      image: getEventImages('Gaming'),
      date: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000),
      time: '10:00 AM',
      location: { venue: 'Hitex Exhibition Center', address: 'Madhapur', city: 'Hyderabad', country: 'India' },
      organizer: adminId,
      capacity: 1000,
      price: 599,
      isFree: false,
      tags: ['Gaming', 'Esports', 'Tournament', 'BGMI', 'Valorant'],
      featured: true,
      status: 'published'
    },
    {
      title: 'Blockchain & Web3 Conference',
      description: 'Deep dive into blockchain technology, DeFi, NFTs, and the future of Web3. Learn from industry pioneers, explore real-world use cases, and network with the crypto community.',
      category: 'Technology',
      image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800',
      date: new Date(now.getTime() + 18 * 24 * 60 * 60 * 1000),
      time: '10:00 AM',
      location: { venue: 'Hyatt Regency', address: 'MG Road', city: 'Pune', country: 'India' },
      organizer: adminId,
      capacity: 400,
      price: 799,
      isFree: false,
      tags: ['Blockchain', 'Web3', 'DeFi', 'NFT', 'Crypto'],
      featured: false,
      status: 'published'
    },
    {
      title: 'Women in Tech Summit',
      description: 'Empowering women in technology through inspiring talks, mentorship sessions, and networking opportunities. Featuring successful women leaders from top tech companies.',
      category: 'Technology',
      image: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=800',
      date: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      time: '09:30 AM',
      location: { venue: 'Taj Lands End', address: 'Bandra', city: 'Mumbai', country: 'India' },
      organizer: adminId,
      capacity: 300,
      price: 0,
      isFree: true,
      tags: ['Women in Tech', 'Diversity', 'Leadership', 'Networking'],
      featured: true,
      status: 'published'
    },
    {
      title: 'Photography Masterclass',
      description: 'Learn professional photography techniques from award-winning photographers. Covers composition, lighting, portrait photography, landscape photography, and post-processing in Lightroom.',
      category: 'Art',
      image: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=800',
      date: new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000),
      time: '10:00 AM',
      location: { venue: 'Creative Hub', address: 'Indiranagar', city: 'Bangalore', country: 'India' },
      organizer: adminId,
      capacity: 30,
      price: 2499,
      isFree: false,
      tags: ['Photography', 'Art', 'Masterclass', 'Creative'],
      featured: false,
      status: 'published'
    }
  ];
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    await Notification.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`👤 Created user: ${user.name} (${user.email})`);
    }

    const adminUser = createdUsers[0];

    // Create events
    const eventData = createSampleEvents(adminUser._id);
    const createdEvents = await Event.insertMany(eventData);
    console.log(`🎪 Created ${createdEvents.length} events`);

    // Create some registrations
    const regularUsers = createdUsers.filter(u => u.role === 'user');
    for (const user of regularUsers) {
      const randomEvents = createdEvents.sort(() => 0.5 - Math.random()).slice(0, 3);
      for (const event of randomEvents) {
        try {
          await Registration.create({
            user: user._id,
            event: event._id,
            amount: event.price,
            paymentStatus: event.isFree ? 'free' : 'paid'
          });
          await Event.findByIdAndUpdate(event._id, { $inc: { registeredCount: 1 } });
        } catch (e) {
          // Skip duplicate registrations
        }
      }
    }
    console.log('📝 Created sample registrations');

    // Create welcome notifications
    for (const user of createdUsers) {
      await Notification.create({
        user: user._id,
        title: 'Welcome to Evento AI!',
        message: `Hi ${user.name}! Welcome to Evento AI. Discover amazing events and let our AI assistant guide you.`,
        type: 'system'
      });
    }
    console.log('🔔 Created notifications');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('Admin: admin@evento.ai / Admin@123');
    console.log('User:  john@example.com / User@123');
    console.log('User:  jane@example.com / User@123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
};

seedDatabase();
