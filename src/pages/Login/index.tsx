import { useState } from 'react';
import { Form, Input, Button, Typography, message, Checkbox } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../context/AuthContext';

const { Text, Title } = Typography;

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
      background: '#f8fafc',
    }}>
      {/* Left - Branding */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 48,
        position: 'relative',
        overflow: 'hidden',
      }}
      className="login-brand"
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}>
            <span style={{ color: '#fff', fontWeight: 700, fontSize: 24 }}>CB</span>
          </div>
          <Title level={2} style={{ color: '#fff', marginBottom: 16 }}>
            CheckBank
          </Title>
          <Text style={{ color: '#94a3b8', fontSize: 16, display: 'block', maxWidth: 320 }}>
            Hệ thống quản lý đối soát dư nợ chuyên nghiệp, an toàn và hiệu quả.
          </Text>
        </div>
        
        {/* Background decoration */}
        <div style={{
          position: 'absolute',
          right: -100,
          bottom: -100,
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'rgba(59, 130, 246, 0.1)',
        }} />
        <div style={{
          position: 'absolute',
          right: 50,
          bottom: 50,
          width: 200,
          height: 200,
          borderRadius: '50%',
          background: 'rgba(59, 130, 246, 0.05)',
        }} />
      </div>

      {/* Right - Form */}
      <div style={{
        width: 480,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 48,
        background: '#fff',
      }}
      className="login-form-container"
      >
        <div style={{ maxWidth: 360, width: '100%', margin: '0 auto' }}>
          <Title level={3} style={{ marginBottom: 8 }}>Đăng nhập</Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 32 }}>
            Vui lòng đăng nhập để tiếp tục
          </Text>

          <Form
            name="login"
            onFinish={onFinish}
            autoComplete="off"
            layout="vertical"
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]}
            >
              <Input 
                prefix={<UserOutlined style={{ color: '#94a3b8' }} />}
                placeholder="Tên đăng nhập"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu' }]}
            >
              <Input.Password 
                prefix={<LockOutlined style={{ color: '#94a3b8' }} />}
                placeholder="Mật khẩu"
              />
            </Form.Item>

            <Form.Item>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Checkbox>Ghi nhớ đăng nhập</Checkbox>
                <a style={{ color: '#2563eb' }}>Quên mật khẩu?</a>
              </div>
            </Form.Item>

            <Form.Item>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading} 
                block
                style={{ height: 44, fontWeight: 500 }}
              >
                Đăng nhập
              </Button>
            </Form.Item>
          </Form>

          <div style={{
            marginTop: 24,
            padding: 16,
            background: '#f1f5f9',
            borderRadius: 8,
          }}>
            <Text style={{ fontSize: 13, color: '#64748b' }}>
              <strong>Demo:</strong> demo / demo123<br />
              <strong>Admin:</strong> admin / admin123
            </Text>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .login-brand { display: none !important; }
          .login-form-container { width: 100% !important; }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
