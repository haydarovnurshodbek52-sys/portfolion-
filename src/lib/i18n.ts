export const locales = ["uz", "ru", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "uz";

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.some((locale) => locale === value);
}

export function localeFromPath(pathname: string): Locale {
  const candidate = pathname.split("/")[1];
  return isLocale(candidate) ? candidate : defaultLocale;
}

export function getLocalizedText(
  base: string | null | undefined,
  translations: unknown,
  field: string,
  locale: Locale,
): string {
  if (translations && typeof translations === "object" && !Array.isArray(translations)) {
    const fieldTranslations = (translations as Record<string, unknown>)[field];
    if (fieldTranslations && typeof fieldTranslations === "object" && !Array.isArray(fieldTranslations)) {
      const values = fieldTranslations as Record<string, unknown>;
      const selected = values[locale];
      if (typeof selected === "string" && selected.trim()) return selected;
      const uzbek = values.uz;
      if (typeof uzbek === "string" && uzbek.trim()) return uzbek;
    }
  }
  return base || "";
}

export const messages = {
  uz: {
    projectPreview: "Loyiha ko‘rinishi",
  navAbout: "Men haqimda", navWork: "Loyihalar", navServices: "Xizmatlar", navSkills: "Ko‘nikmalar", navContact: "Bog‘lanish", mainNavigation: "Asosiy navigatsiya", languageSelection: "Tilni tanlang", heroVisual: "Shisha 3D shakl", admin: "Admin", themeLight: "Yorug‘", themeDark: "Qorong‘i", openMenu: "Menyuni ochish", closeMenu: "Menyuni yopish", role: "WEB DASTURCHI", heroDescription: "Biznes va g‘oyalar uchun zamonaviy veb-saytlar, Telegram botlar va raqamli yechimlar yarataman.", seeProjects: "Loyihalarni ko‘rish", contactMe: "Bog‘lanish", scroll: "PASTGA QARANG", aboutEyebrow: "01 / MEN HAQIMDA", aboutTitle: "Puxta raqamli yechimlar,", aboutTitleAccent: "oldinga siljish uchun.", aboutText: "Har bir loyihada sifat, qulaylik va samaradorlikka e’tibor beraman. Maqsadingizga mos raqamli yechimni birgalikda yaratamiz.", focus: "YO‘NALISH", approach: "YONDASHUV", workEyebrow: "02 / TANLANGAN ISHLAR", workAside: "Amalga oshirilgan", workAside2: "g‘oyalar to‘plami", emptyWorkTitle: "Yangi ishlar", emptyWorkAccent: "tayyorlanmoqda.", emptyWork: "Loyihalar tayyor bo‘lgach, shu yerda ko‘rinadi.", servicesEyebrow: "03 / XIZMATLAR", servicesTitle: "Nima yaratishda", servicesAccent: "yordam beraman.", skillsEyebrow: "04 / TEXNOLOGIYALAR", skillsTitle: "Vazifaga mos", skillsAccent: "vositalar.", skillsText: "Muammoga mos texnologiyalarni tanlayman.", testimonialEyebrow: "MIJOZLAR FIKRI", contactEyebrow: "05 / LOYIHA BOSHLASH", contactTitle: "Biror g‘oyangiz", contactAccent: "bormi?", contactIntro: "Loyiha haqida qisqacha yozing, birgalikda muhokama qilamiz.", directContact: "BEVOSITA ALOQA", noEmail: "EMAIL KIRITILMAGAN", noTelegram: "TELEGRAM KIRITILMAGAN", name: "Ismingiz", email: "Email", contact: "Telefon yoki Telegram", service: "Xizmat turi", choose: "Tanlang", message: "Loyiha haqida", messagePlaceholder: "G‘oyangizni qisqacha tasvirlab bering", namePlaceholder: "Ism familiya", submit: "Xabar yuborish", sending: "Yuborilmoqda...", sent: "Xabaringiz yuborildi. Rahmat!", sendError: "Yuborilmadi. Keyinroq qayta urinib ko‘ring.", backTop: "YUQORIGA", footerTagline: "E’tibor bilan yaratilgan raqamli mahsulotlar.", agreed: "Kelishilgan holda", adminLogin: "Admin kirish", project: "Loyiha", bot: "Telegram bot", backend: "Backend / API", other: "Boshqa loyiha"
  },
  ru: {
    projectPreview: "Превью проекта",
  navAbout: "Обо мне", navWork: "Проекты", navServices: "Услуги", navSkills: "Навыки", navContact: "Контакты", mainNavigation: "Основная навигация", languageSelection: "Выберите язык", heroVisual: "Стеклянная 3D-форма", admin: "Админ", themeLight: "Светлая", themeDark: "Тёмная", openMenu: "Открыть меню", closeMenu: "Закрыть меню", role: "ВЕБ-РАЗРАБОТЧИК", heroDescription: "Создаю современные сайты, Telegram-боты и цифровые решения для бизнеса и новых идей.", seeProjects: "Смотреть проекты", contactMe: "Связаться со мной", scroll: "ПРОКРУТИТЕ ВНИЗ", aboutEyebrow: "01 / ОБО МНЕ", aboutTitle: "Продуманные цифровые решения,", aboutTitleAccent: "которые двигают вперёд.", aboutText: "В каждом проекте уделяю внимание качеству, удобству и эффективности. Вместе создадим решение для ваших целей.", focus: "НАПРАВЛЕНИЕ", approach: "ПОДХОД", workEyebrow: "02 / ИЗБРАННЫЕ РАБОТЫ", workAside: "Коллекция", workAside2: "реализованных идей", emptyWorkTitle: "Новые проекты", emptyWorkAccent: "уже в работе.", emptyWork: "Готовые проекты появятся здесь.", servicesEyebrow: "03 / УСЛУГИ", servicesTitle: "Чем могу", servicesAccent: "помочь.", skillsEyebrow: "04 / ТЕХНОЛОГИИ", skillsTitle: "Инструменты", skillsAccent: "под задачу.", skillsText: "Выбираю технологии под конкретную задачу.", testimonialEyebrow: "ОТЗЫВЫ КЛИЕНТОВ", contactEyebrow: "05 / НАЧАТЬ ПРОЕКТ", contactTitle: "Есть идея", contactAccent: "для проекта?", contactIntro: "Расскажите коротко о задаче, и мы всё обсудим.", directContact: "ПРЯМАЯ СВЯЗЬ", noEmail: "EMAIL НЕ УКАЗАН", noTelegram: "TELEGRAM НЕ УКАЗАН", name: "Ваше имя", email: "Email", contact: "Телефон или Telegram", service: "Тип услуги", choose: "Выберите", message: "О проекте", messagePlaceholder: "Кратко опишите вашу идею", namePlaceholder: "Имя и фамилия", submit: "Отправить сообщение", sending: "Отправка...", sent: "Сообщение отправлено. Спасибо!", sendError: "Не удалось отправить. Попробуйте позже.", backTop: "НАВЕРХ", footerTagline: "Цифровые продукты, созданные с вниманием.", agreed: "По договорённости", adminLogin: "Вход для админа", project: "Сайт", bot: "Telegram-бот", backend: "Backend / API", other: "Другой проект"
  },
  en: {
    projectPreview: "Project preview",
  navAbout: "About", navWork: "Work", navServices: "Services", navSkills: "Skills", navContact: "Contact", mainNavigation: "Main navigation", languageSelection: "Choose language", heroVisual: "Glass 3D form", admin: "Admin", themeLight: "Light", themeDark: "Dark", openMenu: "Open menu", closeMenu: "Close menu", role: "WEB DEVELOPER", heroDescription: "I build modern websites, Telegram bots, and digital solutions for businesses and new ideas.", seeProjects: "Explore projects", contactMe: "Get in touch", scroll: "SCROLL TO EXPLORE", aboutEyebrow: "01 / ABOUT", aboutTitle: "Thoughtful digital work,", aboutTitleAccent: "built to move you forward.", aboutText: "I focus on quality, usability, and efficiency in every project. Together, we can build a digital solution around your goals.", focus: "FOCUS", approach: "APPROACH", workEyebrow: "02 / SELECTED WORK", workAside: "A growing collection", workAside2: "of shipped ideas", emptyWorkTitle: "New work is", emptyWorkAccent: "taking shape.", emptyWork: "Completed projects will appear here.", servicesEyebrow: "03 / SERVICES", servicesTitle: "What I can", servicesAccent: "help you build.", skillsEyebrow: "04 / TOOLKIT", skillsTitle: "Tools for", skillsAccent: "the right solution.", skillsText: "I choose technology to fit the problem.", testimonialEyebrow: "CLIENT NOTES", contactEyebrow: "05 / START A PROJECT", contactTitle: "Have something", contactAccent: "in mind?", contactIntro: "Tell me a little about your project and we can talk it through.", directContact: "DIRECT CONTACT", noEmail: "EMAIL NOT SET", noTelegram: "TELEGRAM NOT SET", name: "Your name", email: "Email", contact: "Phone or Telegram", service: "Service type", choose: "Select one", message: "About the project", messagePlaceholder: "Briefly describe your idea", namePlaceholder: "Name", submit: "Send message", sending: "Sending...", sent: "Your message was sent. Thank you!", sendError: "Could not send. Please try again later.", backTop: "BACK TO TOP", footerTagline: "Digital products, made with care.", agreed: "Price by agreement", project: "Website", bot: "Telegram bot", backend: "Backend / API", other: "Other project"
  }
} as const;

export type MessageKey = keyof typeof messages.uz;
export function t(locale: Locale, key: MessageKey): string {
  const selected = messages[locale] as Record<string, string>;
  const fallback = messages.uz as Record<string, string>;
  return selected[key] || fallback[key] || key;
}

export function localizedRecord<T extends Record<string, unknown>>(item: T, locale: Locale, fields: string[]): T {
  const translations = item.translations;
  const localized = { ...item };
  for (const field of fields) {
    const base = item[field];
    if (typeof base === "string" || base === null) {
      const translated = getLocalizedText(typeof base === "string" ? base : undefined, translations, field, locale);
      if (translated) localized[field as keyof T] = translated as T[keyof T];
    }
    else if (Array.isArray(base)) {
      const value = translations && typeof translations === "object" ? (translations as Record<string, Record<string, unknown>>)[field] : undefined;
      const translated = value?.[locale] ?? value?.uz;
      if (Array.isArray(translated)) localized[field as keyof T] = translated as T[keyof T];
    }
  }
  return localized;
}
