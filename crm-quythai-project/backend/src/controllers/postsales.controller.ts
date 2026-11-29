import { Request, Response } from 'express';
import { AccountModel } from '../models/account.model';
import { TicketModel } from '../models/ticket.model';

// QUẢN LÝ KHÁCH HÀNG CHÍNH THỨC 
export const getAccounts = async (req: Request, res: Response): Promise<void> => {
  try {
    const accounts = await AccountModel.find().sort({ signedDate: -1 });
    res.status(200).json(accounts);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tải danh sách khách hàng chính thức!' });
  }
};

export const createAccount = async (req: Request, res: Response): Promise<void> => {
  try {
    const newAccount = await AccountModel.create(req.body);
    res.status(201).json(newAccount);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tạo hồ sơ khách hàng chính thức!' });
  }
};

export const updateAccountStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await AccountModel.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái hợp đồng!' });
  }
};

// Xóa Account 
export const deleteAccount = async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await AccountModel.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ message: 'Không tìm thấy khách hàng chính thức!' });
      return;
    }
    res.status(200).json({ message: 'Đã xóa khách hàng chính thức thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi xóa khách hàng chính thức!' });
  }
};

// QUẢN LÝ YÊU CẦU HỖ TRỢ 
export const getTickets = async (req: Request, res: Response): Promise<void> => {
  try {
    const tickets = await TicketModel.find().sort({ createdAt: -1 });
    res.status(200).json(tickets);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tải danh sách Tickets!' });
  }
};

export const createTicket = async (req: Request, res: Response): Promise<void> => {
  try {
    const randomCode = 'TK-' + Math.floor(1000 + Math.random() * 9000);
    const newTicket = await TicketModel.create({
      ...req.body,
      ticketCode: randomCode,
    });
    res.status(201).json(newTicket);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi tạo yêu cầu hỗ trợ!' });
  }
};

export const updateTicketStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await TicketModel.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái Ticket!' });
  }
};

export const deleteTicket = async (req: Request, res: Response): Promise<void> => {
  try {
    await TicketModel.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Đã xóa Ticket!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi xóa Ticket!' });
  }
};
