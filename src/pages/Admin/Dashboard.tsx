import { Card, Typography, Tag, Space, Statistic, Row, Col } from 'antd';
import { 
  UserOutlined, 
  CheckCircleOutlined, 
  DatabaseOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text } = Typography;

const AdminDashboard = () => {
  const { user } = useAuthContext();

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 4, color: '#e6edf3' }}>
          Dashboard
        </Title>
        <Text style={{ color: '#8b949e' }}>
          System overview and management
        </Text>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ color: '#8b949e' }}>Total users</Text>}
              value={2}
              prefix={<UserOutlined style={{ color: '#58a6ff' }} />}
              valueStyle={{ color: '#e6edf3' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ color: '#8b949e' }}>Active</Text>}
              value={2}
              prefix={<CheckCircleOutlined style={{ color: '#3fb950' }} />}
              valueStyle={{ color: '#e6edf3' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ color: '#8b949e' }}>System</Text>}
              value="OK"
              prefix={<DatabaseOutlined style={{ color: '#3fb950' }} />}
              valueStyle={{ color: '#e6edf3', fontSize: 24 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ color: '#8b949e' }}>Uptime</Text>}
              value="99.9%"
              prefix={<ClockCircleOutlined style={{ color: '#a371f7' }} />}
              valueStyle={{ color: '#e6edf3', fontSize: 24 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Admin Info */}
      <Card
        title="Admin Information"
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
            <Tag color="red" style={{ margin: 0 }}>Administrator</Tag>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Text style={{ color: '#8b949e' }}>System status</Text>
            <Tag icon={<CheckCircleOutlined />} color="success" style={{ margin: 0 }}>
              All systems operational
            </Tag>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default AdminDashboard;
