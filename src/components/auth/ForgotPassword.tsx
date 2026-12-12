import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Info, Loader2, Mail } from 'lucide-react';
import { authService } from '../../services/authService';
import { TextField } from './TextField';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPassword() {
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const validateEmail = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return 'Vui lòng nhập địa chỉ email.';
    if (!EMAIL_REGEX.test(trimmed)) return 'Địa chỉ email chưa đúng định dạng.';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      setShakeKey((k) => k + 1);
      emailRef.current?.focus();
      return;
    }

    setEmailError(null);
    setLoading(true);
    try {
      await authService.requestPasswordReset(email.trim());
      setSent(true);
    } catch {
      // Giữ thông điệp trung lập để không lộ tài khoản tồn tại
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-[28px] font-semibold tracking-tight text-ink-900 dark:text-paper-100 leading-tight">
          Khôi phục mật khẩu
        </h1>
        <p className="text-[13.5px] text-ink-500 dark:text-night-400 leading-relaxed">
          Nhập email bạn đã dùng đăng ký. Chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu.
        </p>
      </div>

      {sent ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="forgot-success"
          className="space-y-4 p-4 rounded-xl border border-emerald-600/35 bg-emerald-50/60 dark:bg-emerald-950/25"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[13.5px] font-medium text-ink-900 dark:text-paper-100">
                Nếu email tồn tại, hướng dẫn đặt lại đã được gửi
              </p>
              <p className="text-[12px] text-ink-600 dark:text-night-300">
                Kiểm tra hộp thư đến hoặc thư mục thư rác cho địa chỉ{' '}
                <span className="font-mono font-medium">{email.trim()}</span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-paper-100/90 dark:bg-night-900 border border-paper-300 dark:border-night-700 text-[11.5px] text-ink-600 dark:text-night-300">
            <Info className="w-3.5 h-3.5 text-seal-600 dark:text-seal-400 shrink-0" />
            <span>Bản demo: chưa gửi email thật</span>
          </div>

          <Link
            to="/dang-nhap"
            className="w-full h-11 rounded-[10px] bg-seal-600 hover:bg-seal-700 text-paper-50 text-[13.5px] font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại đăng nhập</span>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <TextField
            ref={emailRef}
            id="forgot-email"
            label="Địa chỉ email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError(null);
            }}
            onBlur={() => {
              if (email.trim()) setEmailError(validateEmail(email));
            }}
            icon={<Mail className="w-4 h-4" />}
            error={emailError}
            shakeKey={shakeKey}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-[10px] bg-seal-600 hover:bg-seal-700 text-paper-50 text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-[1px] hover:shadow-md hover:shadow-seal-600/20 disabled:opacity-60 disabled:translate-y-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-seal-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang gửi hướng dẫn…</span>
              </>
            ) : (
              <>
                <span>Gửi hướng dẫn</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-1 text-center">
            <Link
              to="/dang-nhap"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-600 dark:text-night-300 hover:text-seal-600 dark:hover:text-seal-400 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại đăng nhập</span>
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
