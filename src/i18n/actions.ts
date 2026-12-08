import type { ActionType, Locale } from '@/domain/types';

/**
 * Textos de las acciones (botones, preguntas de las plantillas, mensajes de WhatsApp e interfaz
 * de los formularios), traducidos a mano en los 6 idiomas.
 * Lo que el dueño escriba o cambie se traduce automáticamente con el traductor del menú.
 */
export const QUESTION_KEYS = [
  'product', 'quantity', 'mods', 'notes', 'date', 'time', 'people', 'name', 'special',
  'service', 'interest', 'question', 'consultType', 'specs', 'comments',
] as const;
export type QuestionKey = (typeof QUESTION_KEYS)[number];

export const OPTION_KEYS = ['haircut', 'color', 'manicure', 'facial', 'otherService'] as const;
export type OptionKey = (typeof OPTION_KEYS)[number];

type UiKey =
  | 'continue' | 'review' | 'reviewTitle' | 'send' | 'edit' | 'required' | 'optional' | 'choose' | 'fillRequired'
  | 'whatsappNote' | 'product' | 'price' | 'option' | 'total' | 'close' | 'hello';

interface ActionTexts {
  label: Record<ActionType, string>;
  msg: Record<ActionType, string>;
  q: Record<QuestionKey, string>;
  short: Record<QuestionKey, string>;
  opt: Record<OptionKey, string>;
  ui: Record<UiKey, string>;
}

