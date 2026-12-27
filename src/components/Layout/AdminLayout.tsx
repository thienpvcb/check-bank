import { useState, useEffect } from 'react';
import { Layout, Menu, Dropdown, Avatar, Space, Typography, Drawer, Tag } from 'antd';
import {
  DashboardOutlined,
  LogoutOutlined,
  HomeOutlined,
  MenuOutlined,
  AuditOutlined,
  UserOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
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
    { key: '/admin', icon: <DashboardOutlined />, label: <Link to="/admin">Dashboard</Link> },
    { key: '/admin/debts', icon: <AuditOutlined />, label: <Link to="/admin/debts">Quản lý dư nợ</Link> },
    { type: 'divider' as const },
    { key: '/', icon: <HomeOutlined />, label: <Link to="/">Về trang chính</Link> },
  ];

  const userMenuItems = [
    {
      key: 'profile',
      label: (
        <div style={{ padding: '8px 0' }}>
          <div style={{ fontWeight: 600, color: '#1e293b' }}>{user?.fullName}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>Administrator</div>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      onClick: handleLogout,
      danger: true,
    },
  ];

  const sidebarContent = (
    <>
      <div style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        padding: '0 20px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}>
          <SettingOutlined style={{ color: '#fff', fontSize: 16 }} />
        </div>
        {(!collapsed || isMobile) && (
          <Text strong style={{ color: '#fff', fontSize: 16 }}>Admin</Text>
        )}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        style={{ background: 'transparent', borderRight: 0, marginTop: 8 }}
      />
    </>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {!isMobile && (
        <Sider
          width={240}
          collapsedWidth={72}
          collapsed={collapsed}
          onCollapse={setCollapsed}
          collapsible
          style={{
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

      {isMobile && (
        <Drawer
          placement="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          width={260}
          styles={{ body: { padding: 0, background: '#1e293b' }, header: { display: 'none' } }}
        >
          {sidebarContent}
        </Drawer>
      )}

      <Layout style={{ marginLeft: isMobile ? 0 : (collapsed ? 72 : 240), transition: 'margin-left 0.2s' }}>
        <Header style={{
          padding: '0 24px',
          background: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #e2e8f0',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          height: 64,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {isMobile && (
              <MenuOutlined 
                onClick={() => setDrawerOpen(true)} 
                style={{ fontSize: 20, color: '#64748b', cursor: 'pointer' }}
              />
            )}
            <Tag color="red" style={{ margin: 0 }}>Admin Panel</Tag>
          </div>

          <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar 
                size={36}
                style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}
                icon={<UserOutlined />}
              />
              {!isMobile && (
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 500, fontSize: 14, color: '#1e293b', lineHeight: 1.2 }}>
                    {user?.fullName?.split(' ').pop()}
                  </div>
                  <div style={{ fontSize: 12, color: '#dc2626', lineHeight: 1.2 }}>Admin</div>
                </div>
              )}
            </Space>
          </Dropdown>
        </Header>

        <Content style={{ padding: isMobile ? 16 : 24, minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
