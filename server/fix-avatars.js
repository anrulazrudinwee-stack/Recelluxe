const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Update all users with broken placeholder
    const result = await User.updateMany(
      { profileImage: 'https://via.placeholder.com/150' },
      { $set: { profileImage: 'https://ui-avatars.com/api/?name=User&background=random' } }
    );
    
    console.log(`✅ Updated ${result.modifiedCount} users with broken avatars`);
    
    // Show all users
    const users = await User.find({}, 'name email profileImage');
    console.log('\nAll users:');
    users.forEach(u => {
      console.log(`- ${u.name}: ${u.profileImage.substring(0, 50)}...`);
    });
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });