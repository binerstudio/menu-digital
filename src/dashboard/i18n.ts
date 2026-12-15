/** Textos del Business Dashboard (hebreo primero; español, inglés y ruso). */
import { useCallback, useEffect, useState } from 'react';

export type DashLocale = 'he' | 'es' | 'en' | 'ru';
export const DASH_LOCALES: { id: DashLocale; name: string }[] = [
  { id: 'he', name: 'עברית' },
  { id: 'es', name: 'Español' },
  { id: 'en', name: 'English' },
  { id: 'ru', name: 'Русский' },
];

const es = {
  tagline: 'Tu negocio en números, simple como una calculadora.',
  login: 'Entrar', signup: 'Crear cuenta', toLogin: 'Ya tengo cuenta', toSignup: 'Crear una cuenta nueva',
  username: 'Nombre de usuario', userOrEmail: 'Usuario o correo', password: 'Contraseña', repeatPassword: 'Repetí la contraseña',
  email: 'Correo (opcional)', emailHint: 'Solo sirve para recuperar la contraseña.', businessName: 'Nombre del negocio',
  usernameHint: 'Letras en inglés, números, punto o guion.', passwordHint: 'Mínimo 8 caracteres, con letras y números.',
  free: 'Gratis. Tus datos son solo tuyos.',
  e_invalid_credentials: 'Usuario o contraseña incorrectos.', e_username_taken: 'Ese nombre de usuario ya existe. Probá otro.',
  e_bad_username: 'El usuario solo puede tener letras en inglés, números, punto o guion (3 a 30).', e_weak_password: 'La contraseña necesita 8 caracteres, con letras y números.',
  e_bad_email: 'Revisá el correo.', e_email_in_use: 'Ese correo ya tiene una cuenta.', e_rate_limited: 'Demasiados intentos. Probá en un rato.',
  e_not_configured: 'El dashboard todavía no está activado.', e_network: 'Sin conexión. Probá de nuevo.', e_mismatch: 'Las contraseñas no coinciden.', e_generic: 'Algo salió mal. Probá de nuevo.',
  day: 'Día', week: 'Semana', month: 'Mes', year: 'Año', today: 'Hoy', yesterday: 'Ayer', thisWeek: 'Esta semana',
  profit: 'Ganancia', income: 'Ingresos', expenses: 'Gastos', customers: 'Clientes', avgTicket: 'Promedio por cliente',
  vsDay: 'vs. el día anterior', vsWeek: 'vs. la semana anterior', vsMonth: 'vs. el mes anterior', vsYear: 'vs. el año anterior', noPrev: 'Sin datos para comparar',
  up: 'subió', down: 'bajó', same: 'igual',
  incomeVsExpenses: 'Ingresos y gastos', byCategory: 'Por categoría', showTable: 'Ver como tabla', showChart: 'Ver gráfico', period: 'Período',
  movements: 'Movimientos', empty: 'Todavía no hay nada en este período. Tocá + para anotar el primer movimiento.',
  add: 'Agregar', save: 'Guardar', cancel: 'Cancelar', delete: 'Borrar', edit: 'Editar', close: 'Cerrar',
  kindIncome: 'Ingreso', kindExpense: 'Gasto', kindCustomers: 'Clientes', amount: 'Monto', count: 'Cantidad de clientes',
  calcHint: 'Podés sumar varios: 120+80+45', category: 'Categoría', newCategory: 'Nueva categoría', date: 'Fecha', note: 'Nota (opcional)',
  repeat: 'Repetir cada mes', repeatHint: 'Para lo fijo: alquiler, sueldos, abonos.', monthly: 'Cada mes', stopRepeat: 'Dejar de repetir desde este mes',
  settings: 'Ajustes', categories: 'Categorías', currency: 'Moneda', language: 'Idioma', logout: 'Salir', exportCsv: 'Descargar (Excel / CSV)',
  hide: 'Ocultar', show: 'Mostrar', hidden: 'Ocultas', noCategory: 'Sin categoría', ofTotal: 'del total', total: 'Total',
  demo: 'Modo demostración: los datos quedan solo en este dispositivo.', saved: 'Guardado', deleted: 'Borrado',
  confirmDelete: '¿Borrar este movimiento?', recurringNote: 'Se repite cada mes', prev: 'Anterior', next: 'Siguiente',
  legend: 'Referencias', profitShort: 'Ganancia',
  hello: 'Hola', navHome: 'Inicio', navSales: 'Ventas', navExpenses: 'Gastos', navEmployees: 'Empleados', navStats: 'Estadísticas', navHistory: 'Historial',
  quickAdd: 'Acción rápida', noChange: 'Sin cambio', margin: 'Margen de ganancia', expenseRatio: 'Gastos sobre ventas', customersGoal: 'Clientes vs. período anterior',
  trend: 'Tendencia', peak: 'Pico', recent: 'Últimos movimientos', seeAll: 'Ver todo', alerts: 'Avisos', overview: 'Resumen', netProfit: 'Ganancia neta',
  alertExpUp: 'Los gastos subieron {p} {vs}.', alertIncUp: 'Las ventas subieron {p} {vs}.', alertIncDown: 'Las ventas bajaron {p} {vs}.',
  alertBest: 'Mejor período: {d} con {m} en ventas.', alertTopCat: 'Tu gasto más grande es {c}: {p} del total.', alertLoss: 'Este período gastaste más de lo que vendiste.',
  alertEmpty: 'Anotá ventas y gastos y acá vas a ver avisos útiles.', expensesBy: 'Gastos por categoría', salesBy: 'Ventas por categoría', salesTrend: 'Ventas en el tiempo', expensesTrend: 'Gastos en el tiempo',
  employees: 'Empleados', addEmployee: 'Agregar empleado', editEmployee: 'Editar empleado', empName: 'Nombre', role: 'Puesto', rate: 'Tarifa', payType: 'Tipo de pago',
  payMonthly: 'Mensual', payHourly: 'Por hora', perMonth: '/ mes', perHour: '/ hora', logPay: 'Registrar horas y pago', hours: 'Horas trabajadas', payAmount: 'Monto a pagar',
  paidPeriod: 'Pagado en el período', payroll: 'Sueldos del período', activeEmployees: 'Empleados', noEmployees: 'Todavía no agregaste empleados. Agregalos para registrar horas y pagos.',
  confirmEmployee: '¿Borrar a {n}? Los pagos ya registrados quedan en gastos.', salaryCat: 'Sueldos', payNote: '{n} · {h} h', payNoteMonth: '{n} · sueldo', actions: 'Acciones',
  hShort: 'h', lastPay: 'Último pago', never: 'Sin pagos', salesCount: 'Ventas del período', share: 'Parte',
};
type Key = keyof typeof es;

