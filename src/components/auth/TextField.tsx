import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string | null;
  shakeKey?: number;
  valid?: boolean;
  helper?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { id, label, icon, error, shakeKey = 0, valid = false, helper, className = '', value, ...rest },
  ref
) {
  const errorId = error ? `${id}-error` : undefined;
  const hasValue = typeof value === 'string' ? value.length > 0 : Boolean(value);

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
          {icon}
        </span>

        <input
          ref={ref}
          id={id}
          value={value}
          placeholder=" "
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={errorId}
          className={`peer w-full h-12 [@media(max-height:780px)]:h-11 pl-10 ${valid ? 'pr-10' : 'pr-3.5'} pt-4 pb-1 rounded-[10px] text-[14px] bg-[#FFFDF8] dark:bg-[#26211D] text-[#1F1D1A] dark:text-[#F3EBDD] border transition-all focus:outline-none ${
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

        {valid && !error && (
          <CheckCircle2
            aria-hidden="true"
            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
        )}
      </div>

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

      {!error && helper && <div className="text-[12px] text-[#6E6457] dark:text-[#A79C8C]">{helper}</div>}
    </div>
  );
});
