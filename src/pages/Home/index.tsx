import { Typography, Card } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text } = Typography;

const HomePage = () => {
  const { user } = useAuthContext();

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '40px 0' }}>
      <Card
        style={{
          background: 'rgba(24,34,48,0.6)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16,
          textAlign: 'center',
        }}
      >
        <HomeOutlined style={{ fontSize: 48, color: '#4f8ef7', marginBottom: 16 }} />
        <Title level={3} style={{ color: '#e8edf5', marginBottom: 8 }}>
          Chào mừng, {user?.fullName}!
        </Title>
        <Text style={{ color: '#7a8fa6', fontSize: 14 }}>
          Bạn đã đăng nhập thành công với vai trò: <strong style={{ color: '#4f8ef7' }}>{user?.role}</strong>
        </Text>
      </Card>
    </div>
  );
};

export default HomePage;
