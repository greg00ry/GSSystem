const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/technical-service-management-system';

(async () => {
  await mongoose.connect(MONGODB_URI);
  const hashedPassword = await bcrypt.hash('admin', 10);
  const user = await User.default.create({ username: 'admin1', password: hashedPassword, role: 'administrator' });
  console.log('Utworzono użytkownika admin1:', user);
  process.exit(0);
})();
