import { Card, Typography, Tag, Space, Row, Col } from 'antd';
import { 
  CheckCircleOutlined, 
  BookOutlined,
  AuditOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;

const HomePage = () => {
  const { user } = useAuthContext();

  return (
    <div>
      {/* Welcome section */}
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 4, color: '#e6edf3' }}>
          👋 Welcome back, {user?.fullName?.split(' ').pop()}
        </Title>
        <Text style={{ color: '#8b949e' }}>
          Here's what's happening with your account
        </Text>
      </div>

      <Row gutter={[16, 16]}>
        {/* Profile Card */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <BookOutlined />
                <span>Profile</span>
              </Space>
            }
            style={{ height: '100%' }}
            styles={{ header: { borderBottom: '1px solid #30363d' } }}
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e' }}>Username</Text>
                <Text code>{user?.username}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e' }}>Full name</Text>
                <Text>{user?.fullName}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e' }}>Email</Text>
                <Text>{user?.email || '—'}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e' }}>Role</Text>
                <Tag color={user?.role === 'admin' ? 'red' : 'blue'} style={{ margin: 0 }}>
                  {user?.role}
                </Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e' }}>Status</Text>
                <Tag icon={<CheckCircleOutlined />} color="success" style={{ margin: 0 }}>
                  Active
                </Tag>
              </div>
            </Space>
          </Card>
        </Col>

        {/* Quick Actions */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <AuditOutlined />
                <span>Quick actions</span>
              </Space>
            }
            style={{ height: '100%' }}
            styles={{ header: { borderBottom: '1px solid #30363d' } }}
          >
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Link to="/debt">
                <div style={{
                  padding: '12px 16px',
                  background: '#21262d',
                  borderRadius: 6,
                  border: '1px solid #30363d',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}>
                  <div>
                    <Text strong style={{ color: '#e6edf3' }}>Đối soát dư nợ</Text>
                    <Paragraph style={{ color: '#8b949e', margin: 0, fontSize: 12 }}>
                      Xem và xử lý các giao dịch dư nợ
                    </Paragraph>
                  </div>
                  <RightOutlined style={{ color: '#8b949e' }} />
                </div>
              </Link>

              {user?.role === 'admin' && (
                <Link to="/admin">
                  <div style={{
                    padding: '12px 16px',
                    background: '#21262d',
                    borderRadius: 6,
                    border: '1px solid #30363d',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s',
                  }}>
                    <div>
                      <Text strong style={{ color: '#e6edf3' }}>Admin Dashboard</Text>
                      <Paragraph style={{ color: '#8b949e', margin: 0, fontSize: 12 }}>
                        Quản lý hệ thống và người dùng
                      </Paragraph>
                    </div>
                    <RightOutlined style={{ color: '#8b949e' }} />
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
