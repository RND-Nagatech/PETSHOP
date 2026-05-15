import { Mail, Lock, Eye, EyeOff, ChartColumn, Box, Users, PawPrint } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLogin } from '../hooks/use-login';
import { useNavigate } from 'react-router-dom';
import loginPets from '../assets/login-pets.png';
import { useI18n } from '../lib/i18n';

const schema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

type LoginForm = z.infer<typeof schema>;

export function LoginPage() {
  const navigate = useNavigate();
  const loginMutation = useLogin();
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    return localStorage.getItem('pawcare_remember') === 'true';
  });

  const { register, handleSubmit, setValue } = useForm<LoginForm>({ resolver: zodResolver(schema) });

  // Pre-fill saved credentials on mount
  useEffect(() => {
    const saved = localStorage.getItem('pawcare_saved_credentials');
    if (saved) {
      try {
        const { email, password } = JSON.parse(saved) as { email: string; password: string };
        setValue('email', email);
        setValue('password', password);
      } catch {
        localStorage.removeItem('pawcare_saved_credentials');
      }
    }
  }, [setValue]);

  const onSubmit = handleSubmit(async (values) => {
    await loginMutation.mutateAsync(values);
    if (rememberMe) {
      localStorage.setItem('pawcare_remember', 'true');
      localStorage.setItem('pawcare_saved_credentials', JSON.stringify({ email: values.email, password: values.password }));
    } else {
      localStorage.removeItem('pawcare_remember');
      localStorage.removeItem('pawcare_saved_credentials');
    }
    navigate('/dashboard');
  });

  return (
    <div className="flex min-h-screen lg:h-screen lg:overflow-hidden">

      {/* ═══════════════════════════════
          LEFT — Hero Branding Panel
      ═══════════════════════════════ */}
      <div
        className="relative hidden w-[46%] shrink-0 overflow-hidden lg:flex lg:flex-col"
        style={{ background: 'linear-gradient(180deg, #fbfaff 0%, #f2edff 100%)' }}
      >
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 720 900"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 560C95 484 197 468 314 486C437 505 536 486 626 406C666 370 694 325 720 266V900H0V560Z"
            fill="#b99eff"
            fillOpacity="0.72"
          />
          <path
            d="M0 692C108 623 218 615 338 642C461 669 574 647 720 566V900H0V692Z"
            fill="#d7c7ff"
            fillOpacity="0.72"
          />
          <path
            d="M0 782C137 821 277 821 418 791C546 764 642 772 720 824V900H0V782Z"
            fill="#efe9ff"
            fillOpacity="0.72"
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_16%,rgba(255,255,255,0.88)_0%,rgba(255,255,255,0.44)_33%,transparent_62%)]" />

        {/* ── Decorative paw prints ── */}
        <PawPrint
          className="pointer-events-none absolute right-[22%] top-[8%] text-[#d8cff8] opacity-75"
          size={60}
        />
        <PawPrint
          className="pointer-events-none absolute right-[10%] top-[22%] text-[#ded5fb] opacity-65"
          size={42}
        />
        <PawPrint
          className="pointer-events-none absolute right-[20%] top-[36%] text-[#d7cdf9] opacity-75"
          size={58}
        />

        {/* ── Logo ── */}
        <div className="relative z-10 flex shrink-0 items-center gap-3 px-8 pt-8">
          <div
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] bg-[#5b2eff] text-white"
            style={{ boxShadow: '0 4px 16px rgba(91,46,255,0.38)' }}
          >
            <PawPrint size={19} />
          </div>
          <div>
            <h1 className="text-[21px] font-bold leading-none tracking-tight text-[#5b2eff]">
              PawCare
            </h1>
            <p className="mt-[3px] text-[9px] font-semibold tracking-[0.32em] text-[#8b8fb5]">
              {t('brand.adminPanel')}
            </p>
          </div>
        </div>

        {/* ── Hero heading ── */}
        <div className="relative z-10 shrink-0 px-8 pt-7">
          <h2 className="text-[2.05rem] font-bold leading-[1.18] tracking-tight text-[#111a3e]">
            {t('hero.title')}
          </h2>
          <p className="mt-3 max-w-[360px] text-[13px] leading-[1.7] text-[#5b6888]">
            {t('hero.subtitle')}
          </p>
        </div>

        {/* ── Pet image — oversized and cropped like the reference mockup ── */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[92px] z-10 h-[58%] overflow-visible">
          <img
            src={loginPets}
            alt="Dog and cat"
            className="absolute left-1/2 top-0 h-full w-[116%] max-w-none -translate-x-1/2 object-cover"
            style={{ objectPosition: '50% 19%' }}
          />
        </div>

        {/* ── Feature card ── */}
        <div
          className="absolute bottom-[88px] left-6 right-6 z-20 rounded-[20px] bg-white px-4 py-4"
          style={{
            border: '1px solid rgba(255,255,255,0.7)',
            boxShadow: '0 8px 32px rgba(91,46,255,0.13), 0 1px 4px rgba(91,46,255,0.07)',
          }}
        >
          <div className="grid grid-cols-3 divide-x divide-[#e6e9f4]">
            {[
              { icon: ChartColumn, title: t('hero.dashboard.title'), subtitle: t('hero.dashboard.subtitle') },
              { icon: Box, title: t('hero.management.title'), subtitle: t('hero.management.subtitle') },
              { icon: Users, title: t('hero.customers.title'), subtitle: t('hero.customers.subtitle') },
            ].map((item) => (
              <div key={item.title} className="flex flex-col items-center px-2 text-center">
                <div className="mb-2 flex h-[38px] w-[38px] items-center justify-center rounded-[11px] bg-[#ede6ff] text-[#5b2eff]">
                  <item.icon size={17} />
                </div>
                <h3 className="text-[12.5px] font-semibold text-[#0f1a3d]">{item.title}</h3>
                <p className="mt-[3px] text-[10.5px] leading-snug text-[#5b6888]">{item.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Footer ── */}
        <p className="absolute bottom-8 left-0 right-0 z-20 text-center text-[11px] font-medium text-[#5b2eff]">
          © 2024 PawCare. All rights reserved.
        </p>
      </div>

      {/* ═══════════════════════════════
          RIGHT — Login Form Panel
      ═══════════════════════════════ */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-20 lg:px-10 lg:py-10"
        style={{ background: '#fbfaff' }}
      >
        {/* ── Bottom waves ── */}
        <svg
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[230px] w-full"
          viewBox="0 0 1000 260"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 112C96 92 171 89 250 104C351 123 420 157 535 158C676 159 795 130 900 89C943 72 974 58 1000 42V260H0V112Z"
            fill="#d9c8ff"
            fillOpacity="0.9"
          />
          <path
            d="M0 151C119 133 223 134 324 159C447 189 572 201 713 174C826 153 920 113 1000 69V0H0V151Z"
            fill="#fbfaff"
          />
          <path
            d="M160 260C253 203 374 183 516 196C655 209 772 188 884 145C933 126 971 105 1000 84V260H160Z"
            fill="#bba2ff"
            fillOpacity="0.46"
          />
          <path
            d="M0 220C118 240 262 245 407 231C536 218 665 202 802 216C881 224 944 242 1000 260H0V220Z"
            fill="#efe9ff"
            fillOpacity="0.62"
          />
        </svg>

        <PawPrint
          className="pointer-events-none absolute bottom-7 right-8 text-[#bba2ff] opacity-45"
          size={72}
        />

        {/* Language selector hidden (temporarily removed from UI) */}

        {/* ── Login Card ── */}
        <form
          onSubmit={onSubmit}
          className="relative z-10 w-full"
          style={{ maxWidth: 430 }}
        >
          <div
            className="rounded-[20px] bg-white px-8 py-8"
            style={{
              border: '1px solid #ece7f8',
              boxShadow: '0 4px 20px rgba(91,46,255,0.08)',
            }}
          >
            {/* Title */}
            <h2 className="text-center text-[24px] font-bold tracking-tight text-[#0f1a3d]">
              {t('login.welcome')}
            </h2>
            <p className="mt-2 text-center text-[13px] leading-relaxed text-[#5b678e]">
              {t('login.subtitle')}
            </p>

            {/* Email */}
            <div className="mt-6">
              <label className="mb-1.5 block text-[13px] font-semibold text-[#0f1a3d]">
                {t('login.email')}
              </label>
              <div
                className="flex items-center rounded-[8px] px-3.5 py-[10px] transition-all focus-within:ring-2"
                style={{
                  border: '1px solid #d3d8ec',
                  background: '#f9fafd',
                  '--tw-ring-color': 'rgba(91,46,255,0.15)',
                } as React.CSSProperties}
              >
                <Mail className="shrink-0 text-[#8b9abf]" size={17} />
                <input
                  {...register('email')}
                  type="email"
                  placeholder={t('login.emailPlaceholder')}
                  className="ml-3 w-full bg-transparent text-[13.5px] text-[#0f1a3d] outline-none placeholder:text-[#7e8caf]"
                  style={{ lineHeight: 1.5 }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-semibold text-[#0f1a3d]">
                {t('login.password')}
              </label>
              <div
                className="flex items-center rounded-[8px] px-3.5 py-[10px] transition-all focus-within:ring-2"
                style={{
                  border: '1px solid #d3d8ec',
                  background: '#f9fafd',
                  '--tw-ring-color': 'rgba(91,46,255,0.15)',
                } as React.CSSProperties}
              >
                <Lock className="shrink-0 text-[#8b9abf]" size={17} />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('login.passwordPlaceholder')}
                  className="ml-3 w-full bg-transparent text-[13.5px] text-[#0f1a3d] outline-none placeholder:text-[#7e8caf]"
                  style={{ lineHeight: 1.5 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="shrink-0 text-[#8b9abf] transition-colors hover:text-[#5b2eff] focus:outline-none"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

            {/* Remember me + Forgot */}
            <div className="mt-3.5 flex items-center justify-between">
              <label className="inline-flex cursor-pointer select-none items-center gap-2 text-[13px] text-[#2a3c68]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-[15px] w-[15px] rounded-[4px] accent-[#5b2eff]"
                  style={{ borderColor: '#bcc4dc' }}
                />
                {t('login.remember')}
              </label>
              <button
                type="button"
                className="text-[13px] font-semibold text-[#5b2eff] transition-colors hover:text-[#4a22e0] hover:underline"
              >
                {t('login.forgot')}
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="mt-5 w-full rounded-[8px] py-[11px] text-[14px] font-bold text-white transition-all disabled:opacity-60"
              style={{
                background: '#5b2eff',
                boxShadow: '0 4px 18px rgba(91,46,255,0.38)',
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#4a22e0'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = '#5b2eff'; }}
            >
              {loginMutation.isPending ? t('login.loading') : t('login.submit')}
            </button>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#e4e9f4]" />
              <span className="text-[12px] text-[#7e8caf]">{t('login.divider')}</span>
              <div className="h-px flex-1 bg-[#e4e9f4]" />
            </div>

            {/* Google */}
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2.5 rounded-[8px] py-[10px] text-[13.5px] font-semibold text-[#1a2850] transition-all hover:bg-[#f7f8fb]"
              style={{ border: '1.5px solid #d3d8ec' }}
            >
              <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908C16.658 14.013 17.64 11.705 17.64 9.2z" fill="#4285F4" />
                <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
                <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
                <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
              </svg>
              {t('login.google')}
            </button>

            {/* Footer */}
            <p className="mt-5 text-center text-[12.5px] text-[#6471a0]">
              {t('login.noAccount')}{' '}
              <button
                type="button"
                className="font-bold text-[#5b2eff] hover:text-[#4a22e0] hover:underline transition-colors"
              >
                {t('login.contactAdmin')}
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
