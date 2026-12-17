import type { Language } from './site';

export const keys = ['agents', 'phone', 'apps', 'platform', 'sites'] as const;
export type Key = typeof keys[number];
type Project = { label: string; title: string; lead: string; more: string; detail: string };
type Copy = {
  title: string; enter: string; exit: string; more: string; next: string; call: string;
  by: string; steps: string[]; visit: string; demo: string; active: string;
  flow: string[]; results: string; local: string; keep: string; work: string; draft: string;
} & Record<Key, Project>;
export const copy: Record<Language, Copy> = {
  en: {
    title: 'Side projects', enter: 'Side projects', exit: 'Day job', more: 'More', next: 'Next project',
    call: 'Pick up the phone', by: 'I build AI agents and automations for Musubi and SCG/Sky Group. I also make apps for myself.',
    agents: {
      label: 'AI agents', title: 'The work behind the websites',
      lead: 'Alongside the freelance sites, I build AI agents and automations for Musubi and SCG/Sky Group.',
      more: 'How I work with agents',
      detail: 'I write the spec and decide the architecture. The agents write most of the code and propose changes. I review the result and approve what ships. For decisions a model makes, I give it a set of cases to test against.',
    },
    phone: {
      label: 'French calls', title: 'A table, in French',
      lead: 'I built a phone agent that takes reservations in French. It says it’s an AI in the first sentence.',
      more: 'What happens on the call?',
      detail: 'The agent reads the booking back, then staff approve it by text. I tested live models on 60 calls. They passed 52, with a median of 1.3 seconds per turn. This is an independent experiment. No restaurant is using it.',
    },
    apps: {
      label: 'Mac apps', title: 'The key I use every day',
      lead: 'I hold a key, speak and let go. My words land wherever I’m typing. I’ve used my dictation app daily since July 2026.',
      more: 'What else runs on my Mac?',
      detail: 'I built a meeting transcriber, a reader, a clipboard manager and an image converter. All five run on the device. I built the apps around other people’s speech models.',
    },
    platform: {
      label: 'Platform', title: 'A release has to open every page',
      lead: 'I built and run a multi-tenant platform with a voice receptionist that takes table bookings. In ten weeks, 217 changes went through the same release checks.',
      more: 'What did I check?',
      detail: 'Every pull request had to pass type checks, lint, tests and a build. A browser then opened every page. The number of passing tests grew from 707 to 1,628 in four weeks. The platform runs on Next.js and Postgres in the EU.',
    },
    sites: {
      label: 'Freelance sites', title: 'Three sites in 2026',
      lead: 'I built the sites and worked on performance. Other designers worked on SCG and Sky. The Musubi photos and illustrations are by others.',
      more: 'My part in the work',
      detail: 'I built SCG from a Figma handover and recreated its water effect as a 2 KB WebGL shader. I also build AI agents and automations for Musubi and SCG/Sky Group.',
    },
    steps: ['Introduce itself as AI', 'Read the booking back', 'Staff approve by text'],
    visit: 'Visit', demo: 'Show the next step', active: 'Selected project',
    flow: ['I write the spec', 'Agents propose a change', 'Tests run', 'I approve it'],
    results: '52 of 60 test calls passed', local: 'Runs on my Mac', keep: 'Passing tests in four weeks',
    work: 'Explore another project', draft: 'Read about my Mac apps',
  },
  fr: {
    title: 'Projets personnels', enter: 'Projets personnels', exit: 'Chez Squirro', more: 'Détails', next: 'Projet suivant',
    call: 'Décrocher', by: 'Je crée des agents IA et des automatisations pour Musubi et SCG/Sky Group, ainsi que des applications pour moi.',
    agents: {
      label: 'Agents IA', title: 'Dans les coulisses des sites',
      lead: 'En plus de mes sites en freelance, je crée des agents IA et des automatisations pour Musubi et SCG/Sky Group.',
      more: 'Comment je travaille avec les agents',
      detail: 'Je rédige le cahier des charges et je choisis l’architecture. Les agents écrivent la plupart du code et proposent des modifications. Je vérifie le résultat et je donne le feu vert à la mise en ligne. Pour les décisions prises par un modèle, je prépare des cas de test.',
    },
    phone: {
      label: 'Téléphone', title: 'Réserver en français',
      lead: 'J’ai créé un agent téléphonique qui prend des réservations en français. Dès la première phrase, il se présente comme une IA.',
      more: 'Comment se passe un appel ?',
      detail: 'L’agent récapitule la réservation, puis le personnel la confirme par SMS. Sur 60 appels de test, les modèles en ont réussi 52, avec un temps de réponse médian de 1,3 seconde. C’est une expérience indépendante. Aucun restaurant ne l’utilise.',
    },
    apps: {
      label: 'Applis Mac', title: 'Une touche au quotidien',
      lead: 'Je maintiens une touche, je parle et je la relâche. Les mots apparaissent au curseur. J’utilise mon appli de dictée tous les jours depuis juillet 2026.',
      more: 'Mes autres applis',
      detail: 'J’ai créé un outil de transcription de réunions, un lecteur à voix haute, un gestionnaire de presse-papiers et un convertisseur d’images. Tout fonctionne sur le Mac. Les modèles vocaux viennent d’autres équipes.',
    },
    platform: {
      label: 'Plateforme', title: 'Il faut ouvrir chaque page',
      lead: 'Je développe et gère une plateforme mutualisée qui inclut un agent vocal pour réserver des tables. En dix semaines, 217 modifications sont passées par les mêmes contrôles.',
      more: 'Mes contrôles',
      detail: 'Chaque modification doit passer les contrôles de types, les règles de code, les tests et la compilation. Un navigateur ouvre ensuite chaque page. En quatre semaines, le nombre de tests réussis est passé de 707 à 1 628. La plateforme utilise Next.js et Postgres et les données restent dans l’UE.',
    },
    sites: {
      label: 'Sites web', title: 'Trois sites en 2026',
      lead: 'Je me suis chargé du développement et des performances. Des designers externes ont travaillé sur SCG et Sky. Les photos et illustrations de Musubi sont l’œuvre d’autres personnes.',
      more: 'Mon rôle',
      detail: 'Pour SCG, j’ai repris les maquettes Figma et recréé l’effet d’eau avec un shader WebGL de 2 Ko. Je crée aussi des agents IA et des automatisations pour Musubi et SCG/Sky Group.',
    },
    steps: ['Se présenter comme une IA', 'Relire la réservation', 'Confirmation par SMS'],
    visit: 'Voir', demo: 'Étape suivante', active: 'Projet sélectionné',
    flow: ['Je rédige le cahier des charges', 'Les agents proposent', 'Les tests s’exécutent', 'Je valide'],
    results: '52 appels de test réussis sur 60', local: 'Sur mon Mac', keep: 'Tests réussis en quatre semaines',
    work: 'Explorer un autre projet', draft: 'Lire l’article en anglais',
  },
  ar: {
    title: 'مشاريعي الجانبية', enter: 'مشاريعي الجانبية', exit: 'عملي في Squirro', more: 'التفاصيل', next: 'المشروع التالي',
    call: 'الرد على الهاتف', by: 'أبني وكلاء ذكاء اصطناعي وأؤتمت المهام لصالح Musubi وSCG/Sky Group. وأطوّر تطبيقات لنفسي أيضًا.',
    agents: {
      label: 'وكلاء الذكاء', title: 'ما وراء المواقع',
      lead: 'إلى جانب تطوير المواقع بصفتي مستقلاً، أبني وكلاء ذكاء اصطناعي وأؤتمت المهام لصالح Musubi وSCG/Sky Group.',
      more: 'كيف أعمل مع الوكلاء؟',
      detail: 'أكتب المواصفات وأحدّد بنية النظام. يكتب الوكلاء معظم الكود ويقترحون التغييرات. أراجع النتيجة وأقرّر ما يُنشر. وأُعِدّ مجموعة من حالات الاختبار لكل قرار يتّخذه النموذج.',
    },
    phone: {
      label: 'الهاتف', title: 'حجز طاولة بالفرنسية',
      lead: 'بنيت وكيلًا صوتيًا يتلقّى الحجوزات بالفرنسية عبر الهاتف. يوضح من أول جملة أنه ذكاء اصطناعي.',
      more: 'ماذا يحدث أثناء المكالمة؟',
      detail: 'يعيد الوكيل قراءة تفاصيل الحجز ثم يؤكّدها الموظفون برسالة نصية. اجتازت النماذج 52 مكالمة اختبار من أصل 60، وكان الزمن الوسيط للردّ 1.3 ثانية. هذه تجربة مستقلة لا يستخدمها أي مطعم حاليًا.',
    },
    apps: {
      label: 'تطبيقات ماك', title: 'مفتاح أستخدمه كل يوم',
      lead: 'أضغط على مفتاح وأتكلّم ثم أتركه، فتظهر الكلمات في موضع المؤشر. أستخدم تطبيق الإملاء الذي بنيته يوميًا منذ يوليو 2026.',
      more: 'ماذا بنيت أيضًا؟',
      detail: 'بنيت أداة لكتابة محاضر الاجتماعات وقارئًا صوتيًا ومديرًا للحافظة ومحوّلًا للصور. تعمل جميعها على جهازي. طوّرت التطبيقات باستخدام نماذج صوتية بناها آخرون.',
    },
    platform: {
      label: 'المنصّة', title: 'نفتح كل صفحة قبل النشر',
      lead: 'بنيت وأدير منصّة متعدّدة المستأجرين فيها موظّف استقبال صوتي لحجز الطاولات. في عشرة أسابيع مرّ 217 تعديلًا بالفحوص نفسها.',
      more: 'ما الذي أفحصه؟',
      detail: 'أتحقّق من الأنواع وجودة الكود ونتائج الاختبار والبناء. ثم يفتح المتصفّح كل صفحة. خلال أربعة أسابيع ارتفع عدد الاختبارات الناجحة من 707 إلى 1,628. تستخدم المنصّة Next.js وPostgres وتبقى البيانات في الاتحاد الأوروبي.',
    },
    sites: {
      label: 'المواقع', title: 'ثلاثة مواقع في 2026',
      lead: 'تولّيت تطوير المواقع وتحسين أدائها. عمل مصمّمون آخرون على SCG وSky، وتولّى آخرون التصوير والرسم لموقع Musubi.',
      more: 'دوري في العمل',
      detail: 'بدأت موقع SCG من تصميم في Figma وأعدت بناء تأثير الماء باستخدام WebGL بحجم 2 كيلوبايت. وأبني أيضًا وكلاء ذكاء اصطناعي وأؤتمت المهام لصالح Musubi وSCG/Sky Group.',
    },
    steps: ['يعرّف بنفسه كذكاء اصطناعي', 'يعيد قراءة الحجز', 'يؤكّد الموظفون برسالة'],
    visit: 'زيارة', demo: 'الخطوة التالية', active: 'المشروع المختار',
    flow: ['أكتب المواصفات', 'يقترح الوكلاء تعديلًا', 'تُجرى الاختبارات', 'أوافق على النشر'],
    results: 'نجحت 52 مكالمة اختبار من أصل 60', local: 'يعمل على جهازي', keep: 'الاختبارات الناجحة في أربعة أسابيع',
    work: 'استكشف مشروعًا آخر', draft: 'اقرأ المقال بالإنجليزية',
  },
};

export const siteStories = {
  en: [
    '9 November 2026. A bilingual site for two Montréal locations, live four weeks after the brief. Visitors can book a table in French or English.',
    'October 2026. I brought seven company websites together as a single site of about 50 pages.',
    '25 August 2026. I cut the first visit to the homepage from 11.6 MB to 0.8 MB.',
  ],
  fr: [
    '9 novembre 2026. Deux adresses à Montréal, un site bilingue en quatre semaines. On peut réserver en français ou en anglais.',
    'Octobre 2026. J’ai regroupé les sites de sept sociétés en un seul site d’environ 50 pages.',
    '25 août 2026. Pour une première visite, la page d’accueil est passée de 11,6 Mo à 0,8 Mo.',
  ],
  ar: [
    '9 نوفمبر 2026. أطلقت موقعًا لفرعين في مونتريال خلال أربعة أسابيع. الحجز متاح بالفرنسية والإنجليزية.',
    'أكتوبر 2026. دمجت مواقع سبع شركات في موقع واحد من نحو 50 صفحة.',
    '25 أغسطس 2026. خفّضت حجم تحميل الصفحة الرئيسية في الزيارة الأولى من 11.6 إلى 0.8 ميغابايت.',
  ],
};
