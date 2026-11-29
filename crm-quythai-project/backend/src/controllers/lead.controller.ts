import { Request, Response } from 'express';
import { LeadModel } from '../models/lead.model';

// 1. Lấy danh sách Leads
export const getLeads = async (req: Request, res: Response): Promise<void> => {
  try {
    const leads = await LeadModel.find().sort({ createdAt: -1 });
    res.status(200).json(leads);
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách Leads!' });
  }
};

// 2. Thêm Lead mới
export const createLead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, company, message, status, assignedTo, nextFollowUp } = req.body;

    const newLead = await LeadModel.create({
      name,
      email,
      phone,
      company,
      message,
      status: status || 'New',
      assignedTo: assignedTo || 'Chưa phân công',
      nextFollowUp: nextFollowUp || '',
      activities: [
        {
          type: 'Note',
          content: 'Khách hàng được khởi tạo trên hệ thống CRM.',
          createdBy: 'Hệ thống',
          createdAt: new Date(),
        },
      ],
    });

    res.status(201).json({
      message: 'Thêm khách hàng tiềm năng thành công!',
      lead: newLead,
    });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ message: 'Lỗi server khi tạo Lead mới!' });
  }
};

// 3. Cập nhật trạng thái hoặc thông tin phân công, lịch hẹn của Lead
export const updateLeadStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, assignedTo, nextFollowUp } = req.body;

    const updateFields: Record<string, any> = {};
    if (status !== undefined) updateFields.status = status;
    if (assignedTo !== undefined) updateFields.assignedTo = assignedTo;
    if (nextFollowUp !== undefined) updateFields.nextFollowUp = nextFollowUp;

    const updatedLead = await LeadModel.findByIdAndUpdate(
      id,
      updateFields,
      { new: true }
    );

    if (!updatedLead) {
      res.status(404).json({ message: 'Không tìm thấy khách hàng!' });
      return;
    }

    res.status(200).json({
      message: 'Cập nhật thành công!',
      lead: updatedLead,
    });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ message: 'Lỗi server khi cập nhật Lead!' });
  }
};

// 4. Thêm nhật ký chăm sóc khách hàng (Activity Timeline)
export const addLeadActivity = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { type, content, createdBy } = req.body;

    const lead = await LeadModel.findById(id);
    if (!lead) {
      res.status(404).json({ message: 'Không tìm thấy khách hàng!' });
      return;
    }

    lead.activities.unshift({
      type: type || 'Note',
      content,
      createdBy: createdBy || 'Quản trị viên',
      createdAt: new Date(),
    });

    // Tự động chuyển trạng thái từ New sang Contacted khi có tương tác đầu tiên
    if (lead.status === 'New') {
      lead.status = 'Contacted';
    }

    await lead.save();
    res.status(200).json({
      message: 'Đã lưu nhật ký chăm sóc!',
      lead,
    });
  } catch (error) {
    console.error('Add activity error:', error);
    res.status(500).json({ message: 'Lỗi server khi thêm nhật ký chăm sóc!' });
  }
};

// 5. Xóa Lead
export const deleteLead = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const deletedLead = await LeadModel.findByIdAndDelete(id);

    if (!deletedLead) {
      res.status(404).json({ message: 'Không tìm thấy khách hàng!' });
      return;
    }

    res.status(200).json({ message: 'Đã xóa khách hàng thành công!' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ message: 'Lỗi server khi xóa Lead!' });
  }
};