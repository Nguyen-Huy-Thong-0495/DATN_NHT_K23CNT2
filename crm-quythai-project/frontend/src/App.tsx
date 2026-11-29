import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LeadsPage from './pages/LeadsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Trang chủ công khai cho khách hàng khi vừa mở web */}
        <Route path="/" element={<LandingPage />} />

        {/* Trang đăng nhập quản trị nội bộ */}
        <Route path="/login" element={<LoginPage />} />

        {/* Các trang quản lý hệ thống CRM */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/leads" element={<LeadsPage />} />

        {/* Mặc định nếu gõ sai đường dẫn sẽ quay về trang chủ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}