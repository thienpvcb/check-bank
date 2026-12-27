import { Card, Typography, Tag, Row, Col, Descriptions } from 'antd';
import { 
  CheckCircleOutlined, 
  UserOutlined,
  AuditOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { useAuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const { Text } = Typography;

const HomePage = () => {
  const { user } = useAuthContext();

  return (
    <div>
      <Row gutter={[8, 8]}>
        {/* Profile Card */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ fontSize: 13 }}>
                <UserOutlined style={{ marginRight: 8 }} />
                Thông tin tài khoản
              </span>
            }
            size="small"
          >
            <Descriptions column={1} size="small" labelStyle={{ width: 100, fontSize: 12 }} contentStyle={{ fontSize: 12 }}>
              <Descriptions.Item label="Username">
                <Text code style={{ fontSize: 12 }}>{user?.username}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Họ tên">{user?.fullName}</Descriptions.Item>
              <Descriptions.Item label="Email">{user?.email || '—'}</Descriptions.Item>
              <Descriptions.Item label="Vai trò">
                <Tag color={user?.role === 'admin' ? 'red' : 'blue'} style={{ fontSize: 11 }}>
                  {user?.role === 'admin' ? 'Quản trị viên' : 'Người dùng'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag icon={<CheckCircleOutlined />} color="success" style={{ fontSize: 11 }}>
                  Hoạt động
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Quick Actions */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span style={{ fontSize: 13 }}>
                <AuditOutlined style={{ marginRight: 8 }} />
                Chức năng
              </span>
            }
            size="small"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link to="/debt">
                <div style={{
                  padding: '8px 12px',
                  background: '#fafafa',
                  border: '1px solid #d9d9d9',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}>
                  <div>
                    <Text strong style={{ fontSize: 12 }}>Đối soát dư nợ</Text>
                    <div style={{ fontSize: 11, color: '#888' }}>Xem danh sách giao dịch</div>
                  </div>
                  <RightOutlined style={{ color: '#999' }} />
                </div>
              </Link>

              {user?.role === 'admin' && (
                <Link to="/admin">
                  <div style={{
                    padding: '8px 12px',
                    background: '#fff7e6',
                    border: '1px solid #ffd591',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}>
                    <div>
                      <Text strong style={{ fontSize: 12, color: '#d46b08' }}>Quản trị hệ thống</Text>
                      <div style={{ fontSize: 11, color: '#888' }}>CRUD dữ liệu (Admin only)</div>
                    </div>
                    <RightOutlined style={{ color: '#d46b08' }} />
                  </div>
                </Link>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
