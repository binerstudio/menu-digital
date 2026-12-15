/**
 * Textos fijos de las estructuras "Tienda" y "Delivery" (interfaz pública, 6 idiomas),
 * igual que los textos generales de src/i18n. Lo que escribe el dueño se traduce aparte.
 */
import type { Locale } from '@/domain/types';
import { useLocale } from '@/i18n';

const T = {
  es: {
    page: 'pág.',
    site: 'Página', menuWord: 'Carta', contents: 'Índice', house: 'De la casa', book: 'Reservar', scroll: 'Deslizá', issue: 'Edición', chapter: 'Capítulo', min: 'min', orderWord: 'Pedí', hot: 'Recién salido', all: 'Todo', top: 'Arriba', more: 'Ver', perUnit: 'c/u',
    nameShort: 'Nombre', addressShort: 'Dirección',
    searchProducts: 'Buscar productos…', sort: 'Ordenar', sortFeatured: 'Destacados', sortPriceAsc: 'Menor precio', sortPriceDesc: 'Mayor precio', sortName: 'Nombre',
    onSale: 'En oferta', inStock: 'Disponibles', clearFilters: 'Limpiar filtros', count: '{n} productos', seeAll: 'Todo', variants: '{n} opciones',
    noMatch: 'No encontramos productos con esos filtros.',
    add: 'Agregar', addToOrder: 'Agregar al pedido', added: 'Agregado al pedido', yourOrder: 'Tu pedido', viewOrder: 'Ver pedido', total: 'Total',
    notes: 'Comentarios', notesPh: 'Ej.: sin cebolla, salsa aparte', pickup: 'Retiro en el local', delivery: 'Envío a domicilio', name: 'Tu nombre',
    address: 'Dirección de entrega', send: 'Enviar pedido por WhatsApp', empty: 'Todavía no agregaste nada.', clear: 'Vaciar pedido',
    chooseOption: 'Elegí una opción', remove: 'Quitar', confirmNote: 'El negocio confirma el pedido, el total y el tiempo de entrega por WhatsApp.',
    msgHello: '¡Hola! Quiero hacer este pedido:', receive: 'Entrega', less: 'Quitar uno', more: 'Agregar uno',
  },
  he: {
    page: 'עמ׳',
    site: 'לאתר', menuWord: 'תפריט', contents: 'תוכן', house: 'הבחירות שלנו', book: 'לקביעת תור', scroll: 'גללו', issue: 'גיליון', chapter: 'פרק', min: 'דק׳', orderWord: 'הזמינו', hot: 'יצא עכשיו מהתנור', all: 'הכל', top: 'למעלה', more: 'לצפייה', perUnit: 'ליח׳',
    nameShort: 'שם', addressShort: 'כתובת',
    searchProducts: 'חיפוש מוצרים…', sort: 'מיון', sortFeatured: 'מומלצים', sortPriceAsc: 'מחיר: מהנמוך לגבוה', sortPriceDesc: 'מחיר: מהגבוה לנמוך', sortName: 'שם',
    onSale: 'במבצע', inStock: 'במלאי', clearFilters: 'ניקוי סינון', count: '{n} מוצרים', seeAll: 'הכל', variants: '{n} אפשרויות',
    noMatch: 'לא נמצאו מוצרים לפי הסינון הזה.',
    add: 'הוספה', addToOrder: 'הוספה להזמנה', added: 'נוסף להזמנה', yourOrder: 'ההזמנה שלך', viewOrder: 'להזמנה', total: 'סה״כ',
    notes: 'הערות', notesPh: 'לדוגמה: בלי בצל, רוטב בצד', pickup: 'איסוף עצמי', delivery: 'משלוח', name: 'השם שלך',
    address: 'כתובת למשלוח', send: 'שליחת ההזמנה בוואטסאפ', empty: 'עוד לא הוספת כלום.', clear: 'ריקון ההזמנה',
    chooseOption: 'בחרו אפשרות', remove: 'הסרה', confirmNote: 'העסק יאשר את ההזמנה, הסכום וזמן ההגעה בוואטסאפ.',
    msgHello: 'שלום! אני רוצה להזמין:', receive: 'קבלה', less: 'אחד פחות', more: 'עוד אחד',
  },
  en: {
    page: 'p.',
    site: 'Website', menuWord: 'Menu', contents: 'Contents', house: 'House favorites', book: 'Book', scroll: 'Scroll', issue: 'Issue', chapter: 'Chapter', min: 'min', orderWord: 'Order', hot: 'Fresh from the oven', all: 'All', top: 'Top', more: 'View', perUnit: 'each',
    nameShort: 'Name', addressShort: 'Address',
    searchProducts: 'Search products…', sort: 'Sort', sortFeatured: 'Featured', sortPriceAsc: 'Price: low to high', sortPriceDesc: 'Price: high to low', sortName: 'Name',
    onSale: 'On sale', inStock: 'In stock', clearFilters: 'Clear filters', count: '{n} products', seeAll: 'All', variants: '{n} options',
    noMatch: 'No products match these filters.',
    add: 'Add', addToOrder: 'Add to order', added: 'Added to your order', yourOrder: 'Your order', viewOrder: 'View order', total: 'Total',
    notes: 'Notes', notesPh: 'E.g. no onions, sauce on the side', pickup: 'Pickup', delivery: 'Delivery', name: 'Your name',
    address: 'Delivery address', send: 'Send order on WhatsApp', empty: 'You haven’t added anything yet.', clear: 'Clear order',
    chooseOption: 'Choose an option', remove: 'Remove', confirmNote: 'The business will confirm your order, total and timing on WhatsApp.',
    msgHello: 'Hi! I’d like to place this order:', receive: 'Fulfillment', less: 'One less', more: 'One more',
  },
  ru: {
    page: 'с.',
    site: 'Сайт', menuWord: 'Меню', contents: 'Содержание', house: 'Фирменное', book: 'Записаться', scroll: 'Листайте', issue: 'Выпуск', chapter: 'Глава', min: 'мин', orderWord: 'Закажите', hot: 'Только из печи', all: 'Всё', top: 'Наверх', more: 'Смотреть', perUnit: 'шт.',
    nameShort: 'Имя', addressShort: 'Адрес',
    searchProducts: 'Поиск товаров…', sort: 'Сортировка', sortFeatured: 'Рекомендуем', sortPriceAsc: 'Сначала дешевле', sortPriceDesc: 'Сначала дороже', sortName: 'По названию',
    onSale: 'Со скидкой', inStock: 'В наличии', clearFilters: 'Сбросить фильтры', count: 'Товаров: {n}', seeAll: 'Все', variants: 'Вариантов: {n}',
    noMatch: 'Нет товаров по этим фильтрам.',
    add: 'Добавить', addToOrder: 'Добавить в заказ', added: 'Добавлено в заказ', yourOrder: 'Ваш заказ', viewOrder: 'Заказ', total: 'Итого',
    notes: 'Комментарий', notesPh: 'Например: без лука, соус отдельно', pickup: 'Самовывоз', delivery: 'Доставка', name: 'Ваше имя',
    address: 'Адрес доставки', send: 'Отправить заказ в WhatsApp', empty: 'Вы пока ничего не добавили.', clear: 'Очистить заказ',
    chooseOption: 'Выберите вариант', remove: 'Удалить', confirmNote: 'Заведение подтвердит заказ, сумму и время в WhatsApp.',
    msgHello: 'Здравствуйте! Хочу сделать заказ:', receive: 'Получение', less: 'Убрать один', more: 'Добавить ещё',
  },
  fr: {
    page: 'p.',
    site: 'Site', menuWord: 'Carte', contents: 'Sommaire', house: 'Incontournables', book: 'Réserver', scroll: 'Défiler', issue: 'Numéro', chapter: 'Chapitre', min: 'min', orderWord: 'Commandez', hot: 'Tout juste sorti du four', all: 'Tout', top: 'Haut', more: 'Voir', perUnit: 'pièce',
    nameShort: 'Nom', addressShort: 'Adresse',
    searchProducts: 'Rechercher un produit…', sort: 'Trier', sortFeatured: 'À la une', sortPriceAsc: 'Prix croissant', sortPriceDesc: 'Prix décroissant', sortName: 'Nom',
    onSale: 'En promo', inStock: 'Disponibles', clearFilters: 'Effacer les filtres', count: '{n} produits', seeAll: 'Tout', variants: '{n} options',
    noMatch: 'Aucun produit ne correspond à ces filtres.',
    add: 'Ajouter', addToOrder: 'Ajouter à la commande', added: 'Ajouté à la commande', yourOrder: 'Votre commande', viewOrder: 'Voir la commande', total: 'Total',
    notes: 'Remarques', notesPh: 'Ex. : sans oignons, sauce à part', pickup: 'À emporter', delivery: 'Livraison', name: 'Votre nom',
    address: 'Adresse de livraison', send: 'Envoyer la commande sur WhatsApp', empty: 'Vous n’avez encore rien ajouté.', clear: 'Vider la commande',
    chooseOption: 'Choisissez une option', remove: 'Retirer', confirmNote: 'Le commerce confirme la commande, le total et le délai sur WhatsApp.',
    msgHello: 'Bonjour ! Je voudrais passer cette commande :', receive: 'Retrait', less: 'Un de moins', more: 'Un de plus',
  },
  ar: {
    page: 'ص',
    site: 'الموقع', menuWord: 'القائمة', contents: 'المحتويات', house: 'المميزة', book: 'احجز', scroll: 'مرّر', issue: 'عدد', chapter: 'فصل', min: 'د', orderWord: 'اطلب', hot: 'خرج للتو من الفرن', all: 'الكل', top: 'للأعلى', more: 'عرض', perUnit: 'للقطعة',
    nameShort: 'الاسم', addressShort: 'العنوان',
    searchProducts: 'ابحث عن منتج…', sort: 'ترتيب', sortFeatured: 'المختارات', sortPriceAsc: 'السعر: من الأقل', sortPriceDesc: 'السعر: من الأعلى', sortName: 'الاسم',
    onSale: 'عروض', inStock: 'متوفر', clearFilters: 'مسح الفلاتر', count: '{n} منتجات', seeAll: 'الكل', variants: '{n} خيارات',
    noMatch: 'لا توجد منتجات تطابق هذه الفلاتر.',
    add: 'إضافة', addToOrder: 'أضف إلى الطلب', added: 'أُضيف إلى الطلب', yourOrder: 'طلبك', viewOrder: 'عرض الطلب', total: 'المجموع',
    notes: 'ملاحظات', notesPh: 'مثال: بدون بصل، الصلصة جانبًا', pickup: 'استلام من المحل', delivery: 'توصيل', name: 'اسمك',
    address: 'عنوان التوصيل', send: 'إرسال الطلب عبر واتساب', empty: 'لم تضف شيئًا بعد.', clear: 'إفراغ الطلب',
    chooseOption: 'اختر خيارًا', remove: 'إزالة', confirmNote: 'سيؤكد المحل الطلب والمبلغ ووقت التسليم عبر واتساب.',
    msgHello: 'مرحبًا! أود تقديم هذا الطلب:', receive: 'الاستلام', less: 'واحد أقل', more: 'واحد إضافي',
  },
} satisfies Record<Locale, Record<string, string>>;

export type LayoutKey = keyof (typeof T)['es'];

export function layoutText(l: Locale, k: LayoutKey, vars?: Record<string, string | number>) {
  let s: string = (T[l] ?? T.es)[k];
  if (vars) for (const [n, v] of Object.entries(vars)) s = s.replace(`{${n}}`, String(v));
  return s;
}

/** lt('add') en el idioma del visitante. */
export function useLT() {
  const { locale } = useLocale();
  return (k: LayoutKey, vars?: Record<string, string | number>) => layoutText(locale, k, vars);
}
