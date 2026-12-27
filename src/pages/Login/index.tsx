import { useState } from 'react';
import { Form, Input, Button, Typography, message, Card } from 'antd';
import { UserOutlined, LockOutlined, BankOutlined } from '@ant-design/icons';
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
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: 16,
    }}>
      <Card
        style={{
          width: 320,
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
        }}
        styles={{
          header: {
            background: 'linear-gradient(to bottom, #f0f0f0 0%, #e0e0e0 100%)',
            borderBottom: '1px solid #d9d9d9',
            padding: '8px 16px',
            textAlign: 'center',
          },
          body: { padding: 16 },
        }}
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <BankOutlined style={{ fontSize: 20, color: '#1890ff' }} />
            <span style={{ fontSize: 14, fontWeight: 600 }}>CheckBank - Đăng nhập</span>
          </div>
        }
      >
        <Form
          name="login"
          onFinish={onFinish}
          autoComplete="off"
          layout="vertical"
          size="small"
        >
          <Form.Item
            label={<span style={{ fontSize: 12 }}>Tên đăng nhập</span>}
            name="username"
            rules={[{ required: true, message: 'Bắt buộc' }]}
          >
            <Input 
              prefix={<UserOutlined style={{ color: '#999' }} />}
              placeholder="Nhập username"
            />
          </Form.Item>

          <Form.Item
            label={<span style={{ fontSize: 12 }}>Mật khẩu</span>}
            name="password"
            rules={[{ required: true, message: 'Bắt buộc' }]}
          >
            <Input.Password 
              prefix={<LockOutlined style={{ color: '#999' }} />}
              placeholder="Nhập password"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 8 }}>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading} 
              block
              style={{ fontWeight: 500 }}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <div style={{
          marginTop: 8,
          padding: 8,
          background: '#fffbe6',
          border: '1px solid #ffe58f',
          fontSize: 11,
          textAlign: 'center',
        }}>
          <div><Text strong>Demo:</Text> demo / demo123</div>
          <div><Text strong>Admin:</Text> admin / admin123</div>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
