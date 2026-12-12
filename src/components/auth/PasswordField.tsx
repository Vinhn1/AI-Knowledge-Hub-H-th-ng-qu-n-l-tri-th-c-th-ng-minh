import { forwardRef, useState, type InputHTMLAttributes, type KeyboardEvent } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Eye, EyeOff, Lock } from 'lucide-react';

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  id: string;
  label: string;
  error?: string | null;
  shakeKey?: number;
  valid?: boolean;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { id, label, error, shakeKey = 0, valid = false, className = '', value, onKeyUp, onKeyDown, ...rest },
  ref
) {
  const [visible, setVisible] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);

  const errorId = error ? `${id}-error` : undefined;
  const hasValue = typeof value === 'string' ? value.length > 0 : Boolean(value);

  const checkCaps = (e: KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  return (
    <div className="space-y-1">
      <div
        key={error ? `shake-${shakeKey}` : 'steady'}
        className={`relative group ${error && shakeKey > 0 ? 'animate-shake-x' : ''}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${
            error
              ? 'text-[#A62A1E] dark:text-[#D4493A]'
              : 'text-[#8C8172] dark:text-[#9C9182] group-focus-within:text-[#A62A1E] dark:group-focus-within:text-[#D4493A]'
          }`}
        >
          <Lock className="w-4 h-4" />
        </span>

        <input
          ref={ref}
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          placeholder=" "
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={errorId}
          onKeyUp={(e) => {
            checkCaps(e);
            onKeyUp?.(e);
          }}
          onKeyDown={(e) => {
            checkCaps(e);
            onKeyDown?.(e);
          }}
          className={`peer w-full h-12 [@media(max-height:780px)]:h-11 pl-10 ${valid ? 'pr-[4.5rem]' : 'pr-11'} pt-4 pb-1 rounded-[10px] text-[14px] bg-[#FFFDF8] dark:bg-[#26211D] text-[#1F1D1A] dark:text-[#F3EBDD] border transition-all focus:outline-none ${
            error
              ? 'border-[#A62A1E] dark:border-[#D4493A] ring-2 ring-[#A62A1E]/15'
              : 'border-[#DDD2BB] dark:border-[#463D35] hover:border-[#CBBFA5] dark:hover:border-[#5C5046] focus:border-[#A62A1E] dark:focus:border-[#D4493A] focus:ring-[3px] focus:ring-[#A62A1E]/15 dark:focus:ring-[#D4493A]/20'
          } ${className}`}
          {...rest}
        />

        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-10 transition-all duration-150 origin-left ${
            hasValue
              ? 'top-1.5 text-[10.5px] font-medium'
              : 'top-1/2 -translate-y-1/2 text-[13.5px] peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-[10.5px] peer-focus:font-medium'
          } ${
            error
              ? 'text-[#A62A1E] dark:text-[#D4493A]'
              : 'text-[#73695C] dark:text-[#A79C8C] peer-focus:text-[#A62A1E] dark:peer-focus:text-[#D4493A]'
          }`}
        >
          {label}
        </label>

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {valid && !error && (
            <CheckCircle2
              aria-hidden="true"
              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 pointer-events-none"
            />
          )}
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={visible}
            className="p-1.5 rounded-md text-[#857A6B] dark:text-[#A79C8C] hover:text-[#1F1D1A] dark:hover:text-[#F3EBDD] hover:bg-[#EFE7D7] dark:hover:bg-[#352E28] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A62A1E]"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {capsLockOn && (
        <p className="flex items-center gap-1.5 text-[11.5px] text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>Caps Lock đang bật</span>
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-[12px] text-[#A62A1E] dark:text-[#E0685A] leading-snug"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});