const he: Record<Key, string> = {
  tagline: 'העסק שלך במספרים, פשוט כמו מחשבון.',
  login: 'כניסה', signup: 'יצירת חשבון', toLogin: 'כבר יש לי חשבון', toSignup: 'יצירת חשבון חדש',
  username: 'שם משתמש', userOrEmail: 'שם משתמש או מייל', password: 'סיסמה', repeatPassword: 'חזרה על הסיסמה',
  email: 'מייל (לא חובה)', emailHint: 'רק כדי לשחזר את הסיסמה.', businessName: 'שם העסק',
  usernameHint: 'אותיות באנגלית, מספרים, נקודה או מקף.', passwordHint: 'לפחות 8 תווים, אותיות ומספרים.',
  free: 'בחינם. הנתונים שלך שייכים רק לך.',
  e_invalid_credentials: 'שם משתמש או סיסמה שגויים.', e_username_taken: 'שם המשתמש תפוס. נסו אחר.',
  e_bad_username: 'שם משתמש: אותיות באנגלית, מספרים, נקודה או מקף (3 עד 30).', e_weak_password: 'הסיסמה צריכה 8 תווים לפחות, עם אותיות ומספרים.',
  e_bad_email: 'בדקו את המייל.', e_email_in_use: 'למייל הזה כבר יש חשבון.', e_rate_limited: 'יותר מדי ניסיונות. נסו שוב בעוד זמן מה.',
  e_not_configured: 'הדשבורד עדיין לא הופעל.', e_network: 'אין חיבור. נסו שוב.', e_mismatch: 'הסיסמאות לא תואמות.', e_generic: 'משהו השתבש. נסו שוב.',
  day: 'יום', week: 'שבוע', month: 'חודש', year: 'שנה', today: 'היום', yesterday: 'אתמול', thisWeek: 'השבוע',
  profit: 'רווח', income: 'הכנסות', expenses: 'הוצאות', customers: 'לקוחות', avgTicket: 'ממוצע ללקוח',
  vsDay: 'לעומת היום הקודם', vsWeek: 'לעומת השבוע הקודם', vsMonth: 'לעומת החודש הקודם', vsYear: 'לעומת השנה הקודמת', noPrev: 'אין נתונים להשוואה',
  up: 'עלייה', down: 'ירידה', same: 'ללא שינוי',
  incomeVsExpenses: 'הכנסות והוצאות', byCategory: 'לפי קטגוריה', showTable: 'תצוגת טבלה', showChart: 'תצוגת גרף', period: 'תקופה',
  movements: 'תנועות', empty: 'עוד אין כלום בתקופה הזו. לחצו על + כדי לרשום את התנועה הראשונה.',
  add: 'הוספה', save: 'שמירה', cancel: 'ביטול', delete: 'מחיקה', edit: 'עריכה', close: 'סגירה',
  kindIncome: 'הכנסה', kindExpense: 'הוצאה', kindCustomers: 'לקוחות', amount: 'סכום', count: 'מספר לקוחות',
  calcHint: 'אפשר לחבר כמה סכומים: 120+80+45', category: 'קטגוריה', newCategory: 'קטגוריה חדשה', date: 'תאריך', note: 'הערה (לא חובה)',
  repeat: 'לחזור כל חודש', repeatHint: 'להוצאות קבועות: שכירות, משכורות, מנויים.', monthly: 'כל חודש', stopRepeat: 'להפסיק לחזור מהחודש הזה',
  settings: 'הגדרות', categories: 'קטגוריות', currency: 'מטבע', language: 'שפה', logout: 'יציאה', exportCsv: 'הורדה (Excel / CSV)',
  hide: 'הסתרה', show: 'הצגה', hidden: 'מוסתרות', noCategory: 'ללא קטגוריה', ofTotal: 'מהסך הכול', total: 'סך הכול',
  demo: 'מצב הדגמה: הנתונים נשמרים רק במכשיר הזה.', saved: 'נשמר', deleted: 'נמחק',
  confirmDelete: 'למחוק את התנועה?', recurringNote: 'חוזר כל חודש', prev: 'הקודם', next: 'הבא',
  legend: 'מקרא', profitShort: 'רווח',
  hello: 'שלום', navHome: 'ראשי', navSales: 'מכירות', navExpenses: 'הוצאות', navEmployees: 'עובדים', navStats: 'סטטיסטיקות', navHistory: 'היסטוריה',
  quickAdd: 'פעולה מהירה', noChange: 'ללא שינוי', margin: 'שולי רווח', expenseRatio: 'הוצאות מתוך המכירות', customersGoal: 'לקוחות לעומת התקופה הקודמת',
  trend: 'מגמה', peak: 'שיא', recent: 'תנועות אחרונות', seeAll: 'הכל', alerts: 'התראות', overview: 'סיכום', netProfit: 'רווח נקי',
  alertExpUp: 'ההוצאות עלו ב־{p} {vs}.', alertIncUp: 'המכירות עלו ב־{p} {vs}.', alertIncDown: 'המכירות ירדו ב־{p} {vs}.',
  alertBest: 'התקופה הכי טובה: {d} עם {m} במכירות.', alertTopCat: 'ההוצאה הגדולה שלך היא {c}: {p} מהסך הכול.', alertLoss: 'בתקופה הזו ההוצאות גדולות מהמכירות.',
  alertEmpty: 'רשמו מכירות והוצאות וכאן יופיעו התראות שימושיות.', expensesBy: 'הוצאות לפי קטגוריה', salesBy: 'מכירות לפי קטגוריה', salesTrend: 'מכירות לאורך זמן', expensesTrend: 'הוצאות לאורך זמן',
  employees: 'עובדים', addEmployee: 'הוספת עובד', editEmployee: 'עריכת עובד', empName: 'שם', role: 'תפקיד', rate: 'תעריף', payType: 'סוג תשלום',
  payMonthly: 'חודשי', payHourly: 'לפי שעה', perMonth: '/ חודש', perHour: '/ שעה', logPay: 'רישום שעות ותשלום', hours: 'שעות עבודה', payAmount: 'סכום לתשלום',
  paidPeriod: 'שולם בתקופה', payroll: 'משכורות בתקופה', activeEmployees: 'עובדים', noEmployees: 'עוד לא הוספתם עובדים. הוסיפו אותם כדי לרשום שעות ותשלומים.',
  confirmEmployee: 'למחוק את {n}? התשלומים שכבר נרשמו נשארים בהוצאות.', salaryCat: 'משכורות', payNote: '{n} · {h} ש׳', payNoteMonth: '{n} · משכורת', actions: 'פעולות',
  hShort: 'ש׳', lastPay: 'תשלום אחרון', never: 'ללא תשלומים', salesCount: 'מכירות בתקופה', share: 'חלק',
};

