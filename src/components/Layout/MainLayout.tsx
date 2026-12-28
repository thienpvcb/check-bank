import { useState } from 'react';
import { Dropdown, Avatar, Badge, Space, Typography } from 'antd';
import {
  LogoutOutlined,
  SettingOutlined,
  BellOutlined,
  UserOutlined,
  QuestionCircleOutlined,
  HomeOutlined,
  UnorderedListOutlined,
  WarningOutlined,
  SyncOutlined,
  BulbOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  CustomerServiceOutlined,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';

const { Text } = Typography;

interface MainLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { key: '/', label: 'Home', icon: <HomeOutlined /> },
  { key: '/requests', label: 'Requests', icon: <UnorderedListOutlined /> },
  { key: '/problems', label: 'Problems', icon: <WarningOutlined /> },
  { key: '/debt', label: 'Changes', icon: <SyncOutlined /> },
  { key: '/solutions', label: 'Solutions', icon: <BulbOutlined /> },
  { key: '/assets', label: 'Assets', icon: <AppstoreOutlined /> },
  { key: '/reports', label: '', icon: <BarChartOutlined /> },
  { key: '/support', label: '', icon: <CustomerServiceOutlined /> },
];

const MainLayout = ({ children }: MainLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();
  const [activeTab, setActiveTab] = useState(() => {
    const match = NAV_ITEMS.find(i => i.key === location.pathname);
    return match?.key ?? '/debt';
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'profile',
      label: (
        <div style={{ padding: '8px 0' }}>
          <div style={{ fontWeight: 600 }}>{user?.fullName}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{user?.email}</div>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' as const },
    ...(user?.role === 'admin' ? [{
      key: 'admin',
      icon: <SettingOutlined />,
      label: <Link to="/admin">Quản trị</Link>,
    }] : []),
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f4f5f7' }}>
      {/* Top Navigation Bar */}
      <header style={{
        background: 'linear-gradient(90deg, #0d47a1 0%, #1565c0 40%, #1976d2 100%)',
        height: 48,
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        gap: 0,
        flexShrink: 0,
      }}>
        {/* Logo area */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginRight: 8,
          paddingRight: 12,
          borderRight: '1px solid rgba(255,255,255,0.2)',
          minWidth: 160,
        }}>
          <div style={{
            width: 28,
            height: 28,
            background: '#fff',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <span style={{ color: '#0d47a1', fontWeight: 900, fontSize: 11, letterSpacing: -0.5 }}>PV</span>
          </div>
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 12 }}>PVcom</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10 }}>Bank</div>
          </div>
          <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.3)', margin: '0 4px' }} />
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: 11 }}>ServiceDesk</div>
          </div>
        </div>

        {/* Nav Items */}
        <nav style={{ display: 'flex', alignItems: 'center', flex: 1, height: '100%' }}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.key || location.pathname === item.key;
            if (!item.label) {
              // icon-only items
              return (
                <Link
                  key={item.key}
                  to={item.key}
                  onClick={() => setActiveTab(item.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 48,
                    width: 40,
                    color: isActive ? '#fff' : 'rgba(255,255,255,0.75)',
                    borderBottom: isActive ? '3px solid #64b5f6' : '3px solid transparent',
                    transition: 'all 0.15s',
                    fontSize: 15,
                  }}
                >
                  {item.icon}
                </Link>
              );
            }
            return (
              <Link
                key={item.key}
                to={item.key}
                onClick={() => setActiveTab(item.key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '0 14px',
                  height: 48,
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.75)',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 13,
                  borderBottom: isActive ? '3px solid #64b5f6' : '3px solid transparent',
                  transition: 'all 0.15s',
                  whiteSpace: 'nowrap',
                  textDecoration: 'none',
                }}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side actions */}
        <Space size={4} style={{ marginLeft: 'auto' }}>
          <button style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'rgba(255,255,255,0.75)',
            padding: '6px 10px',
            borderRadius: 4,
            fontSize: 15,
            display: 'flex',
            alignItems: 'center',
          }}>
            <QuestionCircleOutlined />
          </button>

          <Badge count={3} size="small" offset={[-2, 2]}>
            <button style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'rgba(255,255,255,0.75)',
              padding: '6px 10px',
              borderRadius: 4,
              fontSize: 15,
              display: 'flex',
              alignItems: 'center',
            }}>
              <BellOutlined />
            </button>
          </Badge>

          <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
            <button style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'rgba(255,255,255,0.9)',
              padding: '4px 8px',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              <Avatar
                size={28}
                style={{ background: '#1a237e', border: '1.5px solid rgba(255,255,255,0.4)', fontSize: 11 }}
                icon={<UserOutlined />}
              />
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12 }}>
                {user?.fullName?.split(' ').pop()}
              </Text>
            </button>
          </Dropdown>
        </Space>
      </header>

      {/* Page Content */}
      <main style={{ flex: 1, overflow: 'hidden' }}>
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
