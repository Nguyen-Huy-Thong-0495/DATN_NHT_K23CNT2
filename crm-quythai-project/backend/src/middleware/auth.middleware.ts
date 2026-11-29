import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: string;
  };
}

// Middleware xác thực token
export const protect = (req: AuthRequest, res: Response, next: NextFunction): void => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as {
        userId: string;
        role: string;
      };

      req.user = decoded;
      next();
      return;
    } catch (error) {
      res.status(401).json({ message: 'Token không hợp lệ hoặc đã hết hạn!' });
      return;
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Bạn chưa đăng nhập (Thiếu Token)!' });
    return;
  }
};

// Middleware phân quyền
export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này!' });
      return;
    }
    next();
  };
};