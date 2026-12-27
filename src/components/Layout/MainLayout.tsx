import { useState, useEffect } from 'react';
import { Layout, Menu, Button, Dropdown, Space, Typography, Drawer } from 'antd';
import {
  HomeOutlined,
  LogoutOutlined,
  SettingOutlined,
  MenuOutlined,
  AuditOutlined,
  UserOutlined,
  BankOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout = ({ children }: MainLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { 
      key: '/', 
      icon: <HomeOutlined />, 
      label: <Link to="/">Trang chủ</Link>,
    },
    { 
      key: '/debt', 
      icon: <AuditOutlined />, 
      label: <Link to="/debt">Đối soát dư nợ</Link>,
    },
  ];

  const userMenuItems = [
    {
      key: 'info',
      label: (
        <div style={{ padding: '4px 0', borderBottom: '1px solid #e8e8e8', marginBottom: 4 }}>
          <div style={{ fontWeight: 600 }}>{user?.fullName}</div>
          <div style={{ fontSize: 11, color: '#888' }}>{user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}</div>
        </div>
      ),
      disabled: true,
    },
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
    },
  ];

  const sidebarContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <div style={{
        height: 40,
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        borderBottom: '1px solid #e8e8e8',
        background: 'linear-gradient(to bottom, #ffffff 0%, #f8f8f8 100%)',
      }}>
        <BankOutlined style={{ fontSize: 18, color: '#1890ff', marginRight: 8 }} />
        <Text strong style={{ fontSize: 14, color: '#333' }}>CheckBank</Text>
      </div>
      
      {/* Menu */}
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        style={{ 
          flex: 1,
          borderRight: 0,
          fontSize: 13,
        }}
      />
    </div>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sider
          width={180}
          collapsedWidth={50}
          collapsed={collapsed}
          style={{
            background: '#fff',
            borderRight: '1px solid #d9d9d9',
            overflow: 'auto',
            height: '100vh',
            position: 'fixed',
            left: 0,
            top: 0,
            bottom: 0,
          }}
        >
          {sidebarContent}
        </Sider>
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={200}
          styles={{
            body: { padding: 0 },
            header: { display: 'none' },
          }}
        >
          {sidebarContent}
        </Drawer>
      )}

      <Layout style={{ marginLeft: isMobile ? 0 : (collapsed ? 50 : 180) }}>
        {/* Header - Toolbar style */}
        <Header style={{
          padding: '0 8px',
          background: 'linear-gradient(to bottom, #f8f8f8 0%, #e8e8e8 100%)',
          borderBottom: '1px solid #d9d9d9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 36,
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}>
          <Space size={4}>
            {isMobile ? (
              <Button
                size="small"
                icon={<MenuOutlined />}
                onClick={() => setDrawerOpen(true)}
                style={{ border: '1px solid #d9d9d9' }}
              />
            ) : (
              <Button
                size="small"
                onClick={() => setCollapsed(!collapsed)}
                style={{ border: '1px solid #d9d9d9', fontSize: 11 }}
              >
                {collapsed ? '»' : '«'}
              </Button>
            )}
            <Text style={{ fontSize: 12, color: '#666' }}>
              {location.pathname === '/' && 'Trang chủ'}
              {location.pathname === '/debt' && 'Đối soát dư nợ'}
            </Text>
          </Space>

          <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
            <Button size="small" style={{ border: '1px solid #d9d9d9' }}>
              <Space size={4}>
                <UserOutlined />
                <span style={{ fontSize: 12 }}>{user?.fullName?.split(' ').pop()}</span>
                <DownOutlined style={{ fontSize: 10 }} />
              </Space>
            </Button>
          </Dropdown>
        </Header>

        {/* Content */}
        <Content style={{ 
          padding: 8,
          background: '#f5f5f5',
          minHeight: 'calc(100vh - 36px - 22px)',
        }}>
          {children}
        </Content>

        {/* Status bar */}
        <div className="status-bar">
          <Space split={<span style={{ color: '#ccc' }}>|</span>} size={12}>
            <span>Đăng nhập: {user?.username}</span>
            <span>Vai trò: {user?.role === 'admin' ? 'Admin' : 'User'}</span>
            <span>{new Date().toLocaleDateString('vi-VN')}</span>
          </Space>
        </div>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
