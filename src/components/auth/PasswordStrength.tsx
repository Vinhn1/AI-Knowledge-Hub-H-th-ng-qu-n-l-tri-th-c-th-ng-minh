import { Check } from 'lucide-react';

interface PasswordStrengthProps {
  password: string;
}

export function evaluatePasswordStrength(password: string) {
  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-ZÀ-Ỹ]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecialOrLong = /[^A-Za-z0-9À-ỹ]/.test(password) || password.length >= 12;

  let score = 0;
  if (password.length >= 6) score += 1;
  if (hasMinLen) score += 1;
  if (hasUpper && hasDigit) score += 1;
  else if (hasUpper || hasDigit) score += 0.5;
  if (hasSpecialOrLong && hasMinLen) score += 1;

  const level = Math.min(4, Math.max(password.length > 0 ? 1 : 0, Math.round(score)));
  const labels = ['', 'Yếu', 'Trung bình', 'Khá', 'Mạnh'] as const;

  return {
    level,
    label: labels[level],
    checks: [
      { key: 'len', label: 'Ít nhất 8 ký tự', ok: hasMinLen },
      { key: 'upper', label: 'Có chữ hoa', ok: hasUpper },
      { key: 'digit', label: 'Có chữ số', ok: hasDigit },
    ],
  };
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const { level, label, checks } = evaluatePasswordStrength(password);

  const barColor =
    level <= 1
      ? 'bg-seal-600'
      : level === 2
        ? 'bg-amber-500'
        : level === 3
          ? 'bg-slateink-500'
          : 'bg-emerald-600';

  const labelColor =
    level <= 1
      ? 'text-seal-600 dark:text-seal-400'
      : level === 2
        ? 'text-amber-700 dark:text-amber-400'
        : level === 3
          ? 'text-slateink-600 dark:text-slateink-300'
          : 'text-emerald-700 dark:text-emerald-400';

  return (
    <div className="space-y-2 pt-0.5" data-testid="password-strength">
      <div className="flex items-center gap-2">
        <div className="grid grid-cols-4 gap-1.5 flex-1" aria-hidden="true">
          {[1, 2, 3, 4].map((seg) => (
            <div
              key={seg}
              className={`h-1.5 rounded-full transition-colors duration-200 ${
                seg <= level ? barColor : 'bg-paper-200 dark:bg-night-800'
              }`}
            />
          ))}
        </div>
        {password.length > 0 && (
          <span className={`text-[11px] font-medium min-w-[64px] text-right ${labelColor}`}>
            {label}
          </span>
        )}
      </div>

      <ul className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11.5px]">
        {checks.map((item) => (
          <li
            key={item.key}
            className={`inline-flex items-center gap-1 transition-colors ${
              item.ok
                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                : 'text-ink-500 dark:text-night-400'
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-full inline-flex items-center justify-center border ${
                item.ok
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-paper-400 dark:border-night-700'
              }`}
            >
              {item.ok && <Check className="w-2.5 h-2.5 stroke-[3]" />}
            </span>
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