const en: Record<Key, string> = {
  tagline: 'Your business in numbers, as simple as a calculator.',
  login: 'Sign in', signup: 'Create account', toLogin: 'I already have an account', toSignup: 'Create a new account',
  username: 'Username', userOrEmail: 'Username or email', password: 'Password', repeatPassword: 'Repeat password',
  email: 'Email (optional)', emailHint: 'Only used to recover your password.', businessName: 'Business name',
  usernameHint: 'English letters, numbers, dot or hyphen.', passwordHint: 'At least 8 characters, letters and numbers.',
  free: 'Free. Your data belongs only to you.',
  e_invalid_credentials: 'Wrong username or password.', e_username_taken: 'That username is taken. Try another.',
  e_bad_username: 'Username: English letters, numbers, dot or hyphen (3 to 30).', e_weak_password: 'Password needs 8+ characters with letters and numbers.',
  e_bad_email: 'Check the email.', e_email_in_use: 'That email already has an account.', e_rate_limited: 'Too many attempts. Try again later.',
  e_not_configured: 'The dashboard is not enabled yet.', e_network: 'No connection. Try again.', e_mismatch: 'Passwords don’t match.', e_generic: 'Something went wrong. Try again.',
  day: 'Day', week: 'Week', month: 'Month', year: 'Year', today: 'Today', yesterday: 'Yesterday', thisWeek: 'This week',
  profit: 'Profit', income: 'Income', expenses: 'Expenses', customers: 'Customers', avgTicket: 'Average per customer',
  vsDay: 'vs. previous day', vsWeek: 'vs. previous week', vsMonth: 'vs. previous month', vsYear: 'vs. previous year', noPrev: 'Nothing to compare yet',
  up: 'up', down: 'down', same: 'no change',
  incomeVsExpenses: 'Income and expenses', byCategory: 'By category', showTable: 'Show as table', showChart: 'Show chart', period: 'Period',
  movements: 'Entries', empty: 'Nothing in this period yet. Tap + to log your first entry.',
  add: 'Add', save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', close: 'Close',
  kindIncome: 'Income', kindExpense: 'Expense', kindCustomers: 'Customers', amount: 'Amount', count: 'Number of customers',
  calcHint: 'You can add several: 120+80+45', category: 'Category', newCategory: 'New category', date: 'Date', note: 'Note (optional)',
  repeat: 'Repeat every month', repeatHint: 'For fixed items: rent, salaries, subscriptions.', monthly: 'Monthly', stopRepeat: 'Stop repeating from this month',
  settings: 'Settings', categories: 'Categories', currency: 'Currency', language: 'Language', logout: 'Sign out', exportCsv: 'Download (Excel / CSV)',
  hide: 'Hide', show: 'Show', hidden: 'Hidden', noCategory: 'No category', ofTotal: 'of total', total: 'Total',
  demo: 'Demo mode: data stays on this device only.', saved: 'Saved', deleted: 'Deleted',
  confirmDelete: 'Delete this entry?', recurringNote: 'Repeats monthly', prev: 'Previous', next: 'Next',
  legend: 'Legend', profitShort: 'Profit',
  hello: 'Hi', navHome: 'Home', navSales: 'Sales', navExpenses: 'Expenses', navEmployees: 'Employees', navStats: 'Statistics', navHistory: 'History',
  quickAdd: 'Quick action', noChange: 'No change', margin: 'Profit margin', expenseRatio: 'Expenses vs sales', customersGoal: 'Customers vs previous period',
  trend: 'Trend', peak: 'Peak', recent: 'Latest entries', seeAll: 'See all', alerts: 'Alerts', overview: 'Overview', netProfit: 'Net profit',
  alertExpUp: 'Expenses went up {p} {vs}.', alertIncUp: 'Sales went up {p} {vs}.', alertIncDown: 'Sales went down {p} {vs}.',
  alertBest: 'Best period: {d} with {m} in sales.', alertTopCat: 'Your biggest expense is {c}: {p} of the total.', alertLoss: 'This period you spent more than you sold.',
  alertEmpty: 'Log sales and expenses and useful alerts will show up here.', expensesBy: 'Expenses by category', salesBy: 'Sales by category', salesTrend: 'Sales over time', expensesTrend: 'Expenses over time',
  employees: 'Employees', addEmployee: 'Add employee', editEmployee: 'Edit employee', empName: 'Name', role: 'Role', rate: 'Rate', payType: 'Pay type',
  payMonthly: 'Monthly', payHourly: 'Hourly', perMonth: '/ month', perHour: '/ hour', logPay: 'Log hours & pay', hours: 'Hours worked', payAmount: 'Amount to pay',
  paidPeriod: 'Paid this period', payroll: 'Payroll this period', activeEmployees: 'Employees', noEmployees: 'No employees yet. Add them to log hours and payments.',
  confirmEmployee: 'Delete {n}? Payments already logged stay in expenses.', salaryCat: 'Salaries', payNote: '{n} · {h} h', payNoteMonth: '{n} · salary', actions: 'Actions',
  hShort: 'h', lastPay: 'Last payment', never: 'No payments', salesCount: 'Sales this period', share: 'Share',
};

