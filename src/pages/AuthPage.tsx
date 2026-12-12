import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  Clock,
  Loader2,
  Mail,
  User as UserIcon,
} from 'lucide-react';
import { authService } from '../services/authService';
import { useAppStore } from '../store/useAppStore';
import { resolvePostLoginRedirect } from '../config/roleConfig';
import { buildWorkspacePath } from '../utils/workspaceScope';
import { AuthShell } from '../components/auth/AuthShell';
import { AuthTabs } from '../components/auth/AuthTabs';
import { TextField } from '../components/auth/TextField';
import { PasswordField } from '../components/auth/PasswordField';
import { PasswordStrength } from '../components/auth/PasswordStrength';
import { DemoAccounts, type DemoAccountOption } from '../components/auth/DemoAccounts';
import { ForgotPassword } from '../components/auth/ForgotPassword';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface AuthPageProps {
  mode: 'login' | 'register' | 'forgot';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const reducedMotion = useReducedMotion();

  const stateFrom = (location.state as { from?: string } | null)?.from;
  const rawRedirect = searchParams.get('returnTo') ?? searchParams.get('redirect') ?? stateFrom;
  const isExpiredReason = searchParams.get('reason') === 'expired';
  const inviteToken = searchParams.get('invite') ?? '';
  const prefillEmail = searchParams.get('email') ?? '';

  const users = useAppStore((s) => s.users);
  const workspaceInvitations = useAppStore((s) => s.workspaceInvitations);
  const sessionExpiredBanner = useAppStore((s) => s.sessionExpiredBanner);
  const setSessionExpiredBanner = useAppStore((s) => s.setSessionExpiredBanner);
  const setAuthenticatedUser = useAppStore((s) => s.setAuthenticatedUser);
  const registerUserWithPersonalWorkspace = useAppStore((s) => s.registerUserWithPersonalWorkspace);
  const loginAsGuest = useAppStore((s) => s.loginAsGuest);
  const pushToast = useAppStore((s) => s.pushToast);

  const expiredMessage =
    sessionExpiredBanner ?? (isExpiredReason ? 'Phiên đăng nhập đã hết hạn.' : null);

  const pendingInvite = inviteToken
    ? workspaceInvitations.find(
        (inv) =>
          inv.status === 'pending' &&
          (inv.token.toLowerCase() === inviteToken.trim().toLowerCase() || inv.id === inviteToken)
      )
    : undefined;

  const fullNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(() => (mode === 'register' ? prefillEmail : ''));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string | null;
    email?: string | null;
    password?: string | null;
    confirmPassword?: string | null;
  }>({});
  const [duplicateEmailHint, setDuplicateEmailHint] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [registerStampOpen, setRegisterStampOpen] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutLeft, setLockoutLeft] = useState(0);

  useEffect(() => {
    const titleMap: Record<AuthPageProps['mode'], string> = {
      login: 'Đăng nhập · AI Knowledge Hub',
      register: 'Đăng ký · AI Knowledge Hub',
      forgot: 'Quên mật khẩu · AI Knowledge Hub',
    };
    document.title = titleMap[mode];
  }, [mode]);

  useEffect(() => {
    setFormError(null);
    setFieldErrors({});
    setDuplicateEmailHint(false);
    setSubmitState('idle');
    setRegisterStampOpen(false);
    setPassword('');
    setConfirmPassword('');
    if (mode === 'register') {
      setEmail(prefillEmail || '');
    } else if (mode === 'login') {
      setEmail('');
    }
  }, [mode, prefillEmail]);

  useEffect(() => {
    if (lockoutLeft <= 0) return;
    const timer = window.setInterval(() => {
      setLockoutLeft((prev) => {
        if (prev <= 1) {
          setFailedAttempts(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutLeft]);

  const validateFullName = (val: string) => {
    if (!val.trim()) return 'Vui lòng nhập họ và tên.';
    if (val.trim().length < 2) return 'Họ và tên cần ít nhất 2 ký tự.';
    return null;
  };

  const validateEmail = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return 'Vui lòng nhập địa chỉ email.';
    if (!EMAIL_REGEX.test(trimmed)) return 'Địa chỉ email chưa đúng định dạng.';
    return null;
  };

  const validatePassword = (val: string, isReg: boolean) => {
    if (!val) return 'Vui lòng nhập mật khẩu.';
    if (isReg && val.length < 8) return 'Mật khẩu cần ít nhất 8 ký tự.';
    if (!isReg && val.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
    return null;
  };

  const validateConfirm = (val: string, pwd: string) => {
    if (!val) return 'Vui lòng nhập lại mật khẩu.';
    if (val !== pwd) return 'Mật khẩu xác nhận không khớp.';
    return null;
  };

  const handleTabSwitch = (next: 'login' | 'register') => {
    if (next === mode) return;
    const qs = new URLSearchParams();
    if (rawRedirect) qs.set('returnTo', rawRedirect);
    if (inviteToken) qs.set('invite', inviteToken);
    if (prefillEmail) qs.set('email', prefillEmail);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    navigate(`${next === 'login' ? '/dang-nhap' : '/dang-ky'}${suffix}`, { replace: true });
  };

  const completeLoginSuccess = (
    user: Parameters<typeof setAuthenticatedUser>[0],
    targetRedirect?: string | null
  ) => {
    setFailedAttempts(0);
    setLockoutLeft(0);
    setSessionExpiredBanner(null);
    setSubmitState('success');

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('ai-kh-remember-device', rememberMe ? '1' : '0');
      } catch {
        // ignore
      }
    }

    const delayMs = reducedMotion ? 120 : 540;
    window.setTimeout(() => {
      setAuthenticatedUser(user);
      const wsId = useAppStore.getState().activeWorkspaceId;
      pushToast({ variant: 'success', title: `Xin chào, ${user.fullName}` });
      const resolved = targetRedirect
        ? resolvePostLoginRedirect(targetRedirect)
        : buildWorkspacePath(wsId, '');
      navigate(resolved === '/app' ? buildWorkspacePath(wsId, '') : resolved, { replace: true });
    }, delayMs);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutLeft > 0 || submitState !== 'idle') return;

    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password, false);

    if (emailErr || pwdErr) {
      setFieldErrors({ email: emailErr, password: pwdErr });
      setShakeKey((k) => k + 1);
      if (emailErr) emailRef.current?.focus();
      else passwordRef.current?.focus();
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setSubmitState('loading');

    try {
      const res = await authService.login(email.trim(), password, users);
      completeLoginSuccess(res.user, rawRedirect);
    } catch (err) {
      const nextFails = failedAttempts + 1;
      setFailedAttempts(nextFails);
      setSubmitState('idle');
      setShakeKey((k) => k + 1);

      const message =
        err instanceof Error && err.message.includes('bị khóa')
          ? err.message
          : 'Email hoặc mật khẩu không đúng.';

      if (nextFails >= MAX_FAILED_ATTEMPTS) {
        setLockoutLeft(LOCKOUT_SECONDS);
        setFormError(
          `Bạn đã nhập sai ${MAX_FAILED_ATTEMPTS} lần liên tiếp. Vui lòng thử lại sau ${LOCKOUT_SECONDS} giây.`
        );
      } else {
        setFormError(message);
      }
      passwordRef.current?.focus();
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState !== 'idle') return;

    const nameErr = validateFullName(fullName);
    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password, true);
    const confirmErr = validateConfirm(confirmPassword, password);

    if (nameErr || emailErr || pwdErr || confirmErr) {
      setFieldErrors({
        fullName: nameErr,
        email: emailErr,
        password: pwdErr,
        confirmPassword: confirmErr,
      });
      setShakeKey((k) => k + 1);
      if (nameErr) fullNameRef.current?.focus();
      else if (emailErr) emailRef.current?.focus();
      else if (pwdErr) passwordRef.current?.focus();
      else confirmRef.current?.focus();
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      setDuplicateEmailHint(true);
      setFieldErrors({ email: 'Email này đã được đăng ký trong hệ thống.' });
      setShakeKey((k) => k + 1);
      emailRef.current?.focus();
      return;
    }

    setFieldErrors({});
    setDuplicateEmailHint(false);
    setFormError(null);
    setSubmitState('loading');

    try {
      const res = await authService.register(
        { fullName: fullName.trim(), email: email.trim(), password },
        users
      );
      setSubmitState('success');
      setRegisterStampOpen(true);

      const delayMs = reducedMotion ? 180 : 760;
      window.setTimeout(() => {
        const result = registerUserWithPersonalWorkspace(res.user, inviteToken || undefined);
        pushToast({
          variant: 'success',
          title: result.joinedOrgName
            ? `Đã tạo tài khoản & tham gia ${result.joinedOrgName}`
            : 'Đã khởi tạo Không gian cá nhân của bạn',
          description: result.joinedOrgName
            ? 'Không gian cá nhân của bạn cũng đã sẵn sàng trong bộ chuyển không gian.'
            : 'Kho "Tài liệu của tôi" đã sẵn sàng để bạn tải văn bản và hỏi đáp AI.',
        });
        navigate(buildWorkspacePath(result.workspaceId, ''), { replace: true });
      }, delayMs);
    } catch (err) {
      setSubmitState('idle');
      setShakeKey((k) => k + 1);
      const msg = err instanceof Error ? err.message : 'Không thể tạo tài khoản. Vui lòng thử lại.';
      if (msg.includes('đã được đăng ký')) {
        setDuplicateEmailHint(true);
        setFieldErrors({ email: msg });
        emailRef.current?.focus();
      } else {
        setFormError(msg);
      }
    }
  };

  const handleQuickDemoSelect = async (option: DemoAccountOption) => {
    if (submitState !== 'idle') return;
    setEmail(option.email);
    setPassword('123456');
    setFieldErrors({});
    setFormError(null);
    setLockoutLeft(0);
    setFailedAttempts(0);
    setSubmitState('loading');

    try {
      const res = await authService.login(option.email, '123456', users);
      completeLoginSuccess(res.user, rawRedirect);
    } catch (err) {
      setSubmitState('idle');
      setFormError(err instanceof Error ? err.message : 'Không thể đăng nhập tài khoản mẫu.');
    }
  };

  const handleGuestLogin = () => {
    if (submitState !== 'idle') return;
    loginAsGuest();
    const wsId = useAppStore.getState().activeWorkspaceId;
    pushToast({
      variant: 'info',
      title: 'Đang xem với vai trò Khách',
      description: 'Chỉ đọc văn bản công khai, giới hạn 5 câu hỏi/ngày.',
    });
    navigate(buildWorkspacePath(wsId, ''), { replace: true });
  };

  const passwordsMatch =
    mode === 'register' && confirmPassword.length > 0 && confirmPassword === password;

  return (
    <AuthShell mode={mode}>
      {mode === 'forgot' ? (
        <ForgotPassword />
      ) : (
        <div className="space-y-5 [@media(max-height:780px)]:space-y-3.5">
          {/* Tab Đăng nhập / Đăng ký vừa khít chiều rộng form 400px */}
          <AuthTabs active={mode} onChange={handleTabSwitch} />

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={reducedMotion ? false : { opacity: 0, x: mode === 'login' ? -16 : 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, x: mode === 'login' ? 16 : -16 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4 [@media(max-height:780px)]:space-y-3 relative"
            >
              {/* Dấu mộc "ĐÃ TẠO" khi đăng ký thành công */}
              <AnimatePresence>
                {registerStampOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    data-testid="register-created-stamp"
                    className="absolute inset-0 z-20 rounded-xl bg-[#FAF6EE]/92 dark:bg-[#1E1A17]/92 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 p-6 text-center"
                  >
                    <div className="animate-seal-impact px-5 py-2 rounded-md border-[2.5px] border-[#A62A1E] dark:border-[#D4493A] text-[#A62A1E] dark:text-[#D4493A] font-mono text-xl font-bold tracking-[0.18em] uppercase">
                      ĐÃ TẠO
                    </div>
                    <p className="font-display text-lg font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                      Đang khởi tạo Không gian cá nhân…
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Tiêu đề 30–34px + 1 dòng phụ gọn */}
              <div className="space-y-1">
                <h1 className="font-display text-[30px] sm:text-[32px] [@media(max-height:780px)]:text-[28px] font-semibold tracking-tight text-[#1F1D1A] dark:text-[#F3EBDD] leading-tight">
                  {mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản'}
                </h1>
                <p className="text-[14px] text-[#6B6155] dark:text-[#B5AA9A]">
                  {mode === 'login'
                    ? 'Đăng nhập để tiếp tục.'
                    : 'Bạn sẽ có ngay một không gian cá nhân.'}
                </p>
              </div>

              {mode === 'register' && pendingInvite && (
                <div className="p-3 rounded-lg bg-[#FDF1EE] dark:bg-[#3A221E] border border-[#E6B8B0] dark:border-[#6B3730] flex items-start gap-2.5 text-[12.5px]">
                  <Building2 className="w-4 h-4 text-[#A62A1E] dark:text-[#D4493A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#1F1D1A] dark:text-[#F3EBDD]">
                      Lời mời tham gia {pendingInvite.workspaceName}
                    </p>
                  </div>
                </div>
              )}

              {mode === 'login' && expiredMessage && !formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 px-3.5 py-2.5 rounded-[10px] text-[12.5px] text-umber-700 dark:text-umber-300 bg-umber-100/75 dark:bg-umber-900/35 border border-umber-300/80 dark:border-umber-700/50"
                >
                  <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{expiredMessage}</span>
                </div>
              )}

              {/* BIỂU MẪU ĐĂNG NHẬP */}
              {mode === 'login' ? (
                <form
                  onSubmit={handleLoginSubmit}
                  noValidate
                  className="space-y-4 [@media(max-height:780px)]:space-y-3"
                >
                  <TextField
                    ref={emailRef}
                    id="auth-email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: null }));
                      if (formError) setFormError(null);
                    }}
                    onBlur={() => {
                      if (email.trim()) {
                        setFieldErrors((f) => ({ ...f, email: validateEmail(email) }));
                      }
                    }}
                    icon={<Mail className="w-4 h-4" />}
                    error={fieldErrors.email}
                    shakeKey={shakeKey}
                    required
                  />

                  <div className="space-y-2">
                    <PasswordField
                      ref={passwordRef}
                      id="auth-password"
                      label="Mật khẩu"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: null }));
                        if (formError) setFormError(null);
                      }}
                      onBlur={() => {
                        if (password.length > 0) {
                          setFieldErrors((f) => ({ ...f, password: validatePassword(password, false) }));
                        }
                      }}
                      error={fieldErrors.password}
                      shakeKey={shakeKey}
                      required
                    />

                    <div className="flex items-center justify-between pt-0.5">
                      <label className="inline-flex items-center gap-2 text-[12.5px] text-[#5C5347] dark:text-[#C5BBA9] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="w-4 h-4 rounded border-[#CFC3AC] text-[#A62A1E] focus:ring-[#A62A1E] accent-[#A62A1E] cursor-pointer"
                        />
                        <span>Nhớ đăng nhập trên thiết bị này</span>
                      </label>

                      <Link
                        to="/quen-mat-khau"
                        className="text-[12.5px] font-medium text-[#5C5347] dark:text-[#C5BBA9] hover:text-[#A62A1E] dark:hover:text-[#D4493A] transition-colors"
                      >
                        Quên mật khẩu?
                      </Link>
                    </div>
                  </div>

                  <div aria-live="polite">
                    {formError && (
                      <div
                        role="alert"
                        data-testid="auth-form-error"
                        className="flex items-start gap-2 px-3.5 py-2.5 rounded-[10px] bg-[#FDF1EE] dark:bg-[#3A221E] border border-[#E6B8B0] dark:border-[#6B3730] text-[12.5px] text-[#8E2117] dark:text-[#F09A90]"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#A62A1E] dark:text-[#D4493A]" />
                        <span>
                          {lockoutLeft > 0
                            ? `Bạn đã nhập sai quá số lần quy định. Thử lại sau ${lockoutLeft} giây.`
                            : formError}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitState !== 'idle' || lockoutLeft > 0}
                    data-testid="auth-submit-button"
                    className={`w-full h-12 [@media(max-height:780px)]:h-11 rounded-[10px] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#A62A1E] disabled:cursor-not-allowed ${
                      submitState === 'success'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#A62A1E] hover:bg-[#8E2218] dark:bg-[#C63D30] dark:hover:bg-[#B23327] text-[#FCFAF4] hover:-translate-y-[1px] hover:shadow-md hover:shadow-[#A62A1E]/20 disabled:opacity-60 disabled:translate-y-0 disabled:shadow-none'
                    }`}
                  >
                    {submitState === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang đăng nhập…</span>
                      </>
                    ) : submitState === 'success' ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Đăng nhập thành công</span>
                      </>
                    ) : lockoutLeft > 0 ? (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>Thử lại sau {lockoutLeft} giây</span>
                      </>
                    ) : (
                      <>
                        <span>Đăng nhập</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <DemoAccounts
                    disabled={submitState !== 'idle'}
                    onSelectDemo={handleQuickDemoSelect}
                    onGuestLogin={handleGuestLogin}
                  />
                </form>
              ) : (
                /* BIỂU MẪU ĐĂNG KÝ */
                <form
                  onSubmit={handleRegisterSubmit}
                  noValidate
                  className="space-y-3.5 [@media(max-height:780px)]:space-y-2.5"
                >
                  <TextField
                    ref={fullNameRef}
                    id="auth-fullname"
                    label="Họ và tên"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName) setFieldErrors((f) => ({ ...f, fullName: null }));
                    }}
                    onBlur={() => {
                      if (fullName.trim()) {
                        setFieldErrors((f) => ({ ...f, fullName: validateFullName(fullName) }));
                      }
                    }}
                    icon={<UserIcon className="w-4 h-4" />}
                    error={fieldErrors.fullName}
                    valid={fullName.trim().length >= 2 && !fieldErrors.fullName}
                    shakeKey={shakeKey}
                    required
                  />

                  <div className="space-y-1">
                    <TextField
                      ref={emailRef}
                      id="auth-email"
                      label="Email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setDuplicateEmailHint(false);
                        if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: null }));
                        if (formError) setFormError(null);
                      }}
                      onBlur={() => {
                        const err = email.trim() ? validateEmail(email) : null;
                        if (err) {
                          setFieldErrors((f) => ({ ...f, email: err }));
                        } else if (
                          email.trim() &&
                          users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())
                        ) {
                          setDuplicateEmailHint(true);
                          setFieldErrors((f) => ({
                            ...f,
                            email: 'Email này đã được đăng ký trong hệ thống.',
                          }));
                        }
                      }}
                      icon={<Mail className="w-4 h-4" />}
                      error={fieldErrors.email}
                      valid={EMAIL_REGEX.test(email.trim()) && !fieldErrors.email && !duplicateEmailHint}
                      shakeKey={shakeKey}
                      required
                    />
                    {duplicateEmailHint && (
                      <p className="text-[12px] text-[#5C5347] dark:text-[#C5BBA9] pl-0.5">
                        Bạn đã có tài khoản?{' '}
                        <button
                          type="button"
                          onClick={() => handleTabSwitch('login')}
                          className="text-[#A62A1E] dark:text-[#D4493A] font-semibold hover:underline cursor-pointer"
                        >
                          Đăng nhập?
                        </button>
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <PasswordField
                      ref={passwordRef}
                      id="auth-password"
                      label="Mật khẩu"
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: null }));
                        if (confirmPassword && fieldErrors.confirmPassword) {
                          setFieldErrors((f) => ({
                            ...f,
                            confirmPassword: validateConfirm(confirmPassword, e.target.value),
                          }));
                        }
                      }}
                      onBlur={() => {
                        if (password.length > 0) {
                          setFieldErrors((f) => ({ ...f, password: validatePassword(password, true) }));
                        }
                      }}
                      error={fieldErrors.password}
                      shakeKey={shakeKey}
                      required
                    />
                    <PasswordStrength password={password} />
                  </div>

                  <PasswordField
                    ref={confirmRef}
                    id="auth-confirm"
                    label="Xác nhận mật khẩu"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      const next = e.target.value;
                      setConfirmPassword(next);
                      if (next.length > 0) {
                        setFieldErrors((f) => ({
                          ...f,
                          confirmPassword: next === password ? null : 'Mật khẩu xác nhận không khớp.',
                        }));
                      } else {
                        setFieldErrors((f) => ({ ...f, confirmPassword: null }));
                      }
                    }}
                    onBlur={() => {
                      if (confirmPassword.length > 0) {
                        setFieldErrors((f) => ({
                          ...f,
                          confirmPassword: validateConfirm(confirmPassword, password),
                        }));
                      }
                    }}
                    error={fieldErrors.confirmPassword}
                    valid={passwordsMatch}
                    shakeKey={shakeKey}
                    required
                  />

                  <div aria-live="polite">
                    {formError && (
                      <div
                        role="alert"
                        data-testid="auth-form-error"
                        className="flex items-start gap-2 px-3.5 py-2.5 rounded-[10px] bg-[#FDF1EE] dark:bg-[#3A221E] border border-[#E6B8B0] dark:border-[#6B3730] text-[12.5px] text-[#8E2117] dark:text-[#F09A90]"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#A62A1E] dark:text-[#D4493A]" />
                        <span>{formError}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitState !== 'idle'}
                    data-testid="auth-submit-button"
                    className={`w-full h-12 [@media(max-height:780px)]:h-11 rounded-[10px] text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#A62A1E] disabled:cursor-not-allowed ${
                      submitState === 'success'
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#A62A1E] hover:bg-[#8E2218] dark:bg-[#C63D30] dark:hover:bg-[#B23327] text-[#FCFAF4] hover:-translate-y-[1px] hover:shadow-md hover:shadow-[#A62A1E]/20 disabled:opacity-60 disabled:translate-y-0'
                    }`}
                  >
                    {submitState === 'loading' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang tạo tài khoản…</span>
                      </>
                    ) : submitState === 'success' ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Đã tạo tài khoản</span>
                      </>
                    ) : (
                      <>
                        <span>Tạo tài khoản</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  {/* 3 bước gọn trong 1 dòng nhỏ */}
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11.5px] text-[#6B6155] dark:text-[#A89D8D]">
                    <span className="whitespace-nowrap">1. Không gian riêng</span>
                    <span aria-hidden="true" className="text-[#C8B99E] dark:text-[#4D4339]">·</span>
                    <span className="whitespace-nowrap">2. Tải PDF/Word</span>
                    <span aria-hidden="true" className="text-[#C8B99E] dark:text-[#4D4339]">·</span>
                    <span className="whitespace-nowrap">3. Hỏi đáp có nguồn</span>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </AuthShell>
  );
}
