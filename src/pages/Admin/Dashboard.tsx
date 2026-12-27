import { Card, Typography, Tag, Statistic, Row, Col, Descriptions } from 'antd';
import { 
  UserOutlined, 
  CheckCircleOutlined, 
  DatabaseOutlined,
  ClockCircleOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';

const { Text } = Typography;

const AdminDashboard = () => {
  const { user } = useAuthContext();

  return (
    <div>
      {/* Stats */}
      <Row gutter={[8, 8]} style={{ marginBottom: 8 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ fontSize: 11 }}>Tổng users</Text>}
              value={2}
              prefix={<UserOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ fontSize: 18 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ fontSize: 11 }}>Đang hoạt động</Text>}
              value={2}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ fontSize: 18 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ fontSize: 11 }}>Hệ thống</Text>}
              value="OK"
              prefix={<DatabaseOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ fontSize: 18 }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title={<Text style={{ fontSize: 11 }}>Uptime</Text>}
              value="99.9%"
              prefix={<ClockCircleOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ fontSize: 18 }}
            />
          </Card>
        </Col>
      </Row>

      {/* Admin Info */}
      <Card
        title={
          <span style={{ fontSize: 13 }}>
            <DashboardOutlined style={{ marginRight: 8 }} />
            Thông tin Admin
          </span>
        }
        size="small"
      >
        <Descriptions column={1} size="small" labelStyle={{ width: 120, fontSize: 12 }} contentStyle={{ fontSize: 12 }}>
          <Descriptions.Item label="Username">
            <Text code style={{ fontSize: 12 }}>{user?.username}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="Họ tên">{user?.fullName}</Descriptions.Item>
          <Descriptions.Item label="Email">{user?.email || '—'}</Descriptions.Item>
          <Descriptions.Item label="Vai trò">
            <Tag color="red" style={{ fontSize: 11 }}>Quản trị viên</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Hệ thống">
            <Tag icon={<CheckCircleOutlined />} color="success" style={{ fontSize: 11 }}>
              Hoạt động bình thường
            </Tag>
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
};

export default AdminDashboard;
