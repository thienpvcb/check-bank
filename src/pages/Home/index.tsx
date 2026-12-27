import { Card, Typography, Descriptions, Tag, Space, Button } from 'antd';
import { SettingOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const { Title, Text } = Typography;

const HomePage = () => {
  const { user } = useAuthContext();

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 4 }}>Trang chủ</Title>
        <Text type="secondary">Chào mừng bạn đến với hệ thống CheckBank</Text>
      </div>

      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Card title="Thông tin tài khoản" size="small">
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label="Họ tên">{user?.fullName}</Descriptions.Item>
            <Descriptions.Item label="Username">{user?.username}</Descriptions.Item>
            <Descriptions.Item label="Email">{user?.email || '—'}</Descriptions.Item>
            <Descriptions.Item label="Vai trò">
              <Tag color={user?.role === 'admin' ? 'red' : 'blue'}>
                {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag icon={<CheckCircleOutlined />} color="success">Hoạt động</Tag>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {user?.role === 'admin' && (
          <Card title="Quản trị" size="small">
            <Space>
              <Link to="/admin">
                <Button type="primary" icon={<SettingOutlined />}>
                  Vào trang quản trị
                </Button>
              </Link>
            </Space>
          </Card>
        )}
      </Space>
    </div>
  );
};

export default HomePage;
