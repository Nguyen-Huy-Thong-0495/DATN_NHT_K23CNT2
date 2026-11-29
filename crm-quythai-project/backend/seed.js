const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crm_quythai';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  fullName: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  passwordHash: { type: String },
  role: { type: String, default: 'admin' }
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('🔌 Đã kết nối MongoDB thành công!');

    // Xóa tài khoản admin cũ nếu có
    await User.deleteOne({ email: 'admin@quythai.vn' });

    const hashedPassword = await bcrypt.hash('123456', 10);
    await User.create({
      name: 'Quản trị viên Quý Thái',
      fullName: 'Quản trị viên Quý Thái',
      email: 'admin@quythai.vn',
      password: hashedPassword,
      passwordHash: hashedPassword,
      role: 'admin'
    });

    console.log('🎉 TẠO TÀI KHOẢN ADMIN THÀNH CÔNG!');
    console.log('🔑 Email: admin@quythai.vn');
    console.log('🔑 Mật khẩu: 123456');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi:', error);
    process.exit(1);
  }
};

seedAdmin();