import { Typography, Card } from 'antd';
import { DashboardOutlined } from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text } = Typography;

const AdminDashboard = () => {
  const { user } = useAuthContext();

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '40px 0' }}>
      <Card
        style={{
          background: 'rgba(24,34,48,0.6)',
          border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 16,
          textAlign: 'center',
        }}
      >
        <DashboardOutlined style={{ fontSize: 48, color: '#ef4444', marginBottom: 16 }} />
        <Title level={3} style={{ color: '#e8edf5', marginBottom: 8 }}>
          Admin Dashboard
        </Title>
        <Text style={{ color: '#7a8fa6', fontSize: 14 }}>
          Chào mừng Admin <strong style={{ color: '#ef4444' }}>{user?.fullName}</strong>
        </Text>
      </Card>
    </div>
  );
};

export default AdminDashboard;
