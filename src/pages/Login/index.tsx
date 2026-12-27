import { useState } from 'react';
import { Form, Input, Button, Typography, message, Divider, Space } from 'antd';
import { GithubOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text, Link } = Typography;

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthContext();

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
      padding: 24,
    }}>
      {/* Logo */}
      <GithubOutlined style={{ fontSize: 48, color: '#e6edf3', marginBottom: 24 }} />
      
      <Title level={4} style={{ color: '#e6edf3', marginBottom: 24, fontWeight: 300 }}>
        Sign in to CheckBank
      </Title>

      {/* Login Box */}
      <div style={{
        width: 308,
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
        width: 308,
        marginTop: 16,
        padding: 16,
        background: 'transparent',
        border: '1px solid #30363d',
        borderRadius: 6,
        textAlign: 'center',
      }}>
        <Text style={{ color: '#8b949e', fontSize: 13 }}>
          Demo account:{' '}
          <Text code style={{ background: '#21262d', color: '#e6edf3' }}>demo / demo123</Text>
        </Text>
        <Divider style={{ margin: '8px 0', borderColor: '#30363d' }} />
        <Text style={{ color: '#8b949e', fontSize: 13 }}>
          Admin:{' '}
          <Text code style={{ background: '#21262d', color: '#e6edf3' }}>admin / admin123</Text>
        </Text>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 40 }}>
        <Space split={<Text style={{ color: '#30363d' }}>·</Text>}>
          <Link style={{ fontSize: 12 }}>Terms</Link>
          <Link style={{ fontSize: 12 }}>Privacy</Link>
          <Link style={{ fontSize: 12 }}>Security</Link>
          <Text style={{ color: '#8b949e', fontSize: 12 }}>Contact CheckBank</Text>
        </Space>
      </div>
    </div>
  );
};

export default LoginPage;
