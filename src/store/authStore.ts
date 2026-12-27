export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  avatar: string;
  role: 'user' | 'admin';
}

// Mock users for offline/demo mode
const MOCK_USERS: Array<User & { password: string }> = [
  {
    id: 'u1',
    username: 'demo',
    password: 'demo123',
    fullName: 'Nguyễn Văn Demo',
    email: 'demo@checkbank.vn',
    avatar: 'ND',
    role: 'user',
  },
  {
    id: 'u2',
    username: 'admin',
    password: 'admin123',
    fullName: 'Admin CheckBank',
    email: 'admin@checkbank.vn',
    avatar: 'AD',
    role: 'admin',
  },
];

const AUTH_KEY = 'cb_auth_user';

export const getStoredUser = (): User | null => {
  try {
    const raw = sessionStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
};

export const login = (
  username: string,
  password: string,
): { success: true; user: User } | { success: false; message: string } => {
  const found = MOCK_USERS.find(
    (u) => u.username === username && u.password === password,
  );
  if (!found) {
    return { success: false, message: 'Tên đăng nhập hoặc mật khẩu không đúng' };
  }
  const { password: _pw, ...user } = found;
  void _pw;
  sessionStorage.setItem(AUTH_KEY, JSON.stringify(user));
  return { success: true, user };
};

export const logout = () => {
  sessionStorage.removeItem(AUTH_KEY);
};
