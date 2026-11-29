import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Kanban, LogOut, Search, Phone, Mail,
  Plus, X, Trash2, DollarSign, User, GripVertical,
  BarChart3, Download, ArrowUpRight, Award,
  MessageSquarePlus, Clock, PhoneCall, Send, UserCheck, Bell,
  Building2, LifeBuoy
} from 'lucide-react';
import API from '../services/api';

interface Activity {
  _id?: string;
  type: 'Call' | 'Email' | 'Meeting' | 'Note';
  content: string;
  createdBy: string;
  createdAt: string;
}

interface Lead {
  _id: string;
  name?: string;
  fullName?: string;
  phone: string;
  email: string;
  message: string;
  status: string;
  assignedTo?: string;
  nextFollowUp?: string;
  activities?: Activity[];
  createdAt: string;
}

interface Deal {
  _id: string;
  title: string;
  customerName: string;
  value: number;
  stage: 'New' | 'Negotiation' | 'Won' | 'Lost';
  createdAt: string;
}

interface Account {
  _id: string;
  customerName: string;
  companyName?: string;
  taxCode?: string;
  contractTitle: string;
  contractValue: number;
  status: 'Active' | 'Maintenance' | 'Expired';
  signedDate: string;
}

interface Ticket {
  _id: string;
  ticketCode: string;
  customerName: string;
  subject: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Resolved';
  assignedTo: string;
  createdAt: string;
}

const SALES_STAFF = [
  'Chưa phân công',
  'Nguyễn Hoàng Nam (Trưởng nhóm)',
  'Trần Minh Tâm (Kinh doanh B2B)',
  'Lê Thu Hương (Tư vấn viên)',
];