export const ACTION_TEXT: Record<Locale, ActionTexts> = {
  es: {
    label: { order: 'Pedir por WhatsApp', table: 'Reservar una mesa', booking: 'Reservar un turno', availability: 'Consultar disponibilidad', info: 'Solicitar información', appointment: 'Agendar una cita', customize: 'Personalizar pedido', contact: 'Contactar por WhatsApp' },
    msg: { order: 'Hola, quisiera realizar este pedido:', table: 'Hola, quisiera consultar disponibilidad para reservar una mesa.', booking: 'Hola, quisiera reservar un turno.', availability: 'Hola, quisiera consultar disponibilidad.', info: 'Hola, quisiera solicitar información.', appointment: 'Hola, quisiera agendar una cita.', customize: 'Hola, quisiera hacer un pedido personalizado:', contact: 'Hola, les escribo desde su menú digital.' },
    q: { product: '¿Qué producto querés?', quantity: '¿Qué cantidad?', mods: '¿Qué modificaciones o adicionales querés?', notes: '¿Alguna indicación especial?', date: '¿Para qué día?', time: '¿A qué hora?', people: '¿Para cuántas personas?', name: '¿A nombre de quién?', special: '¿Alguna solicitud especial?', service: '¿Qué servicio te interesa?', interest: '¿Qué producto o servicio te interesa?', question: '¿Cuál es tu consulta?', consultType: '¿Qué tipo de consulta?', specs: '¿Cómo lo querés? (medidas, colores, texto…)', comments: '¿Algo más que quieras agregar?' },
    short: { product: 'Producto', quantity: 'Cantidad', mods: 'Personalización', notes: 'Indicaciones', date: 'Fecha', time: 'Horario', people: 'Personas', name: 'Nombre', special: 'Comentarios', service: 'Servicio', interest: 'Producto/servicio', question: 'Consulta', consultType: 'Tipo de consulta', specs: 'Especificaciones', comments: 'Comentarios' },
    opt: { haircut: 'Corte de pelo', color: 'Coloración', manicure: 'Manicura', facial: 'Tratamiento facial', otherService: 'Otro servicio' },
    ui: { continue: 'Continuar', review: 'Revisar mensaje', reviewTitle: 'Revisá tu mensaje', send: 'Continuar por WhatsApp', edit: 'Editar', required: 'Obligatorio', optional: 'Opcional', choose: 'Elegí una opción', fillRequired: 'Completá los campos obligatorios.', whatsappNote: 'Se abrirá WhatsApp con este mensaje listo. Vos decidís cuándo enviarlo.', product: 'Producto', price: 'Precio', option: 'Opción', total: 'Total', close: 'Cerrar', hello: 'Hola' },
  },
  he: {
    label: { order: 'הזמנה בוואטסאפ', table: 'הזמנת שולחן', booking: 'קביעת תור', availability: 'בדיקת זמינות', info: 'בקשת מידע', appointment: 'קביעת פגישה', customize: 'הזמנה בהתאמה אישית', contact: 'יצירת קשר בוואטסאפ' },
    msg: { order: 'שלום, אשמח לבצע את ההזמנה הבאה:', table: 'שלום, אשמח לבדוק זמינות להזמנת שולחן.', booking: 'שלום, אשמח לקבוע תור.', availability: 'שלום, אשמח לבדוק זמינות.', info: 'שלום, אשמח לקבל מידע.', appointment: 'שלום, אשמח לקבוע פגישה.', customize: 'שלום, אשמח לבצע הזמנה בהתאמה אישית:', contact: 'שלום, אני פונה אליכם מהתפריט הדיגיטלי.' },
    q: { product: 'איזה מוצר תרצו?', quantity: 'כמה יחידות?', mods: 'אילו שינויים או תוספות תרצו?', notes: 'הערות מיוחדות?', date: 'לאיזה יום?', time: 'באיזו שעה?', people: 'לכמה אנשים?', name: 'על שם מי?', special: 'בקשה מיוחדת?', service: 'איזה שירות מעניין אתכם?', interest: 'איזה מוצר או שירות מעניין אתכם?', question: 'מה השאלה שלכם?', consultType: 'איזה סוג פגישה?', specs: 'איך תרצו אותו? (מידות, צבעים, טקסט…)', comments: 'משהו נוסף שתרצו להוסיף?' },
    short: { product: 'מוצר', quantity: 'כמות', mods: 'התאמות', notes: 'הערות', date: 'תאריך', time: 'שעה', people: 'מספר אנשים', name: 'שם', special: 'הערות', service: 'שירות', interest: 'מוצר/שירות', question: 'שאלה', consultType: 'סוג פגישה', specs: 'פרטים', comments: 'הערות' },
    opt: { haircut: 'תספורת', color: 'צביעה', manicure: 'מניקור', facial: 'טיפול פנים', otherService: 'שירות אחר' },
    ui: { continue: 'המשך', review: 'בדיקת ההודעה', reviewTitle: 'בדקו את ההודעה', send: 'המשך לוואטסאפ', edit: 'עריכה', required: 'חובה', optional: 'לא חובה', choose: 'בחרו אפשרות', fillRequired: 'יש למלא את שדות החובה.', whatsappNote: 'וואטסאפ ייפתח עם ההודעה מוכנה. אתם מחליטים מתי לשלוח.', product: 'מוצר', price: 'מחיר', option: 'אפשרות', total: 'סה״כ', close: 'סגירה', hello: 'שלום' },
  },
  en: {
    label: { order: 'Order on WhatsApp', table: 'Book a table', booking: 'Book an appointment', availability: 'Check availability', info: 'Request information', appointment: 'Schedule a meeting', customize: 'Custom order', contact: 'Contact on WhatsApp' },
    msg: { order: 'Hi, I would like to place this order:', table: 'Hi, I would like to check availability to book a table.', booking: 'Hi, I would like to book an appointment.', availability: 'Hi, I would like to check availability.', info: 'Hi, I would like to request some information.', appointment: 'Hi, I would like to schedule a meeting.', customize: 'Hi, I would like to place a custom order:', contact: 'Hi, I’m writing from your digital menu.' },
    q: { product: 'Which product would you like?', quantity: 'How many?', mods: 'Any changes or extras?', notes: 'Any special instructions?', date: 'For which day?', time: 'At what time?', people: 'For how many people?', name: 'Under what name?', special: 'Any special requests?', service: 'Which service are you interested in?', interest: 'Which product or service are you interested in?', question: 'What is your question?', consultType: 'What type of meeting?', specs: 'How would you like it? (sizes, colors, text…)', comments: 'Anything else to add?' },
    short: { product: 'Product', quantity: 'Quantity', mods: 'Customization', notes: 'Instructions', date: 'Date', time: 'Time', people: 'People', name: 'Name', special: 'Comments', service: 'Service', interest: 'Product/service', question: 'Question', consultType: 'Meeting type', specs: 'Specifications', comments: 'Comments' },
    opt: { haircut: 'Haircut', color: 'Coloring', manicure: 'Manicure', facial: 'Facial treatment', otherService: 'Other service' },
    ui: { continue: 'Continue', review: 'Review message', reviewTitle: 'Review your message', send: 'Continue on WhatsApp', edit: 'Edit', required: 'Required', optional: 'Optional', choose: 'Choose an option', fillRequired: 'Please fill in the required fields.', whatsappNote: 'WhatsApp will open with this message ready. You decide when to send it.', product: 'Product', price: 'Price', option: 'Option', total: 'Total', close: 'Close', hello: 'Hi' },
  },
  ru: {
    label: { order: 'Заказать в WhatsApp', table: 'Забронировать столик', booking: 'Записаться', availability: 'Узнать о наличии', info: 'Запросить информацию', appointment: 'Назначить встречу', customize: 'Индивидуальный заказ', contact: 'Написать в WhatsApp' },
    msg: { order: 'Здравствуйте, хочу сделать заказ:', table: 'Здравствуйте, хочу узнать о возможности забронировать столик.', booking: 'Здравствуйте, хочу записаться.', availability: 'Здравствуйте, хочу узнать о наличии.', info: 'Здравствуйте, хочу получить информацию.', appointment: 'Здравствуйте, хочу назначить встречу.', customize: 'Здравствуйте, хочу сделать индивидуальный заказ:', contact: 'Здравствуйте, пишу вам из цифрового меню.' },
    q: { product: 'Какой товар вы хотите?', quantity: 'Сколько?', mods: 'Какие изменения или добавки?', notes: 'Особые пожелания?', date: 'На какой день?', time: 'На какое время?', people: 'На сколько человек?', name: 'На чьё имя?', special: 'Особые пожелания?', service: 'Какая услуга вас интересует?', interest: 'Какой товар или услуга вас интересует?', question: 'Ваш вопрос?', consultType: 'Какой тип встречи?', specs: 'Каким вы его хотите? (размеры, цвета, текст…)', comments: 'Хотите что-то добавить?' },
    short: { product: 'Товар', quantity: 'Количество', mods: 'Изменения', notes: 'Пожелания', date: 'Дата', time: 'Время', people: 'Гостей', name: 'Имя', special: 'Комментарий', service: 'Услуга', interest: 'Товар/услуга', question: 'Вопрос', consultType: 'Тип встречи', specs: 'Детали', comments: 'Комментарий' },
    opt: { haircut: 'Стрижка', color: 'Окрашивание', manicure: 'Маникюр', facial: 'Уход за лицом', otherService: 'Другая услуга' },
    ui: { continue: 'Далее', review: 'Проверить сообщение', reviewTitle: 'Проверьте сообщение', send: 'Продолжить в WhatsApp', edit: 'Изменить', required: 'Обязательно', optional: 'Необязательно', choose: 'Выберите вариант', fillRequired: 'Заполните обязательные поля.', whatsappNote: 'Откроется WhatsApp с готовым сообщением. Отправляете вы сами.', product: 'Товар', price: 'Цена', option: 'Вариант', total: 'Итого', close: 'Закрыть', hello: 'Здравствуйте' },
  },
  fr: {
    label: { order: 'Commander sur WhatsApp', table: 'Réserver une table', booking: 'Prendre rendez-vous', availability: 'Vérifier la disponibilité', info: 'Demander des informations', appointment: 'Planifier un rendez-vous', customize: 'Commande personnalisée', contact: 'Contacter sur WhatsApp' },
    msg: { order: 'Bonjour, je souhaite passer cette commande :', table: 'Bonjour, je souhaite vérifier la disponibilité pour réserver une table.', booking: 'Bonjour, je souhaite prendre rendez-vous.', availability: 'Bonjour, je souhaite vérifier la disponibilité.', info: 'Bonjour, je souhaite obtenir des informations.', appointment: 'Bonjour, je souhaite planifier un rendez-vous.', customize: 'Bonjour, je souhaite passer une commande personnalisée :', contact: 'Bonjour, je vous écris depuis votre menu digital.' },
    q: { product: 'Quel produit souhaitez-vous ?', quantity: 'Quelle quantité ?', mods: 'Des modifications ou suppléments ?', notes: 'Des indications particulières ?', date: 'Pour quel jour ?', time: 'À quelle heure ?', people: 'Pour combien de personnes ?', name: 'À quel nom ?', special: 'Une demande particulière ?', service: 'Quel service vous intéresse ?', interest: 'Quel produit ou service vous intéresse ?', question: 'Quelle est votre question ?', consultType: 'Quel type de rendez-vous ?', specs: 'Comment le souhaitez-vous ? (tailles, couleurs, texte…)', comments: 'Quelque chose à ajouter ?' },
    short: { product: 'Produit', quantity: 'Quantité', mods: 'Personnalisation', notes: 'Indications', date: 'Date', time: 'Heure', people: 'Personnes', name: 'Nom', special: 'Commentaires', service: 'Service', interest: 'Produit/service', question: 'Question', consultType: 'Type de rendez-vous', specs: 'Détails', comments: 'Commentaires' },
    opt: { haircut: 'Coupe de cheveux', color: 'Coloration', manicure: 'Manucure', facial: 'Soin du visage', otherService: 'Autre service' },
    ui: { continue: 'Continuer', review: 'Vérifier le message', reviewTitle: 'Vérifiez votre message', send: 'Continuer sur WhatsApp', edit: 'Modifier', required: 'Obligatoire', optional: 'Facultatif', choose: 'Choisissez une option', fillRequired: 'Veuillez remplir les champs obligatoires.', whatsappNote: 'WhatsApp s’ouvrira avec ce message prêt. C’est vous qui l’envoyez.', product: 'Produit', price: 'Prix', option: 'Option', total: 'Total', close: 'Fermer', hello: 'Bonjour' },
  },
  ar: {
    label: { order: 'اطلب عبر واتساب', table: 'احجز طاولة', booking: 'احجز موعدًا', availability: 'استفسر عن التوفر', info: 'اطلب معلومات', appointment: 'حدّد موعدًا', customize: 'طلب مخصص', contact: 'تواصل عبر واتساب' },
    msg: { order: 'مرحبًا، أود تقديم هذا الطلب:', table: 'مرحبًا، أود الاستفسار عن إمكانية حجز طاولة.', booking: 'مرحبًا، أود حجز موعد.', availability: 'مرحبًا، أود الاستفسار عن التوفر.', info: 'مرحبًا، أود الحصول على معلومات.', appointment: 'مرحبًا، أود تحديد موعد.', customize: 'مرحبًا، أود تقديم طلب مخصص:', contact: 'مرحبًا، أكتب إليكم من قائمتكم الرقمية.' },
    q: { product: 'ما المنتج الذي تريده؟', quantity: 'ما الكمية؟', mods: 'هل تريد تعديلات أو إضافات؟', notes: 'هل لديك تعليمات خاصة؟', date: 'لأي يوم؟', time: 'في أي ساعة؟', people: 'لكم شخصًا؟', name: 'باسم من؟', special: 'هل لديك طلب خاص؟', service: 'ما الخدمة التي تهمك؟', interest: 'ما المنتج أو الخدمة التي تهمك؟', question: 'ما استفسارك؟', consultType: 'ما نوع الموعد؟', specs: 'كيف تريده؟ (المقاسات، الألوان، النص…)', comments: 'هل تريد إضافة شيء آخر؟' },
    short: { product: 'المنتج', quantity: 'الكمية', mods: 'التعديلات', notes: 'تعليمات', date: 'التاريخ', time: 'الساعة', people: 'عدد الأشخاص', name: 'الاسم', special: 'ملاحظات', service: 'الخدمة', interest: 'المنتج/الخدمة', question: 'الاستفسار', consultType: 'نوع الموعد', specs: 'التفاصيل', comments: 'ملاحظات' },
    opt: { haircut: 'قص الشعر', color: 'صبغ الشعر', manicure: 'مانيكير', facial: 'عناية بالبشرة', otherService: 'خدمة أخرى' },
    ui: { continue: 'متابعة', review: 'مراجعة الرسالة', reviewTitle: 'راجع رسالتك', send: 'المتابعة عبر واتساب', edit: 'تعديل', required: 'إلزامي', optional: 'اختياري', choose: 'اختر خيارًا', fillRequired: 'يرجى تعبئة الحقول الإلزامية.', whatsappNote: 'سيُفتح واتساب والرسالة جاهزة. أنت من يقرر متى ترسلها.', product: 'المنتج', price: 'السعر', option: 'الخيار', total: 'المجموع', close: 'إغلاق', hello: 'مرحبًا' },
  },
} as Record<Locale, ActionTexts>;

export const actionText = (l: Locale) => ACTION_TEXT[l] ?? ACTION_TEXT.es;
