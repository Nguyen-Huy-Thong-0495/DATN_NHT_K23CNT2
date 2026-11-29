import { Request, Response } from 'express';
import { DealModel } from '../models/deal.model';

// 1. Lấy danh sách toàn bộ Deals
export const getDeals = async (req: Request, res: Response): Promise<void> => {
  try {
    const deals = await DealModel.find().sort({ createdAt: -1 });
    res.status(200).json(deals);
  } catch (error) {
    console.error('Get deals error:', error);
    res.status(500).json({ message: 'Lỗi server khi lấy danh sách Deals!' });
  }
};

// 2. Tạo Deal mới
export const createDeal = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, customerName, value, stage, expectedCloseDate } = req.body;
    const newDeal = await DealModel.create({
      title,
      customerName,
      value: Number(value) || 0,
      stage: stage || 'New',
      expectedCloseDate,
    });
    res.status(201).json(newDeal);
  } catch (error) {
    console.error('Create deal error:', error);
    res.status(500).json({ message: 'Lỗi server khi tạo Deal mới!' });
  }
};

// 3. Cập nhật giai đoạn (Stage) khi kéo thả thẻ Kanban
export const updateDealStage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { stage } = req.body;

    const updatedDeal = await DealModel.findByIdAndUpdate(
      id,
      { stage },
      { new: true }
    );

    if (!updatedDeal) {
      res.status(404).json({ message: 'Không tìm thấy Deal!' });
      return;
    }

    res.status(200).json(updatedDeal);
  } catch (error) {
    console.error('Update deal stage error:', error);
    res.status(500).json({ message: 'Lỗi server khi chuyển giai đoạn Deal!' });
  }
};

// 4. Xóa Deal
export const deleteDeal = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await DealModel.findByIdAndDelete(id);
    res.status(200).json({ message: 'Đã xóa Deal thành công!' });
  } catch (error) {
    console.error('Delete deal error:', error);
    res.status(500).json({ message: 'Lỗi server khi xóa Deal!' });
  }
};