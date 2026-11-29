import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/user.model';
import { generateToken } from '../utils/jwt.utils';

// 1. API Đăng nhập hệ thống CRM
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email }).select('+password +passwordHash') as any;
    
    if (!user) {
      res.status(400).json({ message: 'Email hoặc mật khẩu không chính xác!' });
      return;
    }

    const storedPassword = user.password || user.passwordHash;
    if (!storedPassword) {
      res.status(400).json({ message: 'Tài khoản chưa được thiết lập mật khẩu trong cơ sở dữ liệu!' });
      return;
    }

    const isMatch = await bcrypt.compare(password, storedPassword);
    if (!isMatch) {
      res.status(400).json({ message: 'Email hoặc mật khẩu không chính xác!' });
      return;
    }

    const token = generateToken(user._id.toString(), user.role);

    res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.fullName || user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Lỗi server!' });
  }
};

// 2. API Đăng ký tài khoản mới
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { fullName, email, password, role } = req.body;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: 'Email này đã được sử dụng!' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await UserModel.create({
      fullName,
      name: fullName,
      email,
      password: passwordHash, 
      passwordHash,
      role: role || 'admin',
    });

    const token = generateToken(newUser._id.toString(), newUser.role);

    res.status(201).json({
      message: 'Đăng ký tài khoản thành công!',
      token,
      user: {
        id: newUser._id,
        name: newUser.fullName,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Lỗi server!' });
  }
};