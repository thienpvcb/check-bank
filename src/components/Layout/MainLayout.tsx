import { Dropdown, Avatar, Badge, Space, Input } from 'antd';
import {
  LogoutOutlined,
  SettingOutlined,
  BellOutlined,
  UserOutlined,
  SearchOutlined,
  HomeOutlined,
  AuditOutlined,
  BarChartOutlined,
  SafetyOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';

interface MainLayoutProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { key: '/',       label: 'Tổng quan', icon: <HomeOutlined /> },
  { key: '/naprut', label: 'Nạp / Rút', icon: <SwapOutlined /> },
  { key: '/debt',   label: 'Đối soát',  icon: <AuditOutlined /> },
  { key: '/stats',  label: 'Thống kê',  icon: <BarChartOutlined /> },
];

const MainLayout = ({ children }: MainLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  // Determine active tab from current path
  const activeKey = NAV_ITEMS.find(i => i.key === location.pathname)?.key ?? '/debt';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    {
      key: 'info',
      label: (
        <div style={{ padding: '6px 0' }}>
          <div style={{ fontWeight: 600, color: '#1e293b' }}>{user?.fullName}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{user?.email}</div>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' as const },
    ...(user?.role === 'admin' ? [{
      key: 'admin',
      icon: <SettingOutlined />,
      label: <Link to="/admin">Quản trị hệ thống</Link>,
    }] : []),
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      onClick: handleLogout,
      danger: true,
    },
  ];

  // Role badge color
  const roleBadge = user?.role === 'admin'
    ? { bg: '#fef2f2', text: '#dc2626', label: 'Admin' }
    : { bg: '#eff6ff', text: '#2563eb', label: 'User' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f1f5f9' }}>
      {/* ── Top Navigation Bar ── */}
      <header style={{
        background: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)',
        height: 52,
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 2px 12px rgba(0,0,0,0.25)',
        gap: 0,
        flexShrink: 0,
      }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginRight: 24, flexShrink: 0 }}>
          <div style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: 'rgba(255,255,255,0.15)',
            border: '1.5px solid rgba(255,255,255,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(4px)',
          }}>
            <SafetyOutlined style={{ color: '#fff', fontSize: 16 }} />
          </div>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 15, letterSpacing: 0.3 }}>CheckBank</div>
            <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 10, letterSpacing: 0.5 }}>QUẢN LÝ DƯ NỢ</div>
          </div>
        </Link>

        {/* Divider */}
        <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.2)', marginRight: 16, flexShrink: 0 }} />

        {/* Nav tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', height: '100%', flex: 1 }}>
          {NAV_ITEMS.map(item => {
            const isActive = activeKey === item.key;
            return (
              <Link
                key={item.key}
                to={item.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '0 16px',
                  height: 52,
                  color: isActive ? '#fff' : 'rgba(255,255,255,0.65)',
                  fontWeight: isActive ? 600 : 400,
                  fontSize: 13.5,
                  borderBottom: isActive ? '3px solid rgba(255,255,255,0.9)' : '3px solid transparent',
                  borderTop: '3px solid transparent',
                  transition: 'all 0.15s',
                  whiteSpace: 'nowrap',
                  textDecoration: 'none',
                  letterSpacing: 0.1,
                }}
              >
                <span style={{ fontSize: 14, opacity: isActive ? 1 : 0.75 }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Search */}
        <Input
          prefix={<SearchOutlined style={{ color: 'rgba(255,255,255,0.5)' }} />}
          placeholder="Tìm kiếm..."
          size="small"
          style={{
            width: 180,
            background: 'rgba(255,255,255,0.12)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 20,
            color: '#fff',
            marginRight: 12,
          }}
          styles={{ input: { background: 'transparent', color: '#fff' } }}
        />

        {/* Right actions */}
        <Space size={4}>
          <Badge count={3} size="small" offset={[-3, 3]}>
            <button style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'rgba(255,255,255,0.75)',
              width: 34, height: 34, borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16,
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              <BellOutlined />
            </button>
          </Badge>

          <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
            <button style={{
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 24,
              cursor: 'pointer',
              padding: '3px 10px 3px 4px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              transition: 'background 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.18)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            >
              <Avatar
                size={26}
                style={{
                  background: 'linear-gradient(135deg, #60a5fa, #2563eb)',
                  fontSize: 11,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
                icon={<UserOutlined />}
              />
              <div style={{ textAlign: 'left' }}>
                <div style={{ color: '#fff', fontSize: 12, fontWeight: 600, lineHeight: 1.2 }}>
                  {user?.fullName?.split(' ').pop()}
                </div>
                <div style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: roleBadge.text,
                  background: roleBadge.bg,
                  padding: '0 5px',
                  borderRadius: 4,
                  lineHeight: 1.6,
                  display: 'inline-block',
                }}>
                  {roleBadge.label}
                </div>
              </div>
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
