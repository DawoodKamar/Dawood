import { getCollection } from 'astro:content';

export const editions = ['v1', 'v2', 'v2/fr', 'v2/ar', 'v3'] as const;
export type Edition = (typeof editions)[number];
export type Language = 'en' | 'fr' | 'ar';
export const language = (home: Edition): Language =>
  home === 'v2/fr' ? 'fr' : home === 'v2/ar' ? 'ar' : 'en';
export const root = (home: Edition) => `/lab/r6/kite/${home}/`;
export const role = 'Website & Product-Led Growth Lead at Squirro';
export const cv = '/lab/r3/cv/';
export const linkedin = 'https://linkedin.com/in/dawood-kamar';

// The lab deliberately keeps drafts on both the development and static sites.
export const getPosts = async () =>
  (await getCollection('blog')).sort((a, b) => +b.data.date - +a.data.date);
export const formatDate = (date: Date, lang: Language) =>
  date.toLocaleDateString(lang === 'en' ? 'en-GB' : lang, {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });

export const labels = {
  en: {
    skip: 'Skip to content', nav: 'Navigation', home: 'Home', cv: 'CV',
    work: 'Work', thoughts: 'Thoughts', contact: 'Contact', name: 'Name',
    email: 'Email', message: 'Message', send: 'Send message',
    sent: 'Thanks for writing.', confirm: 'Your message has been sent.',
    draft: 'Draft', empty: 'I’m working on my first piece.',
    all: 'All thoughts', top: 'Back to top', languages: 'Language',
  },
  fr: {
    skip: 'Aller au contenu', nav: 'Navigation', home: 'Accueil', cv: 'CV',
    work: 'Projets', thoughts: 'Notes', contact: 'Contact', name: 'Nom',
    email: 'E-mail', message: 'Message', send: 'Envoyer',
    sent: 'Merci de m’avoir écrit.', confirm: 'Votre message a bien été envoyé.',
    draft: 'Brouillon', empty: 'Je prépare mon premier article.',
    all: 'Toutes les notes', top: 'Haut de page', languages: 'Langue',
  },
  ar: {
    skip: 'انتقل إلى المحتوى', nav: 'التنقل', home: 'الرئيسية', cv: 'السيرة الذاتية',
    work: 'أعمالي', thoughts: 'أفكار', contact: 'تواصل', name: 'الاسم',
    email: 'البريد الإلكتروني', message: 'الرسالة', send: 'أرسل الرسالة',
    sent: 'شكرًا لتواصلك معي.', confirm: 'تم إرسال رسالتك.',
    draft: 'مسوّدة', empty: 'أعمل على كتابة مقالي الأول.',
    all: 'كل المقالات', top: 'أعلى الصفحة', languages: 'اللغة',
  },
} as const;
