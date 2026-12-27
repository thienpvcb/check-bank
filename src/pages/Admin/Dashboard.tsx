import { Card, Typography, Row, Col, Space, Tag } from 'antd';
import { 
  UserOutlined, 
  CheckCircleOutlined, 
  DatabaseOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';

const { Text, Title } = Typography;

const StatCard = ({ 
  title, 
  value, 
  icon, 
  color, 
  trend 
}: { 
  title: string; 
  value: string | number; 
  icon: React.ReactNode; 
  color: string;
  trend?: string;
}) => (
  <Card className="stat-card">
    <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
      <div>
        <Text type="secondary" style={{ fontSize: 13 }}>{title}</Text>
        <Title level={3} style={{ margin: '4px 0 0' }}>{value}</Title>
        {trend && (
          <Space size={4} style={{ marginTop: 4 }}>
            <ArrowUpOutlined style={{ color: '#16a34a', fontSize: 12 }} />
            <Text style={{ color: '#16a34a', fontSize: 12 }}>{trend}</Text>
          </Space>
        )}
      </div>
      <div style={{
        width: 48,
        height: 48,
        borderRadius: 12,
        background: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.9,
      }}>
        {icon}
      </div>
    </Space>
  </Card>
);

const AdminDashboard = () => {
  const { user } = useAuthContext();

  return (
    <div>
      <div className="page-header">
        <Title level={3} style={{ marginBottom: 4 }}>Dashboard</Title>
        <Text type="secondary">Tổng quan hệ thống</Text>
      </div>

      {/* Stats */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <StatCard
            title="Tổng users"
            value={2}
            icon={<UserOutlined style={{ color: '#fff', fontSize: 20 }} />}
            color="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
            trend="+12%"
          />
        </Col>
        <Col xs={12} sm={6}>
          <StatCard
            title="Đang hoạt động"
            value={2}
            icon={<CheckCircleOutlined style={{ color: '#fff', fontSize: 20 }} />}
            color="linear-gradient(135deg, #22c55e 0%, #16a34a 100%)"
          />
        </Col>
        <Col xs={12} sm={6}>
          <StatCard
            title="Hệ thống"
            value="OK"
            icon={<DatabaseOutlined style={{ color: '#fff', fontSize: 20 }} />}
            color="linear-gradient(135deg, #a855f7 0%, #9333ea 100%)"
          />
        </Col>
        <Col xs={12} sm={6}>
          <StatCard
            title="Uptime"
            value="99.9%"
            icon={<ClockCircleOutlined style={{ color: '#fff', fontSize: 20 }} />}
            color="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          />
        </Col>
      </Row>

      {/* Admin Info */}
      <Card>
        <Space align="start" size={16}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <UserOutlined style={{ color: '#fff', fontSize: 20 }} />
          </div>
          <div style={{ flex: 1 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>Thông tin Admin</Text>
            <Title level={5} style={{ margin: '4px 0 12px' }}>{user?.fullName}</Title>
            
            <Space direction="vertical" size={8}>
              <Space>
                <Text type="secondary">Username:</Text>
                <Text strong>{user?.username}</Text>
              </Space>
              <Space>
                <Text type="secondary">Email:</Text>
                <Text>{user?.email || '—'}</Text>
              </Space>
              <Space>
                <Text type="secondary">Vai trò:</Text>
                <Tag color="red">Administrator</Tag>
              </Space>
              <Space>
                <Text type="secondary">Hệ thống:</Text>
                <Tag icon={<CheckCircleOutlined />} color="success">Hoạt động bình thường</Tag>
              </Space>
            </Space>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default AdminDashboard;
