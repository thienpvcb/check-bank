import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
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

// GitHub-style colors
const githubColors = {
  // Backgrounds
  bgCanvas: '#0d1117',
  bgDefault: '#161b22',
  bgSubtle: '#21262d',
  bgInset: '#010409',
  
  // Borders
  borderDefault: '#30363d',
  borderMuted: '#21262d',
  
  // Text
  textPrimary: '#e6edf3',
  textSecondary: '#8b949e',
  textMuted: '#6e7681',
  
  // Accent
  accentBlue: '#58a6ff',
  accentGreen: '#3fb950',
  accentRed: '#f85149',
  accentOrange: '#d29922',
  accentPurple: '#a371f7',
};

function App() {
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: githubColors.accentBlue,
          colorSuccess: githubColors.accentGreen,
          colorWarning: githubColors.accentOrange,
          colorError: githubColors.accentRed,
          colorInfo: githubColors.accentBlue,
          
          colorBgContainer: githubColors.bgDefault,
          colorBgElevated: githubColors.bgSubtle,
          colorBgLayout: githubColors.bgCanvas,
          colorBgSpotlight: githubColors.bgSubtle,
          
          colorBorder: githubColors.borderDefault,
          colorBorderSecondary: githubColors.borderMuted,
          
          colorText: githubColors.textPrimary,
          colorTextSecondary: githubColors.textSecondary,
          colorTextTertiary: githubColors.textMuted,
          colorTextQuaternary: githubColors.textMuted,
          
          borderRadius: 6,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif",
          fontSize: 14,
          
          colorLink: githubColors.accentBlue,
          colorLinkHover: githubColors.accentBlue,
        },
        components: {
          Layout: {
            headerBg: githubColors.bgDefault,
            siderBg: githubColors.bgCanvas,
            bodyBg: githubColors.bgCanvas,
            triggerBg: githubColors.bgSubtle,
          },
          Menu: {
            darkItemBg: 'transparent',
            darkItemSelectedBg: githubColors.bgSubtle,
            darkItemHoverBg: githubColors.bgSubtle,
            darkItemColor: githubColors.textSecondary,
            darkItemSelectedColor: githubColors.textPrimary,
          },
          Card: {
            colorBgContainer: githubColors.bgDefault,
            colorBorderSecondary: githubColors.borderDefault,
          },
          Table: {
            headerBg: githubColors.bgSubtle,
            headerColor: githubColors.textPrimary,
            rowHoverBg: githubColors.bgSubtle,
            colorBgContainer: githubColors.bgDefault,
            borderColor: githubColors.borderDefault,
          },
          Button: {
            defaultBg: githubColors.bgSubtle,
            defaultBorderColor: githubColors.borderDefault,
            defaultColor: githubColors.textPrimary,
            primaryShadow: 'none',
            defaultShadow: 'none',
          },
          Input: {
            colorBgContainer: githubColors.bgCanvas,
            colorBorder: githubColors.borderDefault,
            activeBorderColor: githubColors.accentBlue,
            hoverBorderColor: githubColors.borderDefault,
          },
          Select: {
            colorBgContainer: githubColors.bgCanvas,
            colorBorder: githubColors.borderDefault,
            optionSelectedBg: githubColors.bgSubtle,
          },
          Modal: {
            contentBg: githubColors.bgDefault,
            headerBg: githubColors.bgDefault,
          },
          Descriptions: {
            colorSplit: githubColors.borderDefault,
            labelBg: githubColors.bgSubtle,
          },
          Tag: {
            defaultBg: githubColors.bgSubtle,
            defaultColor: githubColors.textPrimary,
          },
          Statistic: {
            colorTextDescription: githubColors.textSecondary,
          },
          Dropdown: {
            colorBgElevated: githubColors.bgDefault,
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
