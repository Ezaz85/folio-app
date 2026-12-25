import React, { useState } from 'react';
import { Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';

export const AuthScreen: React.FC = () => {
  const { signIn } = useAuth();
  const { lang, setLang, t } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; raw?: string } | null>(null);

  const mapAuthError = (raw: string): { message: string; raw?: string } => {
    const lower = raw.toLowerCase();
    if (lower.includes('supabase not configured') || lower.includes('vite_supabase_')) {
      return { message: t.auth.notConfigured, raw };
    }
    if (lower.includes('email not confirmed') || lower.includes('email_not_confirmed')) {
      return { message: t.auth.emailNotConfirmed, raw };
    }
    if (
      lower.includes('email logins are disabled') ||
      lower.includes('email_provider_disabled') ||
      lower.includes('provider is not enabled')
    ) {
      return { message: t.auth.emailProviderDisabled, raw };
    }
    if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
      return { message: t.auth.invalidCreds, raw };
    }
    if (lower.includes('rate limit') || lower.includes('too many requests') || lower.includes('over_request_rate_limit')) {
      return { message: t.auth.rateLimited, raw };
    }
    if (
      lower.includes('failed to fetch') ||
      lower.includes('network') ||
      lower.includes('load failed') ||
      lower.includes('authretryablefetcherror')
    ) {
      return { message: t.auth.networkError, raw };
    }
    return { message: `${t.auth.unknownError}: ${raw}` };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setSubmitting(true);
    setError(null);
    const res = await signIn(email, password);
    if (res.error) {
      setError(mapAuthError(res.error));
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-dvh w-full max-w-md mx-auto px-page-margin pt-safe-top pb-safe flex flex-col justify-between">
      {/* Top Bar with Language Switcher */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange to-amber-glow text-obsidian font-bold text-lg flex items-center justify-center shadow-glow-orange-sm">
            F
          </div>
          <span className="text-title-md text-ink-strong font-bold">{t.appName}</span>
        </div>

        <div className="glass-pill inline-flex items-center h-9 p-0.5">
          <button
            type="button"
            onClick={() => setLang('bn')}
            className={`rounded-full px-2.5 py-1 text-label-sm ${
              lang === 'bn' ? 'bg-orange text-obsidian font-semibold' : 'text-ink-muted'
            }`}
          >
            {t.langShort.bn}
          </button>
          <span className="text-white/25 text-xs px-0.5">|</span>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`rounded-full px-2.5 py-1 text-label-sm ${
              lang === 'en' ? 'bg-orange text-obsidian font-semibold' : 'text-ink-muted'
            }`}
          >
            {t.langShort.en}
          </button>
        </div>
      </div>

      {/* Centered Glass Login Card */}
      <form onSubmit={handleSubmit} className="glass glass-hero p-6 flex flex-col gap-5 my-auto">
        <div className="flex flex-col gap-1">
          <h1 className="text-headline-md text-ink-strong font-bold">{t.auth.title}</h1>
          <p className="text-body-sm text-ink-muted">{t.auth.subtitle}</p>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="field-label">{t.auth.emailLabel}</span>
            <div className="field flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-ink-muted shrink-0" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                className="w-full bg-transparent outline-none text-ink placeholder:text-ink-faint"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="field-label">{t.auth.passwordLabel}</span>
            <div className="field flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-ink-muted shrink-0" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="w-full bg-transparent outline-none text-ink placeholder:text-ink-faint"
              />
            </div>
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="text-body-sm text-over bg-over/10 border border-over/30 rounded-xl px-3 py-2 flex flex-col gap-0.5"
          >
            <span>{error.message}</span>
            {error.raw && (
              <span className="text-[11px] text-over/80 font-mono break-words">{error.raw}</span>
            )}
          </div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-label-lg">
          {submitting ? t.auth.signingIn : t.auth.signInBtn}
        </button>

        <p className="text-body-sm text-ink-faint text-center">{t.auth.privateNote}</p>
      </form>

      <div className="h-4" />
    </div>
  );
};
