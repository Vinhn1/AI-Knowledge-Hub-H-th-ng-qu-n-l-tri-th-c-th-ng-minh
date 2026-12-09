import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, Mail, Moon, Sun, User as UserIcon } from 'lucide-react';
import { authService } from '../services/authService';
import { useAppStore } from '../store/useAppStore';
import { BrandLogo } from '../components/brand/BrandLogo';
import { SealStamp } from '../components/ui/ArchivalPrimitives';

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot';
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const users = useAppStore((s) => s.users);
  const addUser = useAppStore((s) => s.addUser);
  const setAuthenticatedUser = useAppStore((s) => s.setAuthenticatedUser);
  const pushToast = useAppStore((s) => s.pushToast);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);

  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Phòng Đào tạo Đại học');
  const [email, setEmail] = useState('vinh.nc@utech.edu.vn');
  const [password, setPassword] = useState('123456');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setForgotSent(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await authService.login(email, password, users);
        setAuthenticatedUser(res.user);
        pushToast({ variant: 'success', title: `Xin chào, ${res.user.fullName}` });
        navigate('/');
      } else if (mode === 'register') {
        if (password !== confirmPassword) {
          throw new Error('Mật khẩu xác nhận không khớp.');
        }
        const res = await authService.register({ fullName, email, department, password }, users);
        addUser(res.user);
        setAuthenticatedUser(res.user);
        pushToast({ variant: 'success', title: 'Đã tạo tài khoản' });
        navigate('/');
      } else {
        const res = await authService.requestPasswordReset(email);
        setForgotSent(res.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-paper-100 dark:bg-night-950 text-ink-900 dark:text-paper-100">
      {/* Left: Form */}
      <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12 bg-paper-50 dark:bg-night-900 border-r border-paper-300 dark:border-night-800">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Đổi giao diện"
            className="p-2 rounded-md text-ink-500 hover:bg-paper-200 dark:hover:bg-night-850 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        <div className="w-full max-w-sm mx-auto my-10">
          <h1 className="font-display text-2xl font-semibold text-ink-900 dark:text-paper-100">
            {mode === 'login'
              ? 'Đăng nhập'
              : mode === 'register'
                ? 'Đăng ký tài khoản'
                : 'Khôi phục mật khẩu'}
          </h1>

          {error && (
            <p role="alert" className="mt-4 text-xs text-seal-600 dark:text-seal-400">
              {error}
            </p>
          )}

          {forgotSent && (
            <div className="mt-4 flex items-start gap-2 text-xs text-slateink-700 dark:text-slateink-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{forgotSent}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label htmlFor="auth-fullname" className="block text-xs text-ink-600 dark:text-night-300 mb-1">
                    Họ tên
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Văn An"
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="auth-dept" className="block text-xs text-ink-600 dark:text-night-300 mb-1">
                    Đơn vị
                  </label>
                  <input
                    id="auth-dept"
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs text-ink-600 dark:text-night-300 mb-1">
                Email công vụ
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="text-xs text-ink-600 dark:text-night-300">
                    Mật khẩu
                  </label>
                  {mode === 'login' && (
                    <Link
                      to="/forgot-password"
                      className="text-xs text-ink-500 hover:text-seal-600 dark:hover:text-seal-400"
                    >
                      Quên mật khẩu?
                    </Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                  />
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label htmlFor="auth-confirm" className="block text-xs text-ink-600 dark:text-night-300 mb-1">
                  Xác nhận mật khẩu
                </label>
                <input
                  id="auth-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-paper-300 dark:border-night-700 bg-paper-50 dark:bg-night-950 focus:outline-none focus:border-ink-900 dark:focus:border-paper-200"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-md text-sm font-medium bg-seal-600 text-paper-50 hover:bg-seal-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>
                {loading
                  ? 'Đang xử lý...'
                  : mode === 'login'
                    ? 'Đăng nhập'
                    : mode === 'register'
                      ? 'Tạo tài khoản'
                      : 'Gửi liên kết'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {mode === 'login' && (
            <div className="mt-6 pt-5 border-t border-paper-300 dark:border-night-800">
              <p className="text-xs text-ink-500 dark:text-night-400 mb-2">Tài khoản mẫu:</p>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'Quản trị hệ thống', email: 'vinh.nc@utech.edu.vn' },
                  { label: 'Quản trị tổ chức', email: 'khoa.tm@utech.edu.vn' },
                  { label: 'Biên tập viên', email: 'ha.ltt@utech.edu.vn' },
                  { label: 'Người xem', email: 'tram.vnb@utech.edu.vn' },
                ].map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('123456');
                    }}
                    className="px-2.5 py-1.5 rounded-md border border-paper-300 dark:border-night-700 text-xs text-ink-700 dark:text-paper-200 hover:border-ink-900 dark:hover:border-paper-200 text-left truncate cursor-pointer"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-ink-500 dark:text-night-400">
            {mode === 'login' ? (
              <>
                Chưa có tài khoản?{' '}
                <Link to="/register" className="text-seal-600 dark:text-seal-400 font-medium hover:underline">
                  Đăng ký
                </Link>
              </>
            ) : (
              <>
                Đã có tài khoản?{' '}
                <Link to="/login" className="text-seal-600 dark:text-seal-400 font-medium hover:underline">
                  Đăng nhập
                </Link>
              </>
            )}
          </p>
        </div>

        <p className="text-xs text-ink-400 dark:text-night-400">© 2026 Ấn Thư</p>
      </div>

      {/* Right: Quiet Archival Document Specimen */}
      <div className="hidden lg:flex lg:col-span-7 items-center justify-center p-14 bg-paper-100 dark:bg-night-950">
        <div className="max-w-lg w-full space-y-8">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-semibold leading-tight text-ink-900 dark:text-paper-100">
              Mọi câu trả lời đều đóng dấu kiểm chứng tới từng trang.
            </h2>
            <p className="text-sm text-ink-600 dark:text-night-300">
              Thư viện lưu trữ văn bản nội bộ cho tổ chức Việt Nam.
            </p>
          </div>

          <div className="p-7 rounded-md bg-paper-50 dark:bg-night-900 border border-paper-300 dark:border-night-800 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-ink-500 dark:text-night-400 pb-3 border-b border-paper-200 dark:border-night-800">
              <span>1240/QĐ-ĐHCNTT</span>
              <span>Còn hiệu lực</span>
            </div>
            <p className="text-sm leading-relaxed text-ink-800 dark:text-paper-200">
              Sinh viên được công nhận tốt nghiệp khi hoàn thành đủ{' '}
              <span className="paper-highlight">125–150 tín chỉ, GPA ≥ 2.00</span> và chuẩn ngoại ngữ Bậc 3/6{' '}
              <SealStamp citationIndex={1} pageNumber={22} />.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
