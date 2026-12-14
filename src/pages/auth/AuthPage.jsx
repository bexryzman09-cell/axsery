import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useStore } from '../../context/Store'
import { api } from '../../lib/api'
import { t } from '../../i18n'

function Captcha({ onChange }) {
  const [c, setC] = useState(null)
  const load = () => api('/captcha').then((d) => { setC(d); onChange({ captchaId: d.id, captcha: '' }) }).catch(() => {})
  useEffect(() => { load() }, []) // eslint-disable-line
  return (
    <div className="flex items-center gap-2">
      <div className="h-12 w-36 overflow-hidden rounded-md bg-white [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: c?.svg || '' }} />
      <button type="button" onClick={load} aria-label={t('Обновить')}><RefreshCw size={16} /></button>
      <input required className="input" placeholder={t('Символы с картинки')} onChange={(e) => onChange({ captchaId: c?.id, captcha: e.target.value })} />
    </div>
  )
}
function Pass({ value, onChange, placeholder }) {
  const [show, setShow] = useState(false)
  return <div className="relative"><input required type={show ? 'text' : 'password'} className="input pr-10" placeholder={placeholder} value={value} onChange={onChange} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-ash" aria-label="show">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
}
function SocialButtons({ onDone, setErr }) {
  const { providers } = useStore()
  const brand = 'flex h-11 w-80 items-center justify-center gap-3 rounded-md border border-neutral-300 text-sm font-medium transition hover:border-black dark:border-line dark:hover:border-white'
  return (
    <div className="space-y-2">
      <GoogleButton onDone={onDone} setErr={setErr} />
      {providers.mailru && <a href="/api/auth/oauth/mailru" className={`${brand} mx-auto`}><span className="grid h-5 w-5 place-items-center rounded-full bg-[#005ff9] text-[11px] font-bold text-white">@</span>{t('Войти через Mail.ru')}</a>}
    </div>
  )
}
function GoogleButton({ onDone, setErr }) {
  const { googleClientId: id, theme } = useStore()
  const ref = useRef(null)
  useEffect(() => {
    if (!id) return
    const init = () => { window.google.accounts.id.initialize({ client_id: id, callback: (r) => api('/auth/google', { method: 'POST', body: { credential: r.credential } }).then(onDone).catch((e) => setErr(e.message)) }); window.google.accounts.id.renderButton(ref.current, { theme: theme === 'dark' ? 'filled_black' : 'outline', size: 'large', width: 320, text: 'continue_with' }) }
    if (window.google?.accounts) return init()
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init; document.body.appendChild(s)
  }, [id]) // eslint-disable-line
  if (!id) return null
  return <div ref={ref} className="flex justify-center" />
}

