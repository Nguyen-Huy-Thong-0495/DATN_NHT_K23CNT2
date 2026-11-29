import React, { useState } from 'react';
import { Building2, Phone, Mail, MapPin, Send, CheckCircle2, ShieldCheck, Clock, Users } from 'lucide-react';
import API from '../services/api';

export const LandingPage: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      // Gọi API công khai tới Backend Node.js
      const response = await API.post('/leads/public', formData);
      setSuccessMessage('🎉 Gửi yêu cầu tư vấn thành công! Nhân viên Công ty Quý Thái sẽ liên hệ lại với bạn trong thời gian sớm nhất.');
      setFormData({ fullName: '', phone: '', email: '', notes: '' });
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại sau!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header / Navbar */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Building2 className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold tracking-tight text-slate-900">CÔNG TY QUÝ THÁI</span>
          </div>
          <a
            href="/login"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-lg transition"
          >
            Đăng nhập CRM Nội bộ
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="bg-blue-800 text-blue-200 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
              Giải pháp doanh nghiệp hàng đầu
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold mt-4 leading-tight">
              Đồng hành cùng sự phát triển bền vững của doanh nghiệp bạn
            </h1>
            <p className="mt-4 text-lg text-slate-300">
              Công ty Quý Thái cung cấp các giải pháp chuyên nghiệp, tối ưu hóa quy trình quản lý và nâng cao hiệu suất kinh doanh vượt trội.
            </p>
            <div className="mt-8 flex space-x-6">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-6 h-6 text-green-400" />
                <span className="text-sm font-medium">Uy tín hàng đầu</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-6 h-6 text-green-400" />
                <span className="text-sm font-medium">Hỗ trợ 24/7</span>
              </div>
            </div>
          </div>

          {/* Lead Capture Form Card */}
          <div className="bg-white text-slate-900 p-8 rounded-2xl shadow-2xl">
            <h3 className="text-2xl font-bold mb-2">Đăng ký tư vấn miễn phí</h3>
            <p className="text-sm text-slate-500 mb-6">Để lại thông tin để chuyên gia của chúng tôi hỗ trợ bạn ngay lập tức.</p>

            {successMessage && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm flex items-start space-x-2">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Họ và tên *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Nhập họ tên của bạn"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Nhập số điện thoại liên hệ"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="example@domain.com"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600 mb-1">Nội dung cần tư vấn</label>
                <textarea
                  name="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Mô tả ngắn gọn yêu cầu của bạn..."
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200 flex items-center justify-center space-x-2 shadow-lg"
              >
                {loading ? (
                  <span>Đang gửi...</span>
                ) : (
                  <>
                    <span>Gửi yêu cầu ngay</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center text-sm">
          <p>© 2026 Công ty Quý Thái. Đồ án tốt nghiệp Quản trị Quan hệ Khách hàng (CRM).</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <span className="flex items-center space-x-1"><Phone className="w-4 h-4" /> <span>0900.xxx.xxx</span></span>
            <span className="flex items-center space-x-1"><Mail className="w-4 h-4" /> <span>contact@quythai.vn</span></span>
          </div>
        </div>
      </footer>
    </div>
  );
};