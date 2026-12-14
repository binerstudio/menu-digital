/**
 * Invitación de RosenStudio (/i/<token>): el dueño elige su nombre de usuario y su contraseña
 * y entra directo a su panel. Hebreo por defecto, con los seis idiomas de la plataforma.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { Locale, Session } from '@/domain/types';
import { LOCALE_META } from '@/i18n';
import { navigate } from '@/app/router';
import { services } from '@/services';
import { getAccessToken } from '@/services/supabase/client';
import { ensureStylesheet } from '@/lib/assets';

type K =
  | 'welcome' | 'intro' | 'user' | 'userHint' | 'email' | 'emailHint' | 'password' | 'repeat' | 'pwHint' | 'accept' | 'submit' | 'busy'
  | 'done' | 'existing' | 'useThis' | 'invalid' | 'used' | 'expired' | 'notConfigured' | 'bad_username' | 'username_taken'
  | 'weak_password' | 'mismatch' | 'email_in_use' | 'bad_email' | 'generic';

const T: Record<Locale, Record<K, string>> = {
  he: {
    welcome: 'ברוכים הבאים ל-RosenStudio', intro: 'צרו שם משתמש וסיסמה כדי לנהל את {name}.', user: 'שם משתמש', userHint: 'אותיות באנגלית, מספרים, נקודה או מקף. איתו נכנסים.',
    email: 'מייל (לא חובה)', emailHint: 'כדי לשחזר את הסיסמה אם שוכחים אותה.', password: 'סיסמה', repeat: 'חזרה על הסיסמה', pwHint: 'לפחות 8 תווים, אותיות ומספרים.',
    accept: 'אני מאשר/ת את תנאי השירות של RosenStudio.', submit: 'יצירת הגישה שלי', busy: 'יוצרים…', done: 'מוכן! נכנסים לפאנל…',
    existing: 'כבר מחוברים בתור {email}.', useThis: 'להשתמש בחשבון הזה', invalid: 'הקישור לא תקין. בקשו מ-RosenStudio קישור חדש.',
    used: 'הקישור הזה כבר נוצל. אפשר להיכנס עם שם המשתמש והסיסמה.', expired: 'תוקף הקישור פג. בקשו מ-RosenStudio קישור חדש.',
    notConfigured: 'ההזמנה עדיין לא פעילה. ספרו ל-RosenStudio.', bad_username: 'שם המשתמש צריך 3–30 תווים: אותיות באנגלית, מספרים, נקודה או מקף.',
    username_taken: 'שם המשתמש הזה תפוס. נסו אחר.', weak_password: 'הסיסמה צריכה לפחות 8 תווים, עם אותיות ומספרים.', mismatch: 'הסיסמאות לא זהות.',
    email_in_use: 'כבר יש חשבון עם המייל הזה. השאירו את השדה ריק או השתמשו במייל אחר.', bad_email: 'המייל לא תקין.', generic: 'משהו לא עבד. נסו שוב.',
  },
  es: {
    welcome: 'Te damos la bienvenida a RosenStudio', intro: 'Creá tu nombre de usuario y tu contraseña para administrar {name}.', user: 'Nombre de usuario', userHint: 'Letras en inglés, números, punto o guion. Con él vas a entrar.',
    email: 'Correo (opcional)', emailHint: 'Para recuperar la contraseña si la olvidás.', password: 'Contraseña', repeat: 'Repetí la contraseña', pwHint: 'Al menos 8 caracteres, con letras y números.',
    accept: 'Acepto las condiciones del servicio de RosenStudio.', submit: 'Crear mi acceso', busy: 'Creando…', done: '¡Listo! Entrando a tu panel…',
    existing: 'Ya tenés la sesión iniciada como {email}.', useThis: 'Usar esta cuenta', invalid: 'El enlace no es válido. Pedile uno nuevo a RosenStudio.',
    used: 'Este enlace ya se usó. Entrá con tu usuario y tu contraseña.', expired: 'El enlace venció. Pedile uno nuevo a RosenStudio.',
    notConfigured: 'La invitación todavía no está activa. Avisale a RosenStudio.', bad_username: 'El usuario necesita de 3 a 30 caracteres: letras en inglés, números, punto o guion.',
    username_taken: 'Ese nombre de usuario ya existe. Probá otro.', weak_password: 'La contraseña necesita al menos 8 caracteres, con letras y números.', mismatch: 'Las contraseñas no coinciden.',
    email_in_use: 'Ya hay una cuenta con ese correo. Dejá el campo vacío o usá otro.', bad_email: 'El correo no es válido.', generic: 'Algo no funcionó. Probá de nuevo.',
  },
  en: {
    welcome: 'Welcome to RosenStudio', intro: 'Create your username and password to manage {name}.', user: 'Username', userHint: 'English letters, numbers, dot or dash. You will use it to sign in.',
    email: 'Email (optional)', emailHint: 'To recover your password if you forget it.', password: 'Password', repeat: 'Repeat password', pwHint: 'At least 8 characters, letters and numbers.',
    accept: 'I accept the RosenStudio terms of service.', submit: 'Create my access', busy: 'Creating…', done: 'Done! Opening your panel…',
    existing: 'You are already signed in as {email}.', useThis: 'Use this account', invalid: 'This link is not valid. Ask RosenStudio for a new one.',
    used: 'This link was already used. Sign in with your username and password.', expired: 'This link has expired. Ask RosenStudio for a new one.',
    notConfigured: 'The invitation is not active yet. Please tell RosenStudio.', bad_username: 'The username needs 3–30 characters: English letters, numbers, dot or dash.',
    username_taken: 'That username is taken. Try another one.', weak_password: 'The password needs at least 8 characters, with letters and numbers.', mismatch: 'The passwords do not match.',
    email_in_use: 'There is already an account with that email. Leave it empty or use another one.', bad_email: 'The email is not valid.', generic: 'Something went wrong. Please try again.',
  },
  ru: {
    welcome: 'Добро пожаловать в RosenStudio', intro: 'Создайте имя пользователя и пароль для управления {name}.', user: 'Имя пользователя', userHint: 'Латинские буквы, цифры, точка или дефис. С ним вы будете входить.',
    email: 'Email (необязательно)', emailHint: 'Чтобы восстановить пароль, если забудете.', password: 'Пароль', repeat: 'Повторите пароль', pwHint: 'Минимум 8 символов, буквы и цифры.',
    accept: 'Я принимаю условия обслуживания RosenStudio.', submit: 'Создать доступ', busy: 'Создаём…', done: 'Готово! Открываем вашу панель…',
    existing: 'Вы уже вошли как {email}.', useThis: 'Использовать этот аккаунт', invalid: 'Ссылка недействительна. Попросите у RosenStudio новую.',
    used: 'Эта ссылка уже использована. Войдите с именем пользователя и паролем.', expired: 'Срок действия ссылки истёк. Попросите у RosenStudio новую.',
    notConfigured: 'Приглашение ещё не активно. Сообщите RosenStudio.', bad_username: 'Имя пользователя: 3–30 символов, латинские буквы, цифры, точка или дефис.',
    username_taken: 'Это имя пользователя занято. Попробуйте другое.', weak_password: 'Пароль: минимум 8 символов, буквы и цифры.', mismatch: 'Пароли не совпадают.',
    email_in_use: 'С этим email уже есть аккаунт. Оставьте поле пустым или укажите другой.', bad_email: 'Неверный email.', generic: 'Что-то пошло не так. Попробуйте ещё раз.',
  },
  fr: {
    welcome: 'Bienvenue chez RosenStudio', intro: 'Créez votre nom d’utilisateur et votre mot de passe pour gérer {name}.', user: 'Nom d’utilisateur', userHint: 'Lettres latines, chiffres, point ou tiret. Vous l’utiliserez pour vous connecter.',
    email: 'E-mail (facultatif)', emailHint: 'Pour récupérer votre mot de passe en cas d’oubli.', password: 'Mot de passe', repeat: 'Répétez le mot de passe', pwHint: 'Au moins 8 caractères, lettres et chiffres.',
    accept: 'J’accepte les conditions du service RosenStudio.', submit: 'Créer mon accès', busy: 'Création…', done: 'C’est prêt ! Ouverture de votre panneau…',
    existing: 'Vous êtes déjà connecté en tant que {email}.', useThis: 'Utiliser ce compte', invalid: 'Ce lien n’est pas valide. Demandez-en un nouveau à RosenStudio.',
    used: 'Ce lien a déjà été utilisé. Connectez-vous avec votre nom d’utilisateur et votre mot de passe.', expired: 'Ce lien a expiré. Demandez-en un nouveau à RosenStudio.',
    notConfigured: 'L’invitation n’est pas encore active. Prévenez RosenStudio.', bad_username: 'Le nom d’utilisateur doit avoir 3 à 30 caractères : lettres latines, chiffres, point ou tiret.',
    username_taken: 'Ce nom d’utilisateur est déjà pris. Essayez-en un autre.', weak_password: 'Le mot de passe doit avoir au moins 8 caractères, avec lettres et chiffres.', mismatch: 'Les mots de passe ne correspondent pas.',
    email_in_use: 'Un compte existe déjà avec cet e-mail. Laissez le champ vide ou utilisez-en un autre.', bad_email: 'L’e-mail n’est pas valide.', generic: 'Une erreur est survenue. Réessayez.',
  },
  ar: {
    welcome: 'مرحبًا بك في RosenStudio', intro: 'أنشئ اسم المستخدم وكلمة المرور لإدارة {name}.', user: 'اسم المستخدم', userHint: 'أحرف إنجليزية وأرقام ونقطة أو شرطة. ستستخدمه لتسجيل الدخول.',
    email: 'البريد الإلكتروني (اختياري)', emailHint: 'لاستعادة كلمة المرور إذا نسيتها.', password: 'كلمة المرور', repeat: 'أعد كتابة كلمة المرور', pwHint: '8 أحرف على الأقل، أحرف وأرقام.',
    accept: 'أوافق على شروط خدمة RosenStudio.', submit: 'إنشاء حسابي', busy: 'جارٍ الإنشاء…', done: 'تم! جارٍ فتح لوحتك…',
    existing: 'أنت مسجل الدخول بالفعل باسم {email}.', useThis: 'استخدام هذا الحساب', invalid: 'الرابط غير صالح. اطلب رابطًا جديدًا من RosenStudio.',
    used: 'تم استخدام هذا الرابط من قبل. سجّل الدخول باسم المستخدم وكلمة المرور.', expired: 'انتهت صلاحية الرابط. اطلب رابطًا جديدًا من RosenStudio.',
    notConfigured: 'الدعوة غير مفعّلة بعد. أخبر RosenStudio.', bad_username: 'اسم المستخدم من 3 إلى 30 حرفًا: أحرف إنجليزية وأرقام ونقطة أو شرطة.',
    username_taken: 'اسم المستخدم هذا مستخدم. جرّب اسمًا آخر.', weak_password: 'كلمة المرور تحتاج 8 أحرف على الأقل، مع أحرف وأرقام.', mismatch: 'كلمتا المرور غير متطابقتين.',
    email_in_use: 'يوجد حساب بهذا البريد بالفعل. اترك الحقل فارغًا أو استخدم بريدًا آخر.', bad_email: 'البريد الإلكتروني غير صالح.', generic: 'حدث خطأ. حاول مرة أخرى.',
  },
};
const ORDER: Locale[] = ['he', 'es', 'en', 'ru', 'fr', 'ar'];

interface Info { valid: boolean; reason?: string; name?: string; slug?: string; email?: string; hasSite?: boolean; hasMenu?: boolean }

export default function InvitePage({ token }: { token: string }) {
  const [l, setL] = useState<Locale>('he');
  const t = (k: K, v: Record<string, string> = {}) => T[l][k].replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
  const [info, setInfo] = useState<Info | 'notConfigured' | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [f, setF] = useState({ username: '', email: '', password: '', repeat: '', accept: false });
  const [error, setError] = useState<K | ''>('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    ensureStylesheet('panel');
    document.title = 'RosenStudio';
    fetch(`/api/rs/invite?t=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (d.error === 'not_configured') return setInfo('notConfigured');
        setInfo(r.ok ? d : { valid: false, reason: 'invalid' });
        if (d.email) setF((x) => ({ ...x, email: d.email }));
      })
      .catch(() => setInfo({ valid: false, reason: 'invalid' }));
    services.auth.getSession().then(setSession);
  }, [token]);

  useEffect(() => {
    document.documentElement.lang = l;
    document.documentElement.dir = LOCALE_META[l].dir;
  }, [l]);

  function goPanel(i: Info) {
    navigate(i.hasSite ? `/w/${i.slug}/admin` : `/m/${i.slug}/admin`, { replace: true });
  }

  async function submit(e: FormEvent, useSession = false) {
    e.preventDefault();
    if (!info || info === 'notConfigured') return;
    setError('');
    if (!useSession) {
      const u = f.username.trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,30}$/.test(u)) return setError('bad_username');
      if (f.password.length < 8 || !/\d/.test(f.password) || !/\p{L}/u.test(f.password)) return setError('weak_password');
      if (f.password !== f.repeat) return setError('mismatch');
    }
    setBusy(true);
    const token_ = useSession ? await getAccessToken() : null;
    const res = await fetch('/api/rs/invite', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token_ ? { authorization: `Bearer ${token_}` } : {}) },
      body: JSON.stringify({ token, username: f.username.trim().toLowerCase(), email: f.email.trim(), password: f.password }),
    }).catch(() => null);
    const d = res ? await res.json().catch(() => ({})) : {};
    if (!res || !res.ok) {
      setBusy(false);
      const code = d.error as K;
      return setError(code === 'not_configured' ? 'notConfigured' : (code in T.he ? code : 'generic'));
    }
    setDone(true);
    if (!useSession) await services.auth.signIn(f.username.trim().toLowerCase(), f.password);
    setTimeout(() => goPanel(d), 600);
  }

  const card = (body: ReactNode) => (
    <div className="ed rs rs-auth rs-invitepage">
      <div className="rs-langs" role="group">
        {ORDER.map((x) => (
          <button key={x} type="button" lang={x} className={x === l ? 'is-on' : ''} onClick={() => setL(x)}>{LOCALE_META[x].native}</button>
        ))}
      </div>
      <div className="auth__card">
        <p className="rs-brand">RosenStudio</p>
        {body}
      </div>
    </div>
  );

  if (!info) return <div className="ed-loading" aria-busy="true" />;
  if (info === 'notConfigured') return card(<p>{t('notConfigured')}</p>);
  if (!info.valid) return card(<p>{t((info.reason as K) in T.he ? (info.reason as K) : 'invalid')}</p>);
  if (done) return card(<p className="rs-done">{t('done')}</p>);

  return card(
    <>
      <h1>{t('welcome')}</h1>
      <p className="ed-muted">{t('intro', { name: info.name ?? '' })}</p>
      {session ? (
        <form onSubmit={(e) => submit(e, true)} className="rs-invite">
          <p className="note">{t('existing', { email: session.email })}</p>
          <label className="rs-check"><input type="checkbox" required checked={f.accept} onChange={(e) => setF({ ...f, accept: e.target.checked })} /> {t('accept')}</label>
          {error && <p className="form__error" role="alert">{t(error)}</p>}
          <button type="submit" className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>{busy ? t('busy') : t('useThis')}</button>
        </form>
      ) : (
        <form onSubmit={(e) => submit(e)} className="rs-invite">
          <label className="field">
            <span>{t('user')}</span>
            <input dir="ltr" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" required value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase().replace(/\s/g, '') })} />
            <small className="ed-muted">{t('userHint')}</small>
          </label>
          <label className="field">
            <span>{t('email')}</span>
            <input dir="ltr" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            <small className="ed-muted">{t('emailHint')}</small>
          </label>
          <label className="field">
            <span>{t('password')}</span>
            <input dir="ltr" type="password" autoComplete="new-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            <small className="ed-muted">{t('pwHint')}</small>
          </label>
          <label className="field">
            <span>{t('repeat')}</span>
            <input dir="ltr" type="password" autoComplete="new-password" required value={f.repeat} onChange={(e) => setF({ ...f, repeat: e.target.value })} />
          </label>
          <label className="rs-check"><input type="checkbox" required checked={f.accept} onChange={(e) => setF({ ...f, accept: e.target.checked })} /> {t('accept')}</label>
          {error && <p className="form__error" role="alert">{t(error)}</p>}
          <button type="submit" className="ed-btn ed-btn--primary ed-btn--block" disabled={busy}>{busy ? t('busy') : t('submit')}</button>
        </form>
      )}
    </>,
  );
}
