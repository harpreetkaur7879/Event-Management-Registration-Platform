const Admin = require('../models/Admin');

const seedAdmin = async () => {
  try {
    const email = (process.env.ADMIN_EMAIL || 'admin@eventora.app').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'Admin@123456';

    const existing = await Admin.findOne({ email });
    if (!existing) {
      await Admin.create({
        name: 'Platform Administrator',
        email,
        password,
      });
      console.log(`Default admin account ready: ${email}`);
    }
  } catch (error) {
    console.error('Admin seed error:', error.message);
  }
};

module.exports = seedAdmin;
