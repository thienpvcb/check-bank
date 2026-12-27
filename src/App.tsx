import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './components/Layout/MainLayout';
import AdminLayout from './components/Layout/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import LoginPage from './pages/Login';
import HomePage from './pages/Home';
import AdminDashboard from './pages/Admin/Dashboard';
import AdminDebtManagement from './pages/Admin/DebtManagement';
import DebtReconciliation from './pages/DebtReconciliation';
import './index.css';

// MISA-style classic ERP colors
const erpColors = {
  primary: '#1890ff',
  headerBg: '#f0f0f0',
  siderBg: '#ffffff',
  bodyBg: '#f5f5f5',
  borderColor: '#d9d9d9',
  textPrimary: '#333333',
  textSecondary: '#666666',
  success: '#52c41a',
  error: '#ff4d4f',
  warning: '#faad14',
};

function App() {
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: erpColors.primary,
          colorSuccess: erpColors.success,
          colorWarning: erpColors.warning,
          colorError: erpColors.error,
          
          colorBgContainer: '#ffffff',
          colorBgLayout: erpColors.bodyBg,
          
          colorBorder: erpColors.borderColor,
          colorBorderSecondary: '#e8e8e8',
          
          colorText: erpColors.textPrimary,
          colorTextSecondary: erpColors.textSecondary,
          
          borderRadius: 2,
          fontFamily: "Segoe UI, Tahoma, Arial, sans-serif",
          fontSize: 13,
        },
        components: {
          Layout: {
            headerBg: erpColors.headerBg,
            siderBg: erpColors.siderBg,
            bodyBg: erpColors.bodyBg,
            headerHeight: 32,
            headerPadding: '0 8px',
          },
          Menu: {
            itemBg: 'transparent',
            itemSelectedBg: '#e6f4ff',
            itemHoverBg: '#f0f0f0',
            itemColor: erpColors.textPrimary,
            itemSelectedColor: erpColors.primary,
            iconSize: 14,
            fontSize: 13,
          },
          Table: {
            headerBg: '#fafafa',
            headerColor: erpColors.textPrimary,
            rowHoverBg: '#e6f4ff',
            borderColor: erpColors.borderColor,
            cellPaddingBlock: 4,
            cellPaddingInline: 8,
            fontSize: 12,
          },
          Button: {
            borderRadius: 2,
            controlHeight: 24,
            fontSize: 12,
          },
          Input: {
            borderRadius: 2,
            controlHeight: 24,
          },
          Select: {
            borderRadius: 2,
            controlHeight: 24,
          },
          Card: {
            borderRadius: 2,
          },
          Tag: {
            borderRadius: 2,
          },
          Modal: {
            borderRadius: 4,
          },
        },
      }}
    >
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Admin — role=admin only */}
            <Route
              path="/admin/*"
              element={
                <AdminRoute>
                  <AdminLayout>
                    <Routes>
                      <Route path="/" element={<AdminDashboard />} />
                      <Route path="/debts" element={<AdminDebtManagement />} />
                    </Routes>
                  </AdminLayout>
                </AdminRoute>
              }
            />

            {/* User portal */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/debt" element={<DebtReconciliation />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </MainLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default App;