const ru: Record<Key, string> = {
  tagline: 'Ваш бизнес в цифрах — просто, как калькулятор.',
  login: 'Войти', signup: 'Создать аккаунт', toLogin: 'У меня уже есть аккаунт', toSignup: 'Создать новый аккаунт',
  username: 'Имя пользователя', userOrEmail: 'Имя пользователя или email', password: 'Пароль', repeatPassword: 'Повторите пароль',
  email: 'Email (необязательно)', emailHint: 'Только для восстановления пароля.', businessName: 'Название бизнеса',
  usernameHint: 'Латинские буквы, цифры, точка или дефис.', passwordHint: 'Минимум 8 символов, буквы и цифры.',
  free: 'Бесплатно. Ваши данные принадлежат только вам.',
  e_invalid_credentials: 'Неверное имя пользователя или пароль.', e_username_taken: 'Это имя занято. Попробуйте другое.',
  e_bad_username: 'Имя: латинские буквы, цифры, точка или дефис (от 3 до 30).', e_weak_password: 'Пароль: минимум 8 символов, буквы и цифры.',
  e_bad_email: 'Проверьте email.', e_email_in_use: 'На этот email уже есть аккаунт.', e_rate_limited: 'Слишком много попыток. Попробуйте позже.',
  e_not_configured: 'Дашборд ещё не включён.', e_network: 'Нет соединения. Попробуйте снова.', e_mismatch: 'Пароли не совпадают.', e_generic: 'Что-то пошло не так. Попробуйте снова.',
  day: 'День', week: 'Неделя', month: 'Месяц', year: 'Год', today: 'Сегодня', yesterday: 'Вчера', thisWeek: 'Эта неделя',
  profit: 'Прибыль', income: 'Доходы', expenses: 'Расходы', customers: 'Клиенты', avgTicket: 'Средний чек',
  vsDay: 'к предыдущему дню', vsWeek: 'к прошлой неделе', vsMonth: 'к прошлому месяцу', vsYear: 'к прошлому году', noPrev: 'Пока не с чем сравнить',
  up: 'рост', down: 'снижение', same: 'без изменений',
  incomeVsExpenses: 'Доходы и расходы', byCategory: 'По категориям', showTable: 'Показать таблицу', showChart: 'Показать график', period: 'Период',
  movements: 'Операции', empty: 'В этом периоде пока пусто. Нажмите +, чтобы записать первую операцию.',
  add: 'Добавить', save: 'Сохранить', cancel: 'Отмена', delete: 'Удалить', edit: 'Изменить', close: 'Закрыть',
  kindIncome: 'Доход', kindExpense: 'Расход', kindCustomers: 'Клиенты', amount: 'Сумма', count: 'Количество клиентов',
  calcHint: 'Можно сложить несколько: 120+80+45', category: 'Категория', newCategory: 'Новая категория', date: 'Дата', note: 'Заметка (необязательно)',
  repeat: 'Повторять каждый месяц', repeatHint: 'Для постоянных: аренда, зарплаты, подписки.', monthly: 'Ежемесячно', stopRepeat: 'Перестать повторять с этого месяца',
  settings: 'Настройки', categories: 'Категории', currency: 'Валюта', language: 'Язык', logout: 'Выйти', exportCsv: 'Скачать (Excel / CSV)',
  hide: 'Скрыть', show: 'Показать', hidden: 'Скрытые', noCategory: 'Без категории', ofTotal: 'от общей суммы', total: 'Итого',
  demo: 'Демо-режим: данные хранятся только на этом устройстве.', saved: 'Сохранено', deleted: 'Удалено',
  confirmDelete: 'Удалить эту операцию?', recurringNote: 'Повторяется ежемесячно', prev: 'Назад', next: 'Вперёд',
  legend: 'Обозначения', profitShort: 'Прибыль',
  hello: 'Привет', navHome: 'Главная', navSales: 'Продажи', navExpenses: 'Расходы', navEmployees: 'Сотрудники', navStats: 'Статистика', navHistory: 'История',
  quickAdd: 'Быстрое действие', noChange: 'Без изменений', margin: 'Маржа прибыли', expenseRatio: 'Расходы к продажам', customersGoal: 'Клиенты к прошлому периоду',
  trend: 'Динамика', peak: 'Пик', recent: 'Последние операции', seeAll: 'Все', alerts: 'Уведомления', overview: 'Обзор', netProfit: 'Чистая прибыль',
  alertExpUp: 'Расходы выросли на {p} {vs}.', alertIncUp: 'Продажи выросли на {p} {vs}.', alertIncDown: 'Продажи снизились на {p} {vs}.',
  alertBest: 'Лучший период: {d} — {m} продаж.', alertTopCat: 'Самый большой расход — {c}: {p} от общей суммы.', alertLoss: 'В этом периоде расходы больше продаж.',
  alertEmpty: 'Записывайте продажи и расходы — здесь появятся полезные уведомления.', expensesBy: 'Расходы по категориям', salesBy: 'Продажи по категориям', salesTrend: 'Продажи во времени', expensesTrend: 'Расходы во времени',
  employees: 'Сотрудники', addEmployee: 'Добавить сотрудника', editEmployee: 'Изменить сотрудника', empName: 'Имя', role: 'Должность', rate: 'Ставка', payType: 'Тип оплаты',
  payMonthly: 'Ежемесячно', payHourly: 'Почасово', perMonth: '/ мес.', perHour: '/ час', logPay: 'Часы и оплата', hours: 'Отработано часов', payAmount: 'Сумма к оплате',
  paidPeriod: 'Выплачено за период', payroll: 'Зарплаты за период', activeEmployees: 'Сотрудники', noEmployees: 'Сотрудников пока нет. Добавьте их, чтобы записывать часы и выплаты.',
  confirmEmployee: 'Удалить {n}? Уже записанные выплаты останутся в расходах.', salaryCat: 'Зарплаты', payNote: '{n} · {h} ч', payNoteMonth: '{n} · зарплата', actions: 'Действия',
  hShort: 'ч', lastPay: 'Последняя выплата', never: 'Нет выплат', salesCount: 'Продажи за период', share: 'Доля',
};

