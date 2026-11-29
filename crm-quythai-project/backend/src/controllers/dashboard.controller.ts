import { Request, Response } from 'express';
import { LeadModel } from '../models/lead.model';
import { DealModel } from '../models/deal.model';

// GET /api/dashboard/stats
export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const totalLeads = await LeadModel.countDocuments();
    const totalDeals = await DealModel.countDocuments();

    // Tính tổng doanh thu từ các deal đã thắng (WON)
    const wonDeals = await DealModel.find({ stage: 'WON' });
    const totalRevenue = wonDeals.reduce((acc, deal) => acc + deal.value, 0);

    // Thống kê số lượng deal theo từng cột Kanban
    const dealsByStage = await DealModel.aggregate([
      {
        $group: {
          _id: '$stage',
          count: { $sum: 1 },
          totalValue: { $sum: '$value' },
        },
      },
    ]);

    res.json({
      totalLeads,
      totalDeals,
      totalRevenue,
      dealsByStage,
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi server khi lấy số liệu thống kê Dashboard!', error });
  }
};