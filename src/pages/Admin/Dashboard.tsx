import { Card, Typography, Descriptions, Tag, Space, Statistic, Row, Col } from 'antd';
import { UserOutlined, CheckCircleOutlined, DatabaseOutlined } from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text } = Typography;

const AdminDashboard = () => {
  const { user } = useAuthContext();

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 4 }}>Admin Dashboard</Title>
        <Text type="secondary">Quản lý hệ thống CheckBank</Text>
      </div>

      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Tổng người dùng"
                value={2}
                prefix={<UserOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Đang hoạt động"
                value={2}
                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card size="small">
              <Statistic
                title="Hệ thống"
                value="OK"
                prefix={<DatabaseOutlined style={{ color: '#1890ff' }} />}
              />
            </Card>
          </Col>
        </Row>

        <Card title="Thông tin Admin" size="small">
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label="Họ tên">{user?.fullName}</Descriptions.Item>
            <Descriptions.Item label="Username">{user?.username}</Descriptions.Item>
            <Descriptions.Item label="Email">{user?.email || '—'}</Descriptions.Item>
            <Descriptions.Item label="Vai trò">
              <Tag color="red">Quản trị viên</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái hệ thống">
              <Tag icon={<CheckCircleOutlined />} color="success">Hoạt động bình thường</Tag>
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </Space>
    </div>
  );
};

export default AdminDashboard;
