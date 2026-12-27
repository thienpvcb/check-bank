import { Card, Typography, Tag, Space, Row, Col, Grid } from 'antd';
import { 
  CheckCircleOutlined, 
  BookOutlined,
  AuditOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

const HomePage = () => {
  const { user } = useAuthContext();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  return (
    <div>
      {/* Welcome section */}
      <div style={{ marginBottom: isMobile ? 16 : 24 }}>
        <Title level={4} style={{ marginBottom: 4, color: '#e6edf3', fontSize: isMobile ? 18 : 20 }}>
          👋 Welcome, {user?.fullName?.split(' ').pop()}
        </Title>
        <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>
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
            styles={{ 
              header: { borderBottom: '1px solid #30363d' },
              body: { padding: isMobile ? 16 : 24 },
            }}
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>Username</Text>
                <Text code>{user?.username}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>Full name</Text>
                <Text style={{ fontSize: isMobile ? 12 : 14 }}>{user?.fullName}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>Email</Text>
                <Text style={{ fontSize: isMobile ? 12 : 14 }}>{user?.email || '—'}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>Role</Text>
                <Tag color={user?.role === 'admin' ? 'red' : 'blue'} style={{ margin: 0 }}>
                  {user?.role}
                </Tag>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>Status</Text>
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
            styles={{ 
              header: { borderBottom: '1px solid #30363d' },
              body: { padding: isMobile ? 12 : 24 },
            }}
          >
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Link to="/debt">
                <div style={{
                  padding: isMobile ? '10px 12px' : '12px 16px',
                  background: '#21262d',
                  borderRadius: 6,
                  border: '1px solid #30363d',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}>
                  <div>
                    <Text strong style={{ color: '#e6edf3', fontSize: isMobile ? 13 : 14 }}>
                      Đối soát dư nợ
                    </Text>
                    <Paragraph style={{ color: '#8b949e', margin: 0, fontSize: isMobile ? 11 : 12 }}>
                      Xem và xử lý các giao dịch
                    </Paragraph>
                  </div>
                  <RightOutlined style={{ color: '#8b949e' }} />
                </div>
              </Link>

              {user?.role === 'admin' && (
                <Link to="/admin">
                  <div style={{
                    padding: isMobile ? '10px 12px' : '12px 16px',
                    background: '#21262d',
                    borderRadius: 6,
                    border: '1px solid #30363d',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}>
                    <div>
                      <Text strong style={{ color: '#e6edf3', fontSize: isMobile ? 13 : 14 }}>
                        Admin Dashboard
                      </Text>
                      <Paragraph style={{ color: '#8b949e', margin: 0, fontSize: isMobile ? 11 : 12 }}>
                        Quản lý hệ thống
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
