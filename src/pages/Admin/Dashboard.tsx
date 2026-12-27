import { Card, Typography, Tag, Space, Statistic, Row, Col, Grid } from 'antd';
import { 
  UserOutlined, 
  CheckCircleOutlined, 
  DatabaseOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

const AdminDashboard = () => {
  const { user } = useAuthContext();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  return (
    <div>
      <div style={{ marginBottom: isMobile ? 16 : 24 }}>
        <Title level={4} style={{ marginBottom: 4, color: '#e6edf3', fontSize: isMobile ? 18 : 20 }}>
          Dashboard
        </Title>
        <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>
          System overview and management
        </Text>
      </div>

      {/* Stats */}
      <Row gutter={[12, 12]} style={{ marginBottom: isMobile ? 16 : 24 }}>
        <Col xs={12} sm={6}>
          <Card size="small" styles={{ body: { padding: isMobile ? 12 : 24 } }}>
            <Statistic
              title={<Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>Total users</Text>}
              value={2}
              prefix={<UserOutlined style={{ color: '#58a6ff' }} />}
              valueStyle={{ color: '#e6edf3', fontSize: isMobile ? 20 : 24 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" styles={{ body: { padding: isMobile ? 12 : 24 } }}>
            <Statistic
              title={<Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>Active</Text>}
              value={2}
              prefix={<CheckCircleOutlined style={{ color: '#3fb950' }} />}
              valueStyle={{ color: '#e6edf3', fontSize: isMobile ? 20 : 24 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" styles={{ body: { padding: isMobile ? 12 : 24 } }}>
            <Statistic
              title={<Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>System</Text>}
              value="OK"
              prefix={<DatabaseOutlined style={{ color: '#3fb950' }} />}
              valueStyle={{ color: '#e6edf3', fontSize: isMobile ? 18 : 24 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small" styles={{ body: { padding: isMobile ? 12 : 24 } }}>
            <Statistic
              title={<Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>Uptime</Text>}
              value="99.9%"
              prefix={<ClockCircleOutlined style={{ color: '#a371f7' }} />}
              valueStyle={{ color: '#e6edf3', fontSize: isMobile ? 18 : 24 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Admin Info */}
      <Card
        title="Admin Information"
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
            <Tag color="red" style={{ margin: 0 }}>Administrator</Tag>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>System status</Text>
            <Tag icon={<CheckCircleOutlined />} color="success" style={{ margin: 0 }}>
              Operational
            </Tag>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default AdminDashboard;
