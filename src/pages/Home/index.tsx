import { Card, Typography, Tag, Row, Col, Space, Button } from 'antd';
import { 
  CheckCircleOutlined, 
  ArrowRightOutlined,
  AuditOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const { Text, Title } = Typography;

const HomePage = () => {
  const { user } = useAuthContext();

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <Title level={3} style={{ marginBottom: 4 }}>
          Xin chào, {user?.fullName?.split(' ').pop()} 👋
        </Title>
        <Text type="secondary">Chào mừng bạn quay trở lại CheckBank</Text>
      </div>

      <Row gutter={[24, 24]}>
        {/* Profile Card */}
        <Col xs={24} lg={12}>
          <Card>
            <Space align="start" size={16}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <UserOutlined style={{ color: '#fff', fontSize: 20 }} />
              </div>
              <div style={{ flex: 1 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>Thông tin tài khoản</Text>
                <Title level={5} style={{ margin: '4px 0 12px' }}>{user?.fullName}</Title>
                
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text type="secondary">Username</Text>
                    <Text strong>{user?.username}</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text type="secondary">Email</Text>
                    <Text>{user?.email || '—'}</Text>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text type="secondary">Vai trò</Text>
                    <Tag color={user?.role === 'admin' ? 'red' : 'blue'}>
                      {user?.role === 'admin' ? 'Admin' : 'User'}
                    </Tag>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text type="secondary">Trạng thái</Text>
                    <Tag icon={<CheckCircleOutlined />} color="success">Hoạt động</Tag>
                  </div>
                </Space>
              </div>
            </Space>
          </Card>
        </Col>

        {/* Quick Actions */}
        <Col xs={24} lg={12}>
          <Card>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 16 }}>
              Truy cập nhanh
            </Text>
            
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <Link to="/debt" style={{ display: 'block' }}>
                <div style={{
                  padding: 16,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#3b82f6';
                  e.currentTarget.style.background = '#f8fafc';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.background = 'transparent';
                }}
                >
                  <Space>
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: 8,
                      background: '#eff6ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <AuditOutlined style={{ color: '#3b82f6', fontSize: 18 }} />
                    </div>
                    <div>
                      <Text strong>Đối soát dư nợ</Text>
                      <div style={{ color: '#64748b', fontSize: 13 }}>Xem danh sách giao dịch</div>
                    </div>
                  </Space>
                  <ArrowRightOutlined style={{ color: '#94a3b8' }} />
                </div>
              </Link>

              {user?.role === 'admin' && (
                <Link to="/admin" style={{ display: 'block' }}>
                  <div style={{
                    padding: 16,
                    borderRadius: 8,
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}>
                    <Space>
                      <div style={{
                        width: 40,
                        height: 40,
                        borderRadius: 8,
                        background: '#fee2e2',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                        <SettingOutlined style={{ color: '#dc2626', fontSize: 18 }} />
                      </div>
                      <div>
                        <Text strong style={{ color: '#dc2626' }}>Quản trị hệ thống</Text>
                        <div style={{ color: '#64748b', fontSize: 13 }}>CRUD dữ liệu (Admin)</div>
                      </div>
                    </Space>
                    <ArrowRightOutlined style={{ color: '#dc2626' }} />
                  </div>
                </Link>
              )}
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