const KANBAN_COLUMNS: { id: Deal['stage']; title: string; dot: string; badge: string }[] = [
  { id: 'New', title: 'Tiếp cận mới', dot: 'bg-stone-400', badge: 'bg-stone-800 text-stone-300 border border-stone-700' },
  { id: 'Negotiation', title: 'Đang đàm phán', dot: 'bg-amber-400/90', badge: 'bg-amber-950/60 text-amber-300 border border-amber-800/50' },
  { id: 'Won', title: 'Chốt thành công', dot: 'bg-emerald-400/90', badge: 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50' },
  { id: 'Lost', title: 'Thất bại', dot: 'bg-rose-400/90', badge: 'bg-rose-950/60 text-rose-300 border border-rose-800/50' },
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'analytics' | 'leads' | 'deals' | 'accounts' | 'tickets'>('analytics');

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [staffFilter, setStaffFilter] = useState('ALL');
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: '', phone: '', email: '', message: '', status: 'New', assignedTo: 'Chưa phân công',
  });

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [activityType, setActivityType] = useState<Activity['type']>('Call');
  const [activityContent, setActivityContent] = useState('');

  const [deals, setDeals] = useState<Deal[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(true);
  const [showDealModal, setShowDealModal] = useState(false);
  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [dealForm, setDealForm] = useState({
    title: '', customerName: '', value: '', stage: 'New' as Deal['stage'],
  });
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null);

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    customerName: '',
    subject: '',
    description: '',
    priority: 'Medium' as Ticket['priority'],
    assignedTo: 'Kỹ thuật viên Trần Bảo',
  });

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchLeads();
    fetchDeals();
    fetchPostSalesData();
  }, [navigate]);

  const fetchLeads = async () => {
    try {
      const response = await API.get('/leads');
      setLeads(response.data);
    } catch (err) {
      console.error('Lỗi khi tải danh sách khách hàng tiềm năng:', err);
    } finally {
      setLoadingLeads(false);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await API.post('/leads', leadForm);
      setShowLeadModal(false);
      setLeadForm({ name: '', phone: '', email: '', message: '', status: 'New', assignedTo: 'Chưa phân công' });
      fetchLeads();
    } catch (error) {
      alert('Không thể thêm khách hàng mới!');
    }
  };

  const handleUpdateLeadField = async (id: string, fields: Partial<Lead>) => {
    try {
      const res = await API.patch(`/leads/${id}/status`, fields);
      const updated = res.data.lead;
      setLeads((prev) => prev.map((lead) => (lead._id === id ? updated : lead)));
      if (selectedLead && selectedLead._id === id) {
        setSelectedLead(updated);
      }
    } catch (error) {
      alert('Không thể cập nhật thông tin khách hàng!');
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !activityContent.trim()) return;
    try {
      const res = await API.post(`/leads/${selectedLead._id}/activities`, {
        type: activityType,
        content: activityContent,
        createdBy: selectedLead.assignedTo && selectedLead.assignedTo !== 'Chưa phân công'
          ? selectedLead.assignedTo
          : 'Quản trị viên',
      });
      const updatedLead = res.data.lead;
      setSelectedLead(updatedLead);
      setLeads((prev) => prev.map((l) => (l._id === updatedLead._id ? updatedLead : l)));
      setActivityContent('');
    } catch (error) {
      alert('Không thể lưu nhật ký chăm sóc!');
    }
  };

  const handleDeleteLead = async (id: string, name: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa khách hàng "${name}" không?`)) return;
    try {
      await API.delete(`/leads/${id}`);
      setLeads((prev) => prev.filter((lead) => lead._id !== id));
      if (selectedLead?._id === id) setSelectedLead(null);
    } catch (error) {
      alert('Không thể xóa bản ghi này!');
    }
  };

  const openConvertModal = (lead: Lead) => {
    const displayName = lead.name || lead.fullName || 'Khách hàng';
    setConvertingLeadId(lead._id);
    setDealForm({
      title: `Hợp đồng tư vấn - ${displayName}`,
      customerName: displayName,
      value: '25000000',
      stage: 'New',
    });
    setShowDealModal(true);
  };

  const exportLeadsToCSV = () => {
    if (leads.length === 0) {
      alert('Chưa có dữ liệu để xuất báo cáo!');
      return;
    }
    const statusMap: Record<string, string> = {
      New: 'Mới đăng ký',
      Contacted: 'Đã liên hệ',
      Qualified: 'Tiềm năng',
      Lost: 'Thất bại',
    };
    const headers = ['STT', 'Họ và tên', 'Số điện thoại', 'Email', 'Nội dung tư vấn', 'Nhân viên phụ trách', 'Trạng thái', 'Lịch hẹn gọi lại', 'Ngày đăng ký'];
    const rows = leads.map((l, index) => [
      index + 1,
      `"${(l.name || l.fullName || 'Khách hàng').replace(/"/g, '""')}"`,
      `"${l.phone || ''}"`,
      `"${l.email || ''}"`,
      `"${(l.message || '').replace(/"/g, '""')}"`,
      `"${l.assignedTo || 'Chưa phân công'}"`,
      `"${statusMap[l.status] || 'Mới đăng ký'}"`,
      `"${l.nextFollowUp || ''}"`,
      `"${l.createdAt ? new Date(l.createdAt).toLocaleString('vi-VN') : ''}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Bao_Cao_Khach_Hang_QuyThai_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchDeals = async () => {
    try {
      const response = await API.get('/deals');
      setDeals(response.data);
    } catch (err) {
      console.error('Lỗi khi tải danh sách cơ hội kinh doanh:', err);
    } finally {
      setLoadingDeals(false);
    }
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const dealValue = Number(dealForm.value);
      await API.post('/deals', {
        ...dealForm,
        value: dealValue,
      });

      if (dealForm.stage === 'Won') {
        await API.post('/postsales/accounts', {
          customerName: dealForm.customerName,
          contractTitle: dealForm.title,
          contractValue: dealValue,
          status: 'Active',
        });
        fetchPostSalesData();
      }

      if (convertingLeadId) {
        await handleUpdateLeadField(convertingLeadId, { status: 'Qualified' });
        setConvertingLeadId(null);
      }

      setShowDealModal(false);
      setDealForm({ title: '', customerName: '', value: '', stage: 'New' });
      fetchDeals();
      setActiveTab('deals');
    } catch (error) {
      alert('Không thể tạo cơ hội kinh doanh mới!');
    }
  };

  const handleDeleteDeal = async (id: string, title: string) => {
    if (!window.confirm(`Xóa cơ hội kinh doanh "${title}"?`)) return;
    try {
      await API.delete(`/deals/${id}`);
      setDeals((prev) => prev.filter((d) => d._id !== id));
    } catch (error) {
      alert('Lỗi khi xóa cơ hội kinh doanh!');
    }
  };

  const handleDragStart = (dealId: string) => setDraggedDealId(dealId);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDrop = async (targetStage: Deal['stage']) => {
    if (!draggedDealId) return;
    const draggedDeal = deals.find((d) => d._id === draggedDealId);
    if (!draggedDeal || draggedDeal.stage === targetStage) {
      setDraggedDealId(null);
      return;
    }

    setDeals((prev) =>
      prev.map((d) => (d._id === draggedDealId ? { ...d, stage: targetStage } : d))
    );
    setDraggedDealId(null);

    try {
      await API.patch(`/deals/${draggedDealId}/stage`, { stage: targetStage });
      if (targetStage === 'Won') {
        await API.post('/postsales/accounts', {
          customerName: draggedDeal.customerName,
          contractTitle: draggedDeal.title,
          contractValue: draggedDeal.value,
          status: 'Active',
        });
        fetchPostSalesData();
      }
    } catch (error) {
      fetchDeals();
    }
  };

  const fetchPostSalesData = async () => {
    try {
      const [accRes, tkRes] = await Promise.all([
        API.get('/postsales/accounts'),
        API.get('/postsales/tickets'),
      ]);
      setAccounts(accRes.data);
      setTickets(tkRes.data);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu sau bán hàng:', err);
    }
  };

  const handleUpdateAccountStatus = async (id: string, status: Account['status']) => {
    try {
      await API.patch(`/postsales/accounts/${id}/status`, { status });
      setAccounts((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
    } catch (error) {
      alert('Không thể cập nhật trạng thái hợp đồng!');
    }
  };

  const handleDeleteAccount = async (id: string, customerName: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa hợp đồng của "${customerName}" không?`)) return;
    try {
      await API.delete(`/postsales/accounts/${id}`);
      setAccounts((prev) => prev.filter((a) => a._id !== id));
    } catch (error) {
      alert('Lỗi khi xóa khách hàng chính thức!');
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await API.post('/postsales/tickets', ticketForm);
      setShowTicketModal(false);
      setTicketForm({
        customerName: '',
        subject: '',
        description: '',
        priority: 'Medium',
        assignedTo: 'Kỹ thuật viên Trần Bảo',
      });
      fetchPostSalesData();
    } catch (error) {
      alert('Không thể tạo phiếu yêu cầu hỗ trợ!');
    }
  };

  const handleUpdateTicketStatus = async (id: string, status: Ticket['status']) => {
    try {
      await API.patch(`/postsales/tickets/${id}/status`, { status });
      setTickets((prev) => prev.map((t) => (t._id === id ? { ...t, status } : t)));
    } catch (error) {
      alert('Lỗi cập nhật trạng thái yêu cầu!');
    }
  };

  const handleDeleteTicket = async (id: string) => {
    if (!window.confirm('Xóa yêu cầu hỗ trợ này?')) return;
    try {
      await API.delete(`/postsales/tickets/${id}`);
      setTickets((prev) => prev.filter((t) => t._id !== id));
    } catch (error) {
      alert('Lỗi khi xóa yêu cầu hỗ trợ!');
    }
  };

  const openTicketForAccount = (customerName: string) => {
    setTicketForm({
      customerName,
      subject: '',
      description: '',
      priority: 'Medium',
      assignedTo: 'Kỹ thuật viên Trần Bảo',
    });
    setShowTicketModal(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'New': return 'bg-stone-800 text-stone-300 border-stone-700';
      case 'Contacted': return 'bg-amber-950/60 text-amber-300 border-amber-800/60';
      case 'Qualified': return 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60';
      case 'Lost': return 'bg-rose-950/60 text-rose-300 border-rose-800/60';
      default: return 'bg-stone-800 text-stone-300 border-stone-700';
    }
  };

  const getActivityBadge = (type: Activity['type']) => {
    switch (type) {
      case 'Call': return 'bg-stone-800 text-stone-200 border-stone-700';
      case 'Email': return 'bg-stone-800 text-stone-200 border-stone-700';
      case 'Meeting': return 'bg-emerald-950/60 text-emerald-300 border-emerald-800/50';
      default: return 'bg-amber-950/60 text-amber-300 border-amber-800/50';
    }
  };

  const getActivityLabel = (type: Activity['type']) => {
    switch (type) {
      case 'Call': return 'Gọi điện';
      case 'Email': return 'Gửi thư';
      case 'Meeting': return 'Gặp mặt';
      default: return 'Ghi chú';
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const displayName = lead.name || lead.fullName || '';
    const matchesSearch =
      displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.phone || '').includes(searchTerm) ||
      (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStaff =
      staffFilter === 'ALL' || (lead.assignedTo || 'Chưa phân công') === staffFilter;
    return matchesSearch && matchesStaff;
  });

  const totalRevenueWon = deals.filter((d) => d.stage === 'Won').reduce((sum, d) => sum + (d.value || 0), 0);
  const totalPipelineValue = deals.filter((d) => d.stage !== 'Lost').reduce((sum, d) => sum + (d.value || 0), 0);
  const qualifiedLeadsCount = leads.filter((l) => l.status === 'Qualified').length;
  const conversionRate = leads.length > 0 ? Math.round((qualifiedLeadsCount / leads.length) * 100) : 0;
  const openTicketsCount = tickets.filter((t) => t.status !== 'Resolved').length;

  return (
    <div className="min-h-screen bg-[#1e1d1b] text-[#e6e3dd] flex antialiased">
      {/* Thanh điều hướng bên trái */}
      <aside className="w-64 bg-[#171614] border-r border-[#2e2c29] flex flex-col shrink-0">
        <div className="h-16 px-5 border-b border-[#2e2c29] flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-teal-700 text-[#f5f3ef] font-bold text-sm flex items-center justify-center">
            QT
          </div>
          <div>
            <h1 className="text-sm font-bold text-[#f2efe9] tracking-tight">CRM Quý Thái</h1>
            <p className="text-[11px] text-[#8c8881]">Quản trị nội bộ</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6a64] px-3 pt-2 pb-1">
            Điều hành & Bán hàng
          </div>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg font-medium text-sm transition ${
              activeTab === 'analytics'
                ? 'bg-[#2a2825] text-[#f5f3ef]'
                : 'text-[#a39f98] hover:bg-[#23211f] hover:text-[#e6e3dd]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Tổng quan & Báo cáo</span>
          </button>

          <button
            onClick={() => setActiveTab('leads')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-sm transition ${
              activeTab === 'leads'
                ? 'bg-[#2a2825] text-[#f5f3ef]'
                : 'text-[#a39f98] hover:bg-[#23211f] hover:text-[#e6e3dd]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Users className="w-4 h-4" />
              <span>Khách hàng tiềm năng</span>
            </div>
            <span className="text-xs text-[#8c8881] bg-[#23211f] px-2 py-0.5 rounded-full">{leads.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('deals')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-sm transition ${
              activeTab === 'deals'
                ? 'bg-[#2a2825] text-[#f5f3ef]'
                : 'text-[#a39f98] hover:bg-[#23211f] hover:text-[#e6e3dd]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Kanban className="w-4 h-4" />
              <span>Cơ hội kinh doanh</span>
            </div>
            <span className="text-xs text-[#8c8881] bg-[#23211f] px-2 py-0.5 rounded-full">{deals.length}</span>
          </button>

          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6a64] px-3 pt-5 pb-1">
            Chăm sóc sau bán hàng
          </div>

          <button
            onClick={() => setActiveTab('accounts')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-sm transition ${
              activeTab === 'accounts'
                ? 'bg-[#2a2825] text-[#f5f3ef]'
                : 'text-[#a39f98] hover:bg-[#23211f] hover:text-[#e6e3dd]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <Building2 className="w-4 h-4" />
              <span>Khách hàng chính thức</span>
            </div>
            <span className="text-xs text-[#8c8881] bg-[#23211f] px-2 py-0.5 rounded-full">{accounts.length}</span>
          </button>

          <button
            onClick={() => setActiveTab('tickets')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-sm transition ${
              activeTab === 'tickets'
                ? 'bg-[#2a2825] text-[#f5f3ef]'
                : 'text-[#a39f98] hover:bg-[#23211f] hover:text-[#e6e3dd]'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <LifeBuoy className="w-4 h-4" />
              <span>Hỗ trợ kỹ thuật</span>
            </div>
            {openTicketsCount > 0 && (
              <span className="px-2 py-0.5 text-xs bg-amber-950/80 text-amber-300 border border-amber-800/60 font-semibold rounded-full">
                {openTicketsCount}
              </span>
            )}
          </button>
        </nav>

        <div className="p-3 border-t border-[#2e2c29]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-[#a39f98] hover:text-rose-300 hover:bg-[#23211f] rounded-lg font-medium text-sm transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Nội dung chính */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-[#1e1d1b] border-b border-[#2e2c29] flex items-center justify-between px-8 shrink-0">
          <h2 className="text-base font-semibold text-[#f2efe9]">
            {activeTab === 'analytics' && 'Tổng quan & Báo cáo Kinh doanh'}
            {activeTab === 'leads' && 'Quản lý Khách hàng Tiềm năng'}
            {activeTab === 'deals' && 'Bảng theo dõi Cơ hội Kinh doanh'}
            {activeTab === 'accounts' && 'Khách hàng Chính thức & Hợp đồng'}
            {activeTab === 'tickets' && 'Trung tâm Hỗ trợ Kỹ thuật'}
          </h2>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-[#8c8881]">
              Xin chào, <strong className="text-[#e6e3dd] font-medium">Quản trị viên</strong>
            </span>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto">
          {/* ================= TAB 0: TỔNG QUAN ================= */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-[#262522] border border-[#34322e] p-5 rounded-xl flex items-start justify-between">
                  <div>
                    <p className="text-xs text-[#9c9890] font-medium">Khách hàng tiềm năng</p>
                    <h3 className="text-2xl font-semibold text-[#f5f3ef] mt-2">{leads.length}</h3>
                    <p className="text-xs text-teal-400/90 mt-1.5">{qualifiedLeadsCount} khách đạt chuẩn</p>
                  </div>
                  <div className="p-2.5 bg-[#1e1d1b] text-[#9c9890] rounded-lg border border-[#34322e]">
                    <Users className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-[#262522] border border-[#34322e] p-5 rounded-xl flex items-start justify-between">
                  <div>
                    <p className="text-xs text-[#9c9890] font-medium">Khách hàng chính thức</p>
                    <h3 className="text-2xl font-semibold text-[#f5f3ef] mt-2">{accounts.length}</h3>
                    <p className="text-xs text-[#8c8881] mt-1.5">Đã ký hợp đồng</p>
                  </div>
                  <div className="p-2.5 bg-[#1e1d1b] text-[#9c9890] rounded-lg border border-[#34322e]">
                    <Building2 className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-[#262522] border border-[#34322e] p-5 rounded-xl flex items-start justify-between">
                  <div>
                    <p className="text-xs text-[#9c9890] font-medium">Doanh thu đã chốt</p>
                    <h3 className="text-2xl font-semibold text-emerald-400/90 mt-2">{formatCurrency(totalRevenueWon)}</h3>
                    <p className="text-xs text-[#8c8881] mt-1.5">Tỷ lệ chuyển đổi: {conversionRate}%</p>
                  </div>
                  <div className="p-2.5 bg-[#1e1d1b] text-[#9c9890] rounded-lg border border-[#34322e]">
                    <Award className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-[#262522] border border-[#34322e] p-5 rounded-xl flex items-start justify-between">
                  <div>
                    <p className="text-xs text-[#9c9890] font-medium">Yêu cầu đang xử lý</p>
                    <h3 className="text-2xl font-semibold text-amber-300/90 mt-2">{openTicketsCount}</h3>
                    <p className="text-xs text-[#8c8881] mt-1.5">Tổng {tickets.length} phiếu hỗ trợ</p>
                  </div>
                  <div className="p-2.5 bg-[#1e1d1b] text-[#9c9890] rounded-lg border border-[#34322e]">
                    <LifeBuoy className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="bg-[#262522] border border-[#34322e] p-6 rounded-xl">
                  <h3 className="text-sm font-semibold text-[#f2efe9] mb-5">Phân bổ trạng thái khách hàng tiềm năng</h3>
                  <div className="space-y-4">
                    {[
                      { label: 'Mới đăng ký', status: 'New', color: 'bg-stone-400' },
                      { label: 'Đã liên hệ', status: 'Contacted', color: 'bg-amber-400/80' },
                      { label: 'Tiềm năng', status: 'Qualified', color: 'bg-emerald-500/80' },
                      { label: 'Thất bại', status: 'Lost', color: 'bg-rose-400/80' },
                    ].map((item) => {
                      const count = leads.filter((l) => (l.status || 'New') === item.status).length;
                      const percent = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
                      return (
                        <div key={item.status} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#a39f98]">{item.label}</span>
                            <span className="font-medium text-[#e6e3dd]">{count} khách ({percent}%)</span>
                          </div>
                          <div className="w-full h-2 bg-[#1a1917] rounded-full overflow-hidden">
                            <div className={`h-full ${item.color} transition-all duration-500`} style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#262522] border border-[#34322e] p-6 rounded-xl">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-sm font-semibold text-[#f2efe9]">Cơ hội kinh doanh theo giai đoạn</h3>
                    <span className="text-xs text-[#9c9890]">Tổng dự kiến: <strong className="text-[#f2efe9]">{formatCurrency(totalPipelineValue)}</strong></span>
                  </div>
                  <div className="space-y-2.5">
                    {KANBAN_COLUMNS.map((col) => {
                      const colDeals = deals.filter((d) => d.stage === col.id);
                      const colValue = colDeals.reduce((sum, d) => sum + (d.value || 0), 0);
                      return (
                        <div key={col.id} className="flex items-center justify-between p-3.5 bg-[#1e1d1b] rounded-lg border border-[#302e2a]">
                          <div className="flex items-center space-x-2.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`}></span>
                            <span className="text-xs font-medium text-[#e6e3dd]">{col.title}</span>
                            <span className="text-xs text-[#8c8881]">({colDeals.length} cơ hội)</span>
                          </div>
                          <span className="font-semibold text-[#e6e3dd] text-xs">{formatCurrency(colValue)}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 1: KHÁCH HÀNG TIỀM NĂNG ================= */}
          {activeTab === 'leads' && (
            <div className="space-y-5 max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full lg:w-auto">
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#78746d]" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Tìm tên, số điện thoại, thư điện tử..."
                      className="w-full pl-9 pr-3 py-2 bg-[#262522] border border-[#383530] rounded-lg text-sm text-[#e6e3dd] placeholder-[#78746d] focus:outline-none focus:border-teal-600"
                    />
                  </div>

                  <select
                    value={staffFilter}
                    onChange={(e) => setStaffFilter(e.target.value)}
                    className="w-full sm:w-56 px-3 py-2 bg-[#262522] border border-[#383530] rounded-lg text-sm text-[#d1cdc7] focus:outline-none focus:border-teal-600"
                  >
                    <option value="ALL">Tất cả nhân viên phụ trách</option>
                    {SALES_STAFF.map((staff) => (
                      <option key={staff} value={staff}>{staff}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center space-x-2.5 w-full lg:w-auto justify-end">
                  <button
                    onClick={exportLeadsToCSV}
                    className="flex items-center space-x-1.5 bg-[#262522] hover:bg-[#302e2a] border border-[#383530] text-[#d1cdc7] px-3.5 py-2 rounded-lg font-medium transition text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Xuất bảng tính</span>
                  </button>
                  <button
                    onClick={() => setShowLeadModal(true)}
                    className="flex items-center space-x-1.5 bg-teal-700 hover:bg-teal-600 text-[#f5f3ef] px-4 py-2 rounded-lg font-medium transition text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm khách hàng</span>
                  </button>
                </div>
              </div>

              <div className="bg-[#262522] rounded-xl border border-[#34322e] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#201f1d] border-b border-[#34322e] text-[#8c8881] text-[11px] uppercase tracking-wider">
                      <th className="py-3.5 px-4 font-semibold">Khách hàng</th>
                      <th className="py-3.5 px-4 font-semibold">Liên hệ</th>
                      <th className="py-3.5 px-4 font-semibold">Nhân viên phụ trách</th>
                      <th className="py-3.5 px-4 font-semibold">Trạng thái</th>
                      <th className="py-3.5 px-4 font-semibold">Lịch hẹn</th>
                      <th className="py-3.5 px-4 text-right font-semibold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#302e2a] text-sm">
                    {loadingLeads ? (
                      <tr><td colSpan={6} className="p-8 text-center text-[#8c8881] text-xs">Đang tải dữ liệu...</td></tr>
                    ) : filteredLeads.length === 0 ? (
                      <tr><td colSpan={6} className="p-8 text-center text-[#8c8881] text-xs">Không tìm thấy khách hàng nào.</td></tr>
                    ) : (
                      filteredLeads.map((lead) => {
                        const displayName = lead.name || lead.fullName || 'Khách hàng';
                        const activityCount = lead.activities?.length || 0;
                        return (
                          <tr key={lead._id} className="hover:bg-[#2c2a27] transition">
                            <td className="p-4">
                              <button
                                onClick={() => setSelectedLead(lead)}
                                className="font-semibold text-[#f2efe9] hover:text-teal-400 text-left"
                              >
                                {displayName}
                              </button>
                              <p className="text-xs text-[#8c8881] mt-0.5 max-w-[200px] truncate">
                                {lead.message || 'Không có ghi chú'}
                              </p>
                            </td>
                            <td className="p-4 space-y-1">
                              <div className="flex items-center space-x-1.5 text-[#d1cdc7] text-xs">
                                <Phone className="w-3.5 h-3.5 text-[#78746d]" />
                                <span>{lead.phone || '---'}</span>
                              </div>
                              {lead.email && (
                                <div className="flex items-center space-x-1.5 text-[#8c8881] text-xs">
                                  <Mail className="w-3.5 h-3.5 text-[#78746d]" />
                                  <span>{lead.email}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-4">
                              <select
                                value={lead.assignedTo || 'Chưa phân công'}
                                onChange={(e) => handleUpdateLeadField(lead._id, { assignedTo: e.target.value })}
                                className="px-2.5 py-1.5 bg-[#1e1d1b] border border-[#383530] rounded-md text-xs text-[#d1cdc7] focus:outline-none focus:border-teal-600"
                              >
                                {SALES_STAFF.map((staff) => (
                                  <option key={staff} value={staff}>{staff}</option>
                                ))}
                              </select>
                            </td>
                            <td className="p-4">
                              <select
                                value={lead.status || 'New'}
                                onChange={(e) => handleUpdateLeadField(lead._id, { status: e.target.value })}
                                className={`px-2.5 py-1 rounded-md text-xs font-medium border outline-none cursor-pointer ${getStatusStyle(lead.status || 'New')}`}
                              >
                                <option value="New" className="bg-[#262522] text-[#e6e3dd]">Mới đăng ký</option>
                                <option value="Contacted" className="bg-[#262522] text-[#e6e3dd]">Đã liên hệ</option>
                                <option value="Qualified" className="bg-[#262522] text-[#e6e3dd]">Tiềm năng</option>
                                <option value="Lost" className="bg-[#262522] text-[#e6e3dd]">Thất bại</option>
                              </select>
                            </td>
                            <td className="p-4 space-y-1">
                              {lead.nextFollowUp ? (
                                <div className="inline-flex items-center space-x-1 text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/50 text-xs">
                                  <Bell className="w-3 h-3" />
                                  <span>{new Date(lead.nextFollowUp).toLocaleDateString('vi-VN')}</span>
                                </div>
                              ) : (
                                <span className="text-xs text-[#6e6a64] block">Chưa đặt lịch</span>
                              )}
                              <div className="text-[11px] text-[#8c8881]">{activityCount} lịch sử tương tác</div>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex items-center justify-end space-x-1.5">
                                <button
                                  onClick={() => setSelectedLead(lead)}
                                  className="flex items-center space-x-1 px-2.5 py-1.5 bg-[#1e1d1b] hover:bg-[#302e2a] border border-[#383530] text-[#d1cdc7] rounded-md text-xs transition"
                                >
                                  <MessageSquarePlus className="w-3.5 h-3.5" />
                                  <span>Chăm sóc</span>
                                </button>
                                <button
                                  onClick={() => openConvertModal(lead)}
                                  className="flex items-center space-x-1 px-2.5 py-1.5 bg-teal-950/60 hover:bg-teal-900/60 border border-teal-800/50 text-teal-300 rounded-md text-xs transition"
                                >
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                  <span>Chuyển cơ hội</span>
                                </button>
                                <button
                                  onClick={() => handleDeleteLead(lead._id, displayName)}
                                  title="Xóa khách hàng"
                                  className="p-1.5 text-[#78746d] hover:text-rose-400 hover:bg-rose-950/40 rounded-md transition"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 2: CƠ HỘI KINH DOANH ================= */}
          {activeTab === 'deals' && (
            <div className="space-y-5 h-full flex flex-col max-w-7xl mx-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-5 text-sm text-[#9c9890]">
                  <span>Tổng cơ hội: <strong className="text-[#f2efe9]">{deals.length}</strong></span>
                  <span>Doanh thu dự kiến: <strong className="text-emerald-400/90">{formatCurrency(totalPipelineValue)}</strong></span>
                </div>
                <button
                  onClick={() => {
                    setConvertingLeadId(null);
                    setDealForm({ title: '', customerName: '', value: '', stage: 'New' });
                    setShowDealModal(true);
                  }}
                  className="flex items-center space-x-1.5 bg-teal-700 hover:bg-teal-600 text-[#f5f3ef] px-4 py-2 rounded-lg font-medium transition text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo cơ hội mới</span>
                </button>
              </div>

              {loadingDeals ? (
                <div className="text-center text-[#8c8881] py-12 text-xs">Đang tải bảng cơ hội...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1 items-start">
                  {KANBAN_COLUMNS.map((col) => {
                    const colDeals = deals.filter((d) => d.stage === col.id);
                    const colTotal = colDeals.reduce((sum, d) => sum + (d.value || 0), 0);

                    return (
                      <div
                        key={col.id}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(col.id)}
                        className="bg-[#23221f] rounded-xl border border-[#32302c] p-3.5 min-h-[500px] flex flex-col"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`}></span>
                            <h3 className="font-semibold text-[#e6e3dd] text-xs">{col.title}</h3>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${col.badge}`}>
                            {colDeals.length}
                          </span>
                        </div>
                        <div className="text-xs text-[#8c8881] pb-3 mb-3 border-b border-[#32302c]">
                          {formatCurrency(colTotal)}
                        </div>

                        <div className="space-y-2.5 flex-1">
                          {colDeals.length === 0 ? (
                            <div className="border border-dashed border-[#3a3833] rounded-lg p-6 text-center text-xs text-[#6e6a64]">
                              Kéo thả thẻ vào đây
                            </div>
                          ) : (
                            colDeals.map((deal) => (
                              <div
                                key={deal._id}
                                draggable
                                onDragStart={() => handleDragStart(deal._id)}
                                className="bg-[#2b2926] border border-[#3a3833] hover:border-teal-600/70 p-3.5 rounded-lg cursor-grab active:cursor-grabbing transition group"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center space-x-1.5 text-[#f2efe9] font-medium text-xs">
                                    <GripVertical className="w-3.5 h-3.5 text-[#6e6a64] shrink-0" />
                                    <span>{deal.title}</span>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteDeal(deal._id, deal.title)}
                                    className="opacity-0 group-hover:opacity-100 text-[#78746d] hover:text-rose-400 transition"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <div className="mt-2.5 space-y-1 text-xs">
                                  <div className="flex items-center space-x-1.5 text-[#a39f98]">
                                    <User className="w-3.5 h-3.5 text-[#78746d]" />
                                    <span>{deal.customerName}</span>
                                  </div>
                                  <div className="flex items-center space-x-1.5 text-emerald-400/90 font-semibold">
                                    <DollarSign className="w-3.5 h-3.5" />
                                    <span>{formatCurrency(deal.value)}</span>
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: KHÁCH HÀNG CHÍNH THỨC ================= */}
          {activeTab === 'accounts' && (
            <div className="space-y-5 max-w-7xl mx-auto">
              <div className="flex items-center justify-between text-sm text-[#9c9890]">
                <span>Danh sách khách hàng đã ký hợp đồng thành công (tự động đồng bộ khi chốt đơn).</span>
                <span>Tổng: <strong className="text-[#f2efe9]">{accounts.length}</strong></span>
              </div>

              <div className="bg-[#262522] rounded-xl border border-[#34322e] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#201f1d] border-b border-[#34322e] text-[#8c8881] text-[11px] uppercase tracking-wider">
                      <th className="py-3.5 px-4 font-semibold">Khách hàng</th>
                      <th className="py-3.5 px-4 font-semibold">Hợp đồng đã ký</th>
                      <th className="py-3.5 px-4 font-semibold">Giá trị</th>
                      <th className="py-3.5 px-4 font-semibold">Ngày ký</th>
                      <th className="py-3.5 px-4 font-semibold">Trạng thái</th>
                      <th className="py-3.5 px-4 text-right font-semibold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#302e2a] text-sm">
                    {accounts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-[#8c8881] text-xs">
                          Chưa có khách hàng chính thức nào.
                        </td>
                      </tr>
                    ) : (
                      accounts.map((acc) => (
                        <tr key={acc._id} className="hover:bg-[#2c2a27] transition">
                          <td className="p-4 font-semibold text-[#f2efe9] flex items-center space-x-2">
                            <Building2 className="w-4 h-4 text-teal-500" />
                            <span>{acc.customerName}</span>
                          </td>
                          <td className="p-4 text-[#d1cdc7] text-xs">{acc.contractTitle}</td>
                          <td className="p-4 font-semibold text-emerald-400/90 text-xs">{formatCurrency(acc.contractValue)}</td>
                          <td className="p-4 text-[#8c8881] text-xs">
                            {new Date(acc.signedDate).toLocaleDateString('vi-VN')}
                          </td>
                          <td className="p-4">
                            <select
                              value={acc.status}
                              onChange={(e) => handleUpdateAccountStatus(acc._id, e.target.value as Account['status'])}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                                acc.status === 'Active'
                                  ? 'text-emerald-300 border-emerald-800/60 bg-emerald-950/60'
                                  : acc.status === 'Maintenance'
                                  ? 'text-amber-300 border-amber-800/60 bg-amber-950/60'
                                  : 'text-rose-300 border-rose-800/60 bg-rose-950/60'
                              }`}
                            >
                              <option value="Active" className="bg-[#262522] text-[#e6e3dd]">Đang hoạt động</option>
                              <option value="Maintenance" className="bg-[#262522] text-[#e6e3dd]">Đang bảo trì</option>
                              <option value="Expired" className="bg-[#262522] text-[#e6e3dd]">Hết hạn hợp đồng</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end space-x-1.5">
                              <button
                                onClick={() => openTicketForAccount(acc.customerName)}
                                className="inline-flex items-center space-x-1 px-2.5 py-1.5 bg-amber-950/50 hover:bg-amber-900/50 border border-amber-800/50 text-amber-300 rounded-md text-xs transition"
                              >
                                <LifeBuoy className="w-3.5 h-3.5" />
                                <span>Tạo phiếu hỗ trợ</span>
                              </button>
                              <button
                                onClick={() => handleDeleteAccount(acc._id, acc.customerName)}
                                title="Xóa khách hàng chính thức"
                                className="p-1.5 text-[#78746d] hover:text-rose-400 hover:bg-rose-950/40 rounded-md transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 4: HỖ TRỢ KỸ THUẬT ================= */}
          {activeTab === 'tickets' && (
            <div className="space-y-5 max-w-7xl mx-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-5 text-sm text-[#9c9890]">
                  <span>Đang chờ xử lý: <strong className="text-amber-300">{openTicketsCount}</strong></span>
                  <span>Đã giải quyết: <strong className="text-emerald-400/90">{tickets.length - openTicketsCount}</strong></span>
                </div>
                <button
                  onClick={() => setShowTicketModal(true)}
                  className="flex items-center space-x-1.5 bg-teal-700 hover:bg-teal-600 text-[#f5f3ef] px-4 py-2 rounded-lg font-medium transition text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo phiếu hỗ trợ</span>
                </button>
              </div>

              <div className="bg-[#262522] rounded-xl border border-[#34322e] overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#201f1d] border-b border-[#34322e] text-[#8c8881] text-[11px] uppercase tracking-wider">
                      <th className="py-3.5 px-4 font-semibold">Mã phiếu</th>
                      <th className="py-3.5 px-4 font-semibold">Khách hàng</th>
                      <th className="py-3.5 px-4 font-semibold">Vấn đề cần hỗ trợ</th>
                      <th className="py-3.5 px-4 font-semibold">Mức ưu tiên</th>
                      <th className="py-3.5 px-4 font-semibold">Người phụ trách</th>
                      <th className="py-3.5 px-4 font-semibold">Trạng thái</th>
                      <th className="py-3.5 px-4 text-right font-semibold">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#302e2a] text-sm">
                    {tickets.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-[#8c8881] text-xs">
                          Chưa có yêu cầu hỗ trợ kỹ thuật nào.
                        </td>
                      </tr>
                    ) : (
                      tickets.map((tk) => (
                        <tr key={tk._id} className="hover:bg-[#2c2a27] transition">
                          <td className="p-4 font-mono font-medium text-xs text-[#9c9890]">{tk.ticketCode}</td>
                          <td className="p-4 font-semibold text-[#f2efe9] text-xs">{tk.customerName}</td>
                          <td className="p-4">
                            <div className="font-medium text-[#e6e3dd] text-xs">{tk.subject}</div>
                            <div className="text-[11px] text-[#8c8881] max-w-xs truncate">{tk.description}</div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                              tk.priority === 'High'
                                ? 'bg-rose-950/60 text-rose-300 border border-rose-800/50'
                                : tk.priority === 'Medium'
                                ? 'bg-amber-950/60 text-amber-300 border border-amber-800/50'
                                : 'bg-stone-800 text-stone-300 border border-stone-700'
                            }`}>
                              {tk.priority === 'High' ? 'Khẩn cấp' : tk.priority === 'Medium' ? 'Trung bình' : 'Thấp'}
                            </span>
                          </td>
                          <td className="p-4 text-xs text-[#a39f98]">{tk.assignedTo}</td>
                          <td className="p-4">
                            <select
                              value={tk.status}
                              onChange={(e) => handleUpdateTicketStatus(tk._id, e.target.value as Ticket['status'])}
                              className={`px-2.5 py-1 rounded-md text-xs font-medium border ${
                                tk.status === 'Resolved'
                                  ? 'text-emerald-300 border-emerald-800/60 bg-emerald-950/60'
                                  : tk.status === 'In Progress'
                                  ? 'text-teal-300 border-teal-800/60 bg-teal-950/60'
                                  : 'text-amber-300 border-amber-800/60 bg-amber-950/60'
                              }`}
                            >
                              <option value="Open" className="bg-[#262522] text-[#e6e3dd]">Mới tiếp nhận</option>
                              <option value="In Progress" className="bg-[#262522] text-[#e6e3dd]">Đang xử lý</option>
                              <option value="Resolved" className="bg-[#262522] text-[#e6e3dd]">Đã giải quyết</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleDeleteTicket(tk._id)}
                              className="p-1.5 text-[#78746d] hover:text-rose-400 hover:bg-rose-950/40 rounded-md"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ================= KHUNG TRƯỢT NHẬT KÝ CHĂM SÓC ================= */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex justify-end z-50">
          <div className="bg-[#1e1d1b] border-l border-[#34322e] w-full max-w-lg h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-[#34322e] flex items-center justify-between bg-[#171614]">
              <div>
                <span className="text-xs text-teal-400 font-medium">Hồ sơ chăm sóc khách hàng</span>
                <h3 className="text-base font-semibold text-[#f2efe9] mt-0.5">
                  {selectedLead.name || selectedLead.fullName || 'Khách hàng'}
                </h3>
              </div>
              <button onClick={() => setSelectedLead(null)} className="p-1.5 text-[#8c8881] hover:text-[#f2efe9] rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="bg-[#262522] border border-[#34322e] rounded-xl p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[#8c8881] block">Số điện thoại</span>
                    <span className="font-medium text-[#e6e3dd]">{selectedLead.phone}</span>
                  </div>
                  <div>
                    <span className="text-[#8c8881] block">Thư điện tử</span>
                    <span className="font-medium text-[#e6e3dd]">{selectedLead.email || '---'}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[#8c8881] text-xs block">Yêu cầu ban đầu</span>
                  <p className="text-xs text-[#d1cdc7] mt-1 bg-[#1e1d1b] p-2.5 rounded-lg border border-[#34322e]">
                    {selectedLead.message || 'Không có ghi chú'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#34322e]">
                  <div>
                    <label className="text-[11px] text-[#9c9890] flex items-center space-x-1 mb-1">
                      <UserCheck className="w-3.5 h-3.5 text-teal-400" />
                      <span>Nhân viên phụ trách</span>
                    </label>
                    <select
                      value={selectedLead.assignedTo || 'Chưa phân công'}
                      onChange={(e) => handleUpdateLeadField(selectedLead._id, { assignedTo: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-[#1e1d1b] border border-[#383530] rounded-lg text-xs text-[#e6e3dd]"
                    >
                      {SALES_STAFF.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-[#9c9890] flex items-center space-x-1 mb-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Lịch hẹn gọi lại</span>
                    </label>
                    <input
                      type="date"
                      value={selectedLead.nextFollowUp || ''}
                      onChange={(e) => handleUpdateLeadField(selectedLead._id, { nextFollowUp: e.target.value })}
                      className="w-full px-2.5 py-1 bg-[#1e1d1b] border border-[#383530] rounded-lg text-xs text-[#e6e3dd]"
                    />
                  </div>
                </div>
              </div>

              <form onSubmit={handleAddActivity} className="bg-[#262522] border border-[#34322e] rounded-xl p-4 space-y-3">
                <h4 className="text-xs font-semibold text-[#f2efe9] flex items-center space-x-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-teal-400" />
                  <span>Ghi nhận tương tác mới</span>
                </h4>

                <div className="flex space-x-1.5">
                  {(['Call', 'Email', 'Meeting', 'Note'] as Activity['type'][]).map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setActivityType(t)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border transition ${
                        activityType === t
                          ? 'bg-teal-700 text-[#f5f3ef] border-teal-600'
                          : 'bg-[#1e1d1b] text-[#9c9890] border-[#383530] hover:text-[#e6e3dd]'
                      }`}
                    >
                      {getActivityLabel(t)}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  required
                  value={activityContent}
                  onChange={(e) => setActivityContent(e.target.value)}
                  placeholder="Nhập kết quả cuộc gọi, phản hồi báo giá..."
                  className="w-full p-2.5 bg-[#1e1d1b] border border-[#383530] rounded-lg text-xs text-[#e6e3dd] placeholder-[#6e6a64] focus:outline-none focus:border-teal-600 resize-none"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center space-x-1.5 bg-teal-700 hover:bg-teal-600 text-[#f5f3ef] px-3.5 py-1.5 rounded-lg text-xs font-medium transition"
                  >
                    <Send className="w-3 h-3" />
                    <span>Lưu nhật ký</span>
                  </button>
                </div>
              </form>

              <div>
                <h4 className="text-xs font-medium text-[#9c9890] mb-3">Lịch sử tương tác ({selectedLead.activities?.length || 0})</h4>
                <div className="space-y-3 relative before:absolute before:inset-0 before:left-2 before:w-px before:bg-[#34322e]">
                  {(!selectedLead.activities || selectedLead.activities.length === 0) ? (
                    <p className="text-xs text-[#6e6a64] pl-6">Chưa có lịch sử chăm sóc.</p>
                  ) : (
                    selectedLead.activities.map((act, idx) => (
                      <div key={act._id || idx} className="relative pl-6">
                        <span className="absolute left-1 top-2 w-2 h-2 rounded-full bg-teal-500"></span>
                        <div className="bg-[#262522] border border-[#34322e] p-3 rounded-lg space-y-1">
                          <div className="flex items-center justify-between">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${getActivityBadge(act.type)}`}>
                              {getActivityLabel(act.type)}
                            </span>
                            <span className="text-[10px] text-[#78746d]">
                              {act.createdAt ? new Date(act.createdAt).toLocaleString('vi-VN') : ''}
                            </span>
                          </div>
                          <p className="text-xs text-[#e6e3dd] whitespace-pre-line">{act.content}</p>
                          <p className="text-[10px] text-[#8c8881]">Thực hiện bởi: {act.createdBy}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= HỘP THOẠI THÊM KHÁCH HÀNG ================= */}
      {showLeadModal && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#262522] border border-[#383530] rounded-xl max-w-md w-full p-6 text-[#e6e3dd] shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#34322e]">
              <h3 className="text-sm font-semibold text-[#f2efe9]">Thêm khách hàng tiềm năng</h3>
              <button onClick={() => setShowLeadModal(false)} className="text-[#8c8881] hover:text-[#f2efe9]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateLead} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Họ và tên *</label>
                <input
                  type="text" required value={leadForm.name}
                  onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd] focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Số điện thoại *</label>
                <input
                  type="text" required value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd] focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Thư điện tử</label>
                <input
                  type="email" value={leadForm.email}
                  onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd] focus:outline-none focus:border-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Nhân viên phụ trách</label>
                <select
                  value={leadForm.assignedTo}
                  onChange={(e) => setLeadForm({ ...leadForm, assignedTo: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                >
                  {SALES_STAFF.map((staff) => (
                    <option key={staff} value={staff}>{staff}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Nội dung tư vấn</label>
                <textarea
                  rows={3} value={leadForm.message}
                  onChange={(e) => setLeadForm({ ...leadForm, message: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd] resize-none focus:outline-none focus:border-teal-600"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3 border-t border-[#34322e]">
                <button type="button" onClick={() => setShowLeadModal(false)} className="px-3.5 py-2 bg-[#1e1d1b] border border-[#383530] text-[#a39f98] hover:text-[#e6e3dd] rounded-lg text-xs">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 hover:bg-teal-600 text-[#f5f3ef] font-medium rounded-lg text-xs">Lưu thông tin</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= HỘP THOẠI TẠO CƠ HỘI KINH DOANH ================= */}
      {showDealModal && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#262522] border border-[#383530] rounded-xl max-w-md w-full p-6 text-[#e6e3dd] shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#34322e]">
              <h3 className="text-sm font-semibold text-[#f2efe9]">
                {convertingLeadId ? 'Chuyển sang cơ hội kinh doanh' : 'Tạo cơ hội kinh doanh mới'}
              </h3>
              <button onClick={() => setShowDealModal(false)} className="text-[#8c8881] hover:text-[#f2efe9]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateDeal} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Tên gói / Hợp đồng *</label>
                <input
                  type="text" required value={dealForm.title}
                  onChange={(e) => setDealForm({ ...dealForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Tên khách hàng *</label>
                <input
                  type="text" required value={dealForm.customerName}
                  onChange={(e) => setDealForm({ ...dealForm, customerName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Giá trị hợp đồng (VNĐ) *</label>
                <input
                  type="number" required min="0" value={dealForm.value}
                  onChange={(e) => setDealForm({ ...dealForm, value: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Giai đoạn</label>
                <select
                  value={dealForm.stage}
                  onChange={(e) => setDealForm({ ...dealForm, stage: e.target.value as Deal['stage'] })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                >
                  <option value="New">Tiếp cận mới</option>
                  <option value="Negotiation">Đang đàm phán</option>
                  <option value="Won">Chốt thành công</option>
                  <option value="Lost">Thất bại</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-3 border-t border-[#34322e]">
                <button type="button" onClick={() => setShowDealModal(false)} className="px-3.5 py-2 bg-[#1e1d1b] border border-[#383530] text-[#a39f98] hover:text-[#e6e3dd] rounded-lg text-xs">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 hover:bg-teal-600 text-[#f5f3ef] font-medium rounded-lg text-xs">
                  {convertingLeadId ? 'Xác nhận chuyển đổi' : 'Tạo cơ hội'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= HỘP THOẠI TẠO PHIẾU HỖ TRỢ ================= */}
      {showTicketModal && (
        <div className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#262522] border border-[#383530] rounded-xl max-w-md w-full p-6 text-[#e6e3dd] shadow-2xl">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-[#34322e]">
              <h3 className="text-sm font-semibold text-[#f2efe9]">Tạo phiếu yêu cầu hỗ trợ</h3>
              <button onClick={() => setShowTicketModal(false)} className="text-[#8c8881] hover:text-[#f2efe9]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTicket} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Khách hàng *</label>
                <input
                  type="text" required value={ticketForm.customerName}
                  onChange={(e) => setTicketForm({ ...ticketForm, customerName: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Tiêu đề sự cố *</label>
                <input
                  type="text" required value={ticketForm.subject}
                  onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#9c9890] mb-1">Mức ưu tiên</label>
                  <select
                    value={ticketForm.priority}
                    onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value as Ticket['priority'] })}
                    className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                  >
                    <option value="Low">Thấp</option>
                    <option value="Medium">Trung bình</option>
                    <option value="High">Khẩn cấp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#9c9890] mb-1">Kỹ thuật viên</label>
                  <select
                    value={ticketForm.assignedTo}
                    onChange={(e) => setTicketForm({ ...ticketForm, assignedTo: e.target.value })}
                    className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd]"
                  >
                    <option value="Kỹ thuật viên Trần Bảo">Kỹ thuật viên Trần Bảo</option>
                    <option value="Kỹ thuật viên Lê Minh">Kỹ thuật viên Lê Minh</option>
                    <option value="CSKH Phạm Mai">CSKH Phạm Mai</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#9c9890] mb-1">Mô tả chi tiết</label>
                <textarea
                  rows={3} value={ticketForm.description}
                  onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                  className="w-full px-3 py-2 bg-[#1e1d1b] border border-[#383530] rounded-lg text-sm text-[#e6e3dd] resize-none"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3 border-t border-[#34322e]">
                <button type="button" onClick={() => setShowTicketModal(false)} className="px-3.5 py-2 bg-[#1e1d1b] border border-[#383530] text-[#a39f98] hover:text-[#e6e3dd] rounded-lg text-xs">Hủy</button>
                <button type="submit" className="px-4 py-2 bg-teal-700 hover:bg-teal-600 text-[#f5f3ef] font-medium rounded-lg text-xs">Tạo phiếu</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}