export default function AuthPage() {
  const { user, signIn, providers, googleClientId } = useStore()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const [mode, setMode] = useState(params.get('mode') || 'login')
  const [f, setF] = useState({ login: '', email: '', phone: '+998 ', password: '', password2: '', code: '' })
  const [cap, setCap] = useState({}), [err, setErr] = useState(''), [info, setInfo] = useState(''), [busy, setBusy] = useState(false), [agree, setAgree] = useState(false)
  useEffect(() => {
    const tk = params.get('token'), er = params.get('error')
    if (er) setErr(er === 'blocked' ? t('Аккаунт заблокирован. Напишите в поддержку.') : t('Не удалось войти через соцсеть. Попробуйте ещё раз или другой способ.'))
    if (tk) { localStorage.setItem('ax_token', tk); api('/me').then((u) => signIn({ token: tk, user: u })).catch(() => setErr(t('Не удалось войти'))) }
  }, []) // eslint-disable-line
  if (user) return <Navigate to={params.get('next') || '/account'} />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const go = (m) => { setMode(m); setErr(''); setInfo('') }
  const done = (d) => { signIn(d); nav(params.get('next') || '/account') }
  const codeSent = (d, m) => { setF((x) => ({ ...x, email: d.email || x.email, code: '' })); go(m); setInfo(d.devCode ? t('Почта не настроена (режим разработки). Ваш код: {c}', { c: d.devCode }) : t('Мы отправили 6-значный код на {e}', { e: d.email || f.email })) }
  const run = (fn) => async (e) => { e.preventDefault(); setErr(''); setBusy(true); try { await fn() } catch (x) { setErr(t(x.message)); if (x.needVerify) codeSent(x, 'verify') } finally { setBusy(false) } }

  const submit = {
    login: run(async () => done(await api('/auth/login', { method: 'POST', body: { login: f.login, password: f.password } }))),
    register: run(async () => { if (!agree) throw new Error('Примите условия использования'); codeSent(await api('/auth/register', { method: 'POST', body: { ...f, ...cap } }), 'verify') }),
    verify: run(async () => done(await api('/auth/verify', { method: 'POST', body: { email: f.email, code: f.code } }))),
    forgot: run(async () => codeSent(await api('/auth/forgot', { method: 'POST', body: { email: f.email } }), 'reset')),
    reset: run(async () => done(await api('/auth/reset', { method: 'POST', body: { email: f.email, code: f.code, password: f.password, password2: f.password2 } }))),
  }
  const titles = { login: t('Вход'), register: t('Регистрация'), verify: t('Подтверждение почты'), forgot: t('Восстановление пароля'), reset: t('Новый пароль') }
  const resend = async () => { try { const d = await api('/auth/resend', { method: 'POST', body: { email: f.email, purpose: mode === 'reset' ? 'reset' : 'verify' } }); setInfo(d.devCode ? t('Почта не настроена (режим разработки). Ваш код: {c}', { c: d.devCode }) : t('Новый код отправлен')) } catch (x) { setErr(t(x.message)) } }
  const codeInput = <input required inputMode="numeric" maxLength={6} className="input text-center font-display text-3xl tracking-[0.5em]" placeholder="000000" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.replace(/\D/g, '') })} />

  return (
    <div className="grid min-h-[80vh] lg:grid-cols-2">
      <div className="relative hidden lg:block"><img src="/five-dark.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-black/40" /><p className="absolute bottom-10 left-10 font-display text-6xl text-white">Wear your<br />own legend.</p></div>
      <div className="flex items-center justify-center px-4 py-8 sm:py-12">
        <AnimatePresence mode="wait">
          <motion.form key={mode} onSubmit={submit[mode]} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="w-full max-w-sm space-y-3">
            <h1 className="font-display text-5xl">{titles[mode]}</h1>
            {mode === 'login' && <>
              <input required className="input" placeholder={t('Логин или почта')} value={f.login} onChange={set('login')} autoComplete="username" />
              <Pass value={f.password} onChange={set('password')} placeholder={t('Пароль')} />
              <button type="button" onClick={() => go('forgot')} className="text-sm underline">{t('Забыли пароль?')}</button>
            </>}
            {mode === 'register' && <>
              <input required className="input" placeholder={t('Логин (латиница)')} value={f.login} onChange={set('login')} />
              <input required type="email" className="input" placeholder={t('Почта')} value={f.email} onChange={set('email')} />
              <input required type="tel" className="input" placeholder="+998 90 123 45 67" value={f.phone} onChange={set('phone')} />
              <Pass value={f.password} onChange={set('password')} placeholder={t('Пароль (буквы и цифры, от 6)')} />
              <Pass value={f.password2} onChange={set('password2')} placeholder={t('Повторите пароль')} />
              {f.password2 && f.password !== f.password2 && <p className="text-xs text-red-500">{t('Пароли не совпадают')}</p>}
              <Captcha onChange={setCap} />
              <label className="flex gap-2 text-xs text-ash"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />{t('Я принимаю условия использования и политику конфиденциальности')}</label>
            </>}
            {mode === 'verify' && <><p className="text-sm text-ash">{t('Введите код из письма, отправленного на {e}', { e: f.email })}</p>{codeInput}</>}
            {mode === 'forgot' && <><p className="text-sm text-ash">{t('Укажите почту аккаунта — мы отправим код для сброса пароля')}</p><input required type="email" className="input" placeholder={t('Почта')} value={f.email} onChange={set('email')} /></>}
            {mode === 'reset' && <>{codeInput}<Pass value={f.password} onChange={set('password')} placeholder={t('Новый пароль')} /><Pass value={f.password2} onChange={set('password2')} placeholder={t('Повторите пароль')} /></>}
            {info && <p className="rounded-md bg-neutral-100 p-3 text-sm dark:bg-neutral-900">{info}</p>}
            {err && <p className="text-sm text-red-500">{err}</p>}
            <button disabled={busy} className="btn-main w-full disabled:opacity-50">{busy ? '…' : { login: t('Войти'), register: t('Создать аккаунт'), verify: t('Подтвердить'), forgot: t('Отправить код'), reset: t('Сохранить пароль') }[mode]}</button>
            {(mode === 'verify' || mode === 'reset') && <button type="button" onClick={resend} className="w-full text-sm underline">{t('Отправить код ещё раз')}</button>}
            {(mode === 'login' || mode === 'register') && <><div className="flex items-center gap-3 text-xs text-ash"><span className="h-px flex-1 bg-neutral-300 dark:bg-line" />{t('или')}<span className="h-px flex-1 bg-neutral-300 dark:bg-line" /></div><SocialButtons onDone={done} setErr={setErr} /></>}
            {(mode === 'login' || mode === 'register') && !googleClientId && !providers.mailru && <p className="text-center text-xs text-ash">{t('Вход через Google и Mail.ru включается в server/.env')}</p>}
            <p className="pt-2 text-center text-sm">
              {mode === 'login' ? <button type="button" onClick={() => go('register')} className="underline">{t('Нет аккаунта? Зарегистрироваться')}</button>
                : <button type="button" onClick={() => go('login')} className="underline">{t('Уже есть аккаунт? Войти')}</button>}
            </p>
            <p className="text-center text-xs"><Link to="/" className="text-ash">← {t('На главную')}</Link></p>
          </motion.form>
        </AnimatePresence>
      </div>
    </div>
  )
}
