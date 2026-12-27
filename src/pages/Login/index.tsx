import { useState } from 'react';
import { Form, Input, Button, Typography, message, Divider, Space, Grid } from 'antd';
import { GithubOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text, Link } = Typography;
const { useBreakpoint } = Grid;

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const screens = useBreakpoint();
  const isMobile = !screens.sm;

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.username, values.password);
      message.success('Đăng nhập thành công');
      navigate('/');
    } catch {
      message.error('Sai tên đăng nhập hoặc mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0d1117',
      padding: isMobile ? 16 : 24,
    }}>
      {/* Logo */}
      <GithubOutlined style={{ fontSize: isMobile ? 40 : 48, color: '#e6edf3', marginBottom: 24 }} />
      
      <Title level={4} style={{ 
        color: '#e6edf3', 
        marginBottom: 24, 
        fontWeight: 300,
        fontSize: isMobile ? 18 : 20,
        textAlign: 'center',
      }}>
        Sign in to CheckBank
      </Title>

      {/* Login Box */}
      <div style={{
        width: '100%',
        maxWidth: 308,
        padding: 16,
        background: '#161b22',
        border: '1px solid #30363d',
        borderRadius: 6,
      }}>
        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          requiredMark={false}
        >
          <Form.Item
            label={<span style={{ color: '#e6edf3', fontWeight: 500 }}>Username</span>}
            name="username"
            rules={[{ required: true, message: 'Vui lòng nhập username' }]}
          >
            <Input 
              size={isMobile ? 'middle' : 'large'}
              style={{ 
                background: '#0d1117', 
                borderColor: '#30363d',
                color: '#e6edf3',
              }} 
            />
          </Form.Item>

          <Form.Item
            label={
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <span style={{ color: '#e6edf3', fontWeight: 500 }}>Password</span>
                <Link style={{ fontSize: 12 }}>Forgot password?</Link>
              </div>
            }
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập password' }]}
          >
            <Input.Password 
              size={isMobile ? 'middle' : 'large'}
              style={{ 
                background: '#0d1117', 
                borderColor: '#30363d',
                color: '#e6edf3',
              }} 
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading} 
              block
              size={isMobile ? 'middle' : 'large'}
              style={{
                background: '#238636',
                borderColor: '#238636',
                fontWeight: 500,
              }}
            >
              Sign in
            </Button>
          </Form.Item>
        </Form>
      </div>

      {/* Demo credentials */}
      <div style={{
        width: '100%',
        maxWidth: 308,
        marginTop: 16,
        padding: 16,
        background: 'transparent',
        border: '1px solid #30363d',
        borderRadius: 6,
        textAlign: 'center',
      }}>
        <Text style={{ color: '#8b949e', fontSize: isMobile ? 11 : 13 }}>
          Demo:{' '}
          <Text code style={{ background: '#21262d', color: '#e6edf3' }}>demo / demo123</Text>
        </Text>
        <Divider style={{ margin: '8px 0', borderColor: '#30363d' }} />
        <Text style={{ color: '#8b949e', fontSize: isMobile ? 11 : 13 }}>
          Admin:{' '}
          <Text code style={{ background: '#21262d', color: '#e6edf3' }}>admin / admin123</Text>
        </Text>
      </div>

      {/* Footer */}
      <div style={{ marginTop: isMobile ? 24 : 40 }}>
        <Space split={<Text style={{ color: '#30363d' }}>·</Text>} size={isMobile ? 'small' : 'middle'}>
          <Link style={{ fontSize: isMobile ? 10 : 12 }}>Terms</Link>
          <Link style={{ fontSize: isMobile ? 10 : 12 }}>Privacy</Link>
          <Link style={{ fontSize: isMobile ? 10 : 12 }}>Security</Link>
        </Space>
      </div>
    </div>
  );
};

export default LoginPage;