const DICT: Record<DashLocale, Record<Key, string>> = { es, he, en, ru };
export type DashKey = Key;

export const DEFAULT_CATEGORIES: Record<DashLocale, { income: string[]; expense: string[] }> = {
  he: { income: ['מכירות', 'שירותים', 'הכנסות אחרות'], expense: ['שכירות', 'משכורות', 'סחורה', 'חשמל, מים ואינטרנט', 'פרסום', 'הוצאות אחרות'] },
  es: { income: ['Ventas', 'Servicios', 'Otros ingresos'], expense: ['Alquiler', 'Sueldos', 'Mercadería', 'Luz, agua e internet', 'Publicidad', 'Otros gastos'] },
  en: { income: ['Sales', 'Services', 'Other income'], expense: ['Rent', 'Salaries', 'Stock', 'Utilities & internet', 'Advertising', 'Other expenses'] },
  ru: { income: ['Продажи', 'Услуги', 'Прочие доходы'], expense: ['Аренда', 'Зарплаты', 'Товар', 'Свет, вода и интернет', 'Реклама', 'Прочие расходы'] },
};

const KEY = 'dash.locale';
const read = (): DashLocale => {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'he' || v === 'es' || v === 'en' || v === 'ru') return v;
  } catch {
    /* nada */
  }
  return 'he';
};

export const intlOf = (l: DashLocale) => ({ he: 'he-IL', es: 'es-AR', en: 'en-US', ru: 'ru-RU' })[l];

/** Idioma del dashboard (hebreo por defecto), dirección del documento incluida. */
export function useDashLocale() {
  const [locale, setLoc] = useState<DashLocale>(read);
  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === 'he' ? 'rtl' : 'ltr';
  }, [locale]);
  const setLocale = useCallback((l: DashLocale) => {
    setLoc(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* nada */
    }
  }, []);
  const t = useCallback((k: Key, vars?: Record<string, string | number>) => {
    let s = DICT[locale][k] ?? es[k];
    if (vars) for (const [n, v] of Object.entries(vars)) s = s.replace(`{${n}}`, String(v));
    return s;
  }, [locale]);
  return { locale, setLocale, t };
}
export type DashT = ReturnType<typeof useDashLocale>['t'];
