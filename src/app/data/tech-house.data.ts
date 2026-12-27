// Photos with people must show Saudi/Gulf Arab people only.
export interface LogoItem {
  name?: string;
  src: string;
  alt: string;
}

export interface ContactSubmission {
  fullName: string;
  email: string;
  phone: string;
  message: string;
}

export type ServiceSvgIcon =
  | 'palette'
  | 'megaphone'
  | 'document'
  | 'target'
  | 'video'
  | 'seo'
  | 'social'
  | 'chip'
  | 'browser'
  | 'smartphone'
  | 'nodes';

export interface ServiceRequestSubmission {
  name: string;
  phone: string;
  service: string;
}

export interface ServiceDeliverableItem {
  title: string;
  desc: string;
  icon: string;
}

export interface ServiceProcessStep {
  title: string;
  text: string;
}

export interface ServiceFaqItem {
  q: string;
  a: string;
}

export interface ServiceItem {
  slug: string;
  group: 'marketing' | 'tech';
  featured?: boolean;
  title: string;
  shortDesc: string;
  intro: string;
  tagline: string;
  icon: string;
  svgIcon: ServiceSvgIcon;
  tags: string[];
  deliverables: ServiceDeliverableItem[];
  for: string[];
  steps: ServiceProcessStep[] | null;
  faq: ServiceFaqItem[];
}

export interface ProjectPhotoPair {
  wide: string;
  tall: string;
}

export interface ProjectStackItem {
  name: string;
  logo: string;
}

export interface ProjectChallengeItem {
  title: string;
  text: string;
}

export interface ProjectMetricItem {
  value: string;
  label: string;
}

export interface ProjectResultDetails {
  summary: string;
  points: string[];
  metrics?: ProjectMetricItem[];
}

export interface ProjectDetails {
  stack?: ProjectStackItem[];
  approach?: string[];
  approachPoints?: string[];
  challenges?: ProjectChallengeItem[];
  result?: ProjectResultDetails | null;
}

export interface ProjectConfigItem {
  slug: string;
  photo: ProjectPhotoPair;
  shot: string;
  details?: ProjectDetails;
}

export interface ProjectItem {
  slug: string;
  variant: 'students' | 'asdaa' | 'fabico';
  title: string;
  shortTitle: string;
  category: 'إدارة وسائل التواصل الاجتماعي' | 'موقع إلكتروني';
  image: string;
  imageAlt: string;
  photo: ProjectPhotoPair;
  shot: string;
  heroWordmark: string;
  heroHeadline: string;
  heroSubtext: string;
  photoAlt: string;
  cardSummary: string;
  description: string;
  highlights: { label: string; value: string }[];
  client?: string;
  year?: string;
  workType?: string;
  duration?: string;
  stack?: string[];
  intro?: string;
  approach?: string[];
  challenges?: string;
  result?: string;
  factsTitle?: string;
  facts?: { label: string; value: string }[];
  details?: ProjectDetails;
  metaTitle?: string;
}

export type ArticleBodyBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string; id: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'quote'; text: string }
  | { type: 'callout'; title: string; text: string }
  | { type: 'img'; src: string; alt: string; caption?: string };

export interface ArticleItem {
  slug: string;
  title: string;
  date: string;
  initials: string;
  category: string;
  author: string;
  readMinutes?: number;
  readTime: string;
  excerpt: string;
  summary: string;
  cover: string;
  coverKeyword?: string;
  image: string;
  imageAlt: string;
  tags?: string[];
  body: ArticleBodyBlock[];
}

export interface ConfigTestimonialItem {
  name: string;
  role: string;
  rating: number;
  avatar: string;
  text: string;
}

export interface TestimonialsConfig {
  autoplayMs: number;
  items: ConfigTestimonialItem[];
}

export interface ComparisonRow {
  feature: string;
  techHouse: string;
  traditional: string;
}

export interface ValueCard {
  title: string;
  desc: string;
  icon: string;
}

export type BenefitIconName =
  | 'award'
  | 'cpu'
  | 'shield-check'
  | 'handshake'
  | 'lock'
  | 'lightbulb';

export interface BenefitItem {
  num: string;
  title: string;
  desc: string;
  icon: BenefitIconName;
}

export interface ProcessStepItem {
  num: string;
  title: string;
  desc: string;
  deliverable: string;
}

export type WhyJoinIconName = 'lightbulb' | 'trending-up' | 'rocket' | 'target';

export interface WhyJoinItem {
  num: string;
  title: string;
  desc: string;
  icon: WhyJoinIconName;
}

export interface CareersStepItem {
  num: string;
  title: string;
  desc: string;
}

export interface CareerJobItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  location: string;
  type: string;
  department: string;
  experience: string;
  postedAt: string;
  about: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  benefits: string[];
  status: 'open' | 'closed';
}

export interface CareerApplicationSubmission {
  job?: string;
  jobId: string;
  jobTitle: string;
  subject: string;
  fullName: string;
  email: string;
  phone: string;
  portfolioUrl: string;
  bio: string;
  cvFileName: string;
  cvFileSize: number;
}

export interface CareersConfig {
  email: string;
  categories: readonly string[];
  jobs: CareerJobItem[];
  // Photos with people must show Saudi/Gulf Arab people only.
  team: string[];
  onApply: (data: CareerApplicationSubmission) => Promise<void>;
}

export type MegaMarketingIcon =
  | 'palette'
  | 'megaphone'
  | 'document'
  | 'target'
  | 'video'
  | 'seo'
  | 'social';

export interface MegaMarketingItem {
  title: string;
  route: string;
  icon: MegaMarketingIcon;
}

export type MegaTechIcon = 'browser' | 'smartphone' | 'nodes' | 'chip';

export interface MegaTechItem {
  title: string;
  desc: string;
  route: string;
  icon: MegaTechIcon;
  badge?: string;
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  time: string;
  isVoiceNote?: boolean;
  voiceDuration?: string;
}

export interface AiChatTab {
  id: string;
  label: string;
  headerName: string;
  headerSub: string;
  messages: ChatMessage[];
}

export const ASSETS = {
  hero: '/assets/aistudio/asdaa-wide_15c4802b.jpeg',
  about: '/src/assets/images/about_tech_house_1796807306837.jpg',
  projectSaudiStudents: '/assets/aistudio/students-wide_da1aabc9.jpeg',
  projectAsdaaNews: '/assets/aistudio/asdaa-wide_15c4802b.jpeg',
  projectAsdaaDesk: '/src/assets/images/project_asdaa_news_1796807307139.jpg',
  projectFabicoSocial: '/src/assets/images/about_tech_house_1796807306837.jpg',
  blogAiWhatsapp: '/src/assets/images/blog_ai_whatsapp_automation_1796812284917.jpg',
  blogWebSpeed: '/src/assets/images/blog_web_speed_mobile_ux_1796812285605.jpg',
  blogBrandIdentity: '/src/assets/images/blog_saudi_brand_identity_1796812285995.jpg',
  blogSeoMarketing: '/src/assets/images/blog_seo_marketing_saudi_1796812024988.jpg',
  blogTechnicalSeo: '/src/assets/images/blog_technical_seo_workspace_1796812025935.jpg',
  blogOnPageSeo: '/src/assets/images/blog_onpage_seo_content_1796812027387.jpg',
} as const;

export const CONFIG = {
  site: 'https://techhouseksa.com',
  logo: '/assets/aistudio/TEH_V_1_e64fac6e.png',
  logoLight: '/assets/aistudio/TEH_H_2_a7f05851.png',
  whatsapp: 'https://wa.me/966547184428',
  phone: '+966547184428',
  email: 'info@techhouseksa.com',
  address: 'ش عبدالله الإحسائي - الرياض',
  addressLink: 'https://maps.app.goo.gl/GrJPwYsDNjh3xFiw7',
  social: {
    instagram: 'https://www.instagram.com/techhouseksa',
    facebook: 'https://www.facebook.com/techhouseksa',
    linkedin: 'https://www.linkedin.com/company/techhouseksa/',
    x: 'https://x.com/techhouseksa',
    whatsapp: 'https://wa.me/966547184428',
  },
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3623.51106927429!2d46.81072890000001!3d24.743660499999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e2f009227301b49%3A0x929a26476d34696f!2sAbdullah%20Al%20Ihsai%2C%20An%20Nasim%20Al%20Gharbi%2C%20Riyadh%2014231%2C%20Saudi%20Arabia!5e0!3m2!1sen!2seg!4v1765791765738!5m2!1sen!2seg',
  stats: {
    projects: 165,
    clients: 92,
    solutions: 48,
  },
  partnerLogos: [
    { name: 'google-partner', src: '/assets/partners/google-partner.svg', alt: 'Google Partner' },
    { name: 'linkedin', src: '/assets/partners/linkedin.svg', alt: 'LinkedIn' },
    { name: 'meta', src: '/assets/partners/meta.svg', alt: 'Meta' },
    { name: 'google-ads', src: '/assets/partners/google-ads.svg', alt: 'Google Ads' },
    { name: 'github', src: '/assets/partners/github.svg', alt: 'GitHub' },
  ] as LogoItem[],
  // Clients section uses an auto-sliding slow marquee (.clients-marquee-wrap) with all 18 logos.
  clientLogos: [
    { name: '1', src: '/assets/aistudio/1_7b885a18.png', alt: 'mesoestetic' },
    { name: '2', src: '/assets/aistudio/2_bf717034.png', alt: 'Signature 360' },
    { name: '3', src: '/assets/aistudio/3_9951ffd6.png', alt: 'JIT for Trading and Distribution' },
    { name: '4', src: '/assets/aistudio/4_4bf7d102.png', alt: 'EUOG' },
    { name: '5', src: '/assets/aistudio/5_a04a1d30.png', alt: 'Rennie' },
    { name: '6', src: '/assets/aistudio/6_7a3f61e1.png', alt: 'Ritonka' },
    { name: '7', src: '/assets/aistudio/7_8f6b4eb6.png', alt: 'Classic' },
    { name: '8', src: '/assets/aistudio/8_a2608180.png', alt: 'Monginis' },
    { name: '9', src: '/assets/aistudio/9_819e7c24.png', alt: 'hayatalafkar cosmeceutical' },
    { name: '11', src: '/assets/aistudio/11_f61abfce.png', alt: 'KSA Students 2030' },
    { name: '10', src: '/assets/aistudio/10_40b1f989.png', alt: 'Carats Luxury Jewelry' },
    { name: '12', src: '/assets/aistudio/12_90d3b753.png', alt: 'SBC' },
    { name: '13', src: '/assets/aistudio/13_e0b79e0e.png', alt: 'Tatwir - تطوير' },
    { name: '14', src: '/assets/aistudio/14_c2fb5f08.png', alt: 'WalaPlus - ولاء بلس' },
    { name: '15', src: '/assets/aistudio/15_a3c387da.png', alt: 'كنوز المملكة' },
    { name: '17', src: '/assets/aistudio/17_4227fb48.png', alt: 'FPICO' },
    { name: '16', src: '/assets/aistudio/16_7b7fc585.png', alt: 'ITALIANO HIGHEST' },
    { name: '18', src: '/assets/aistudio/18_a69eae32.png', alt: 'أصداء الخليج' },
  ] as LogoItem[],
  // Leave stage/photo/shot empty to use the built mockup screens.
  stage: {
    desktop: '',
    laptop: '',
    phone: '',
    browser: '',
  },
  // Photos with people must show Saudi/Gulf Arab people only.
  projects: [
    {
      slug: 'طلاب-السعودية-إدارة-وسائل-التواصل-الاجتماعي',
      photo: {
        wide: '/assets/aistudio/students-wide_da1aabc9.jpeg',
        tall: '/assets/aistudio/students-tall_154421de.jpeg',
      },
      shot: '',
      // (default) replace with the real project content
      details: {
        stack: [],
        approach: [
          'أدرنا حسابات منصة طلاب السعودية عبر خطة محتوى تفاعلية ومصممة خصيصاً لاحتياجات الطلاب الراغبين في الدراسة بالخارج، مع تبسيط إجراءات القبول والتخصصات والمنح الدراسية في منشورات واضحة وقصص يومية تعزز الثقة وتدفع للتواصل المباشر.',
          'حرصنا على توحيد الهوية البصرية لجميع المنشورات ومتابعة التعليقات والرسائل بسرعة واحترافية لضمان تجربة تواصل متكاملة للطلاب وأولياء الأمور.',
        ],
        approachPoints: [
          'خطة محتوى شهرية موجهة للطلاب',
          'تبسيط معلومات القبول والمنح',
          'هوية بصرية موحدة للمنشورات',
          'إدارة تفاعل وردود يومية',
        ],
        challenges: [
          {
            title: 'تنوع استفسارات الطلاب وأولياء الأمور',
            text: 'تطلّب المحتوى تقديم إجابات دقيقة ومبسطة حول الوجهات الدراسية والتخصصات المختلفة.',
          },
          {
            title: 'بناء الثقة مع الجمهور المستهدف',
            text: 'ركّزنا على محتوى إرشادي موثوق وأسلوب تواصل احترافي يعكس مصداقية المنصة.',
          },
          {
            title: 'استمرارية التفاعل اليومي',
            text: 'اعتمدنا تقويم نشر منتظم ومحتوى مرئي متجدد يحافظ على تفاعل الطلاب على مدار العام.',
          },
        ],
        result: {
          summary:
            'أصبحت حسابات طلاب السعودية مرجعاً رقمياً واضحاً للطلاب في المملكة مع تفاعل متنامٍ مع المحتوى الإرشادي.',
          points: [
            'حضور متسق على منصات التواصل',
            'تفاعل أعلى مع المنشورات الإرشادية',
            'تواصل أسرع مع الطلاب المهتمين',
          ],
        },
      },
    },
    {
      slug: 'صحيفة-أصداء-الخليج-موقع-إلكتروني',
      photo: {
        wide: '/assets/aistudio/asdaa-wide_15c4802b.jpeg',
        tall: '/assets/aistudio/asdaa-tall_11cb8829.jpeg',
      },
      shot: '',
      // (default) replace with the real project content
      details: {
        stack: [],
        approach: [
          'صممنا وطوّرنا بوابة إخبارية متكاملة لصحيفة أصداء الخليج تضع سرعة التصفح ووضوح العناوين والأقسام في المقدمة، مع واجهة قراءة مريحة على الجوال وسطح المكتب وتنظيم ذكي للأخبار العاجلة والتقارير الحصرية والفيديوهات.',
          'دعمنا البوابة بلوحة تحكم تحريرية سريعة تمكّن فريق الصحيفة من نشر الأخبار والوسائط وتحديث الأقسام بمرونة عالية وفي وقت قياسي.',
        ],
        approachPoints: [
          'تصميم بوابة إخبارية سريعة التصفح',
          'تجربة قراءة مريحة على الجوال',
          'دعم التقارير والفيديوهات الحصرية',
          'لوحة تحكم تحريرية سهلة النشر',
        ],
        challenges: [
          {
            title: 'استيعاب تدفق الأخبار اليومية',
            text: 'احتاج الموقع إلى تنظيم واضح للأقسام والوسائط يسهّل تصفح الأخبار العاجلة والتقارير.',
          },
          {
            title: 'سرعة التحميل وتجربة القراءة',
            text: 'حرصنا على أداء سريع يضمن فتح المقالات والصور والفيديوهات بسلاسة على جميع الأجهزة.',
          },
          {
            title: 'تسريع عمل الفريق التحريري',
            text: 'وفرنا أدوات نشر وتنسيق مبسطة تقلل وقت إعداد المقالات اليومية ورفعها.',
          },
        ],
        result: {
          summary:
            'باتت صحيفة أصداء الخليج تمتلك بوابة رقمية حديثة تسرّع نشر الأخبار وتمنح القراء تجربة تصفح واضحة ومستقرة.',
          points: [
            'نشر يومي أسرع للمحتوى والوسائط',
            'تجربة قراءة أوضح على الجوال',
            'بنية منظمة للأقسام والأرشفة',
          ],
        },
      },
    },
    {
      slug: 'فبيكو-إدارة-وسائل-التواصل-الاجتماعي',
      photo: {
        wide: '/assets/aistudio/fabico-wide_9624b716.jpeg',
        tall: '/assets/aistudio/fabico-tall_de0485dc.jpeg',
      },
      shot: '',
      details: {
        stack: [
          { name: 'Angular', logo: '' },
          { name: 'Laravel', logo: '' },
          { name: 'SQL', logo: '' },
        ],
        approach: [
          'قمنا بتصميم وتطوير الموقع باستخدام بنية تقنية قوية تعتمد على Laravel و Angular مع قاعدة بيانات SQL لضمان استقرار الموقع وسرعة الأداء، وركزنا على تنظيم المحتوى بطريقة متناسقة تبرز المشاريع والخدمات بشكل جذاب مع الحفاظ على هوية بصرية متكاملة تعكس قوة العلامة التجارية، كما حرصنا على تحسين الموقع لمحركات البحث لزيادة ظهور الشركة والوصول إلى جمهور أوسع، وبذلك أصبح الموقع منصة رقمية متكاملة تعكس خبرة فيبكو وتبني ثقة حقيقية مع العملاء والشركاء وتدعم نمو الشركة الرقمي في السوق السعودي.',
          'كل ما سبق مدعوم بلوحة تحكم ونظام إدارة محتوى فعال وسهل الاستخدام لسهولة التعامل مع محتوى وبيانات الموقع.',
        ],
        // (default) replace with the real project content
        approachPoints: [
          'بنية تقنية Laravel وAngular وSQL',
          'هوية بصرية متكاملة',
          'تحسين لمحركات البحث',
          'لوحة تحكم سهلة الاستخدام',
        ],
        // (default) replace with the real project content
        challenges: [
          {
            title: 'عرض مشاريع وخدمات متنوعة بوضوح',
            text: 'كان المطلوب تنظيم محتوى كبير ومتنوع بطريقة تسهّل على الزائر الوصول إلى ما يبحث عنه.',
          },
          {
            title: 'إبراز قوة العلامة التجارية',
            text: 'حافظنا على هوية بصرية متكاملة في جميع صفحات الموقع.',
          },
          {
            title: 'الأداء والاستقرار',
            text: 'احتاج الموقع إلى سرعة واستقرار مع زيادة عدد الصفحات والزوار.',
          },
        ],
        // (default) replace with the real project content
        result: {
          summary:
            'أصبح الموقع منصة رقمية متكاملة تعكس خبرة الشركة وتبني ثقة حقيقية مع العملاء والشركاء.',
          points: [
            'حضور رقمي أقوى في السوق السعودي',
            'تجربة تصفح أوضح وأسرع',
            'إدارة محتوى أسهل لفريق الشركة',
          ],
        },
      },
    },
  ] as ProjectConfigItem[],
  onSubmit: (data: ContactSubmission): Promise<void> => {
    void data;
    return Promise.resolve();
  },
  onServiceRequest: (data: ServiceRequestSubmission): Promise<void> => {
    void data;
    return Promise.resolve();
  },
  careers: {
    email: 'info@techhouseksa.com',
    categories: [
      'التسويق عبر الفيديو',
      'مصمم واجهة المستخدم وتجربة المستخدم',
      'دعاية',
      'مصمم جرافيك',
      'مدير الحساب',
      'إنتاج الفيديو',
      'مصمم علامة تجارية',
    ],
    jobs: [
      {
        id: 'senior-graphic-designer',
        slug: 'مصمم-جرافيك-خبير',
        title: 'مصمم جرافيك خبير',
        category: 'مصمم جرافيك',
        summary: 'مصمم خبير يجمع بين الابتكار والدقة.',
        location: 'الرياض',
        type: 'دوام كامل',
        department: 'الإبداع والتصميم',
        experience: '3 سنوات فأكثر',
        postedAt: '',
        about:
          'نبحث عن مصمم جرافيك خبير ينضم إلى فريقنا الإبداعي ويصنع هويات ومحتوى بصرياً يعكس جودة عملاء بيت التكنولوجيا.',
        responsibilities: [
          'تصميم هويات بصرية وموادّ تسويقية متكاملة للعملاء.',
          'إنتاج تصاميم السوشيال ميديا والإعلانات بدقة وابتكار.',
          'العمل مع فريق التسويق والمحتوى لتنفيذ الحملات في مواعيدها.',
          'الالتزام بهوية كل علامة تجارية ومعاييرها.',
          'استقبال الملاحظات وتطوير التصاميم حتى الاعتماد النهائي.',
        ],
        requirements: [
          'خبرة عملية في التصميم الجرافيكي مع ملف أعمال قوي.',
          'إتقان Adobe Photoshop وIllustrator وInDesign.',
          'حسّ فني ودقة في التفاصيل والتسليم في الوقت المحدد.',
          'القدرة على العمل ضمن فريق وإدارة أكثر من مشروع.',
        ],
        skills: [
          'Photoshop',
          'Illustrator',
          'InDesign',
          'Figma',
          'الهوية البصرية',
          'تصميم السوشيال ميديا',
        ],
        benefits: [
          'بيئة عمل تدعم الإبداع والمبادرة.',
          'مشاريع متنوعة مع علامات سعودية رائدة.',
          'فرص تطور مهني مستمرة.',
        ],
        status: 'open',
      },
      {
        id: 'ui-ux-designer',
        slug: 'مصمم-واجهة-وتجربة-المستخدم',
        title: 'مصمم واجهة وتجربة المستخدم',
        category: 'مصمم واجهة المستخدم وتجربة المستخدم',
        summary: 'يصمم تجارب رقمية سلسة وواجهات عصرية للمواقع والتطبيقات.',
        location: 'الرياض',
        type: 'دوام كامل',
        department: 'المنتجات والتجربة الرقمية',
        experience: 'سنتان فأكثر',
        postedAt: '',
        about:
          'نبحث عن مصمم UI/UX شغوف ببناء تجارب مستخدم واضحة وسريعة للمواقع والتطبيقات العربية، يعمل جنباً إلى جنب مع فريق البرمجة لتحويل الأفكار إلى منتجات رقمية متقنة.',
        responsibilities: [
          'تحليل رحلة المستخدم وبناء النماذج الأولية Wireframes والتدفقات التفاعلية.',
          'تصميم واجهات مستخدم متجاوبة للمواقع وتطبيقات الجوال باللغة العربية.',
          'إنشاء وتحديث أنظمة التصميم Design Systems بالتعاون مع المطورين.',
          'إجراء اختبارات قابلية الاستخدام وتحسين معدلات التحويل.',
          'مراجعة التنفيذ البرمجي لضمان دقة التفاصيل البصرية.',
        ],
        requirements: [
          'خبرة عملية لا تقل عن سنتين في تصميم واجهات وتجربة المستخدم.',
          'إتقان Figma وبناء المكونات التفاعلية والمتجاوبة.',
          'فهم عميق لتصميم الواجهات العربية (RTL) ومعايير سهولة الاستخدام.',
          'ملف أعمال يعرض مشاريع مواقع أو تطبيقات حقيقية.',
        ],
        skills: [
          'Figma',
          'UI/UX Design',
          'Design Systems',
          'Wireframing',
          'Prototyping',
          'تصميم RTL',
        ],
        benefits: [
          'العمل على منتجات ومشاريع رقمية متطورة.',
          'تعاون مباشر مع فرق التطوير والتسويق.',
          'بيئة مرنة تشجع التعلم والابتكار.',
        ],
        status: 'open',
      },
      {
        id: 'video-marketing-specialist',
        slug: 'أخصائي-تسويق-عبر-الفيديو',
        title: 'أخصائي تسويق عبر الفيديو',
        category: 'التسويق عبر الفيديو',
        summary: 'ينتج محتوى مرئياً إبداعياً يحقق انتشاراً وتفاعلاً عالياً.',
        location: 'الرياض',
        type: 'دوام كامل',
        department: 'التسويق والمحتوى المرئي',
        experience: 'سنتان فأكثر',
        postedAt: '',
        about:
          'نبحث عن أخصائي تسويق وإنتاج فيديو يبتكر أفكاراً بصرية جاذبة للحملات الإعلانية ومقاطع الريلز والموشن، ليساعد عملاءنا على إيصال رسائلهم بوضوح وتأثير.',
        responsibilities: [
          'تطوير أفكار وسيناريوهات مقاطع الفيديو الإعلانية والتعريفية.',
          'تصوير ومونتاج المقاطع القصيرة المخصصة لمنصات التواصل الاجتماعي.',
          'تنسيق الرسائل التسويقية في الثواني الأولى لرفع المشاهدات والتحويل.',
          'التعاون مع فريق الإعلانات لتحسين أداء الفيديوهات الممولة.',
          'الحفاظ على جودة الصورة والصوت وتناسق الهوية البصرية للعملاء.',
        ],
        requirements: [
          'خبرة عملية في إنتاج ومونتاج الفيديو التسويقي مع أعمال منشورة.',
          'إتقان Adobe Premiere Pro وAfter Effects أو DaVinci Resolve.',
          'فهم اتجاهات المحتوى القصير في السوق السعودي ومنصات التواصل.',
          'القدرة على إدارة التصوير والمونتاج ضمن جدول زمني محدد.',
        ],
        skills: [
          'Premiere Pro',
          'After Effects',
          'التصوير الإعلاني',
          'صناعة الريلز',
          'كتابة السيناريو',
          'تصحيح الألوان',
        ],
        benefits: [
          'مشاريع إعلانية متنوعة مع علامات تجارية رائدة.',
          'تجهيزات ومعدات تصوير احترافية.',
          'مساحة حقيقية لتجربة أفكار إبداعية جديدة.',
        ],
        status: 'open',
      },
    ],
    // Photos with people must show Saudi/Gulf Arab people only.
    team: [] as string[],
    onApply: (data: CareerApplicationSubmission): Promise<void> => {
      void data;
      return Promise.resolve();
    },
  } satisfies CareersConfig,
  // (default) رأي رنا السيد is from the client. The other two texts are placeholders: replace them with the real reviews.
  testimonials: {
    autoplayMs: 6000,
    items: [
      {
        name: 'رنا السيد',
        role: 'مديرة تسويق',
        rating: 5,
        avatar: '',
        text: 'إدارة وسائل التواصل الاجتماعي مع بيت التكنولوجيا أحدثت فرقًا واضحًا، أفكار مبتكرة حققت مشاهدات عالية وتفاعل قوي من الجمهور.',
      },
      {
        name: 'خالد عثمان',
        role: 'عميل بيت التكنولوجيا',
        rating: 5,
        avatar: '',
        text: 'فريق محترف وملتزم بالمواعيد، وفّروا لنا موقعاً سريعاً وواضحاً وتعاملوا مع ملاحظاتنا بسرعة واهتمام.', // (default) placeholder
      },
      {
        name: 'يوسف رشاد',
        role: 'عميل بيت التكنولوجيا',
        rating: 5,
        avatar: '',
        text: 'تجربة ممتازة من أول اجتماع حتى التسليم، والدعم مستمر بعد الإطلاق. ننصح بالتعامل معهم.', // (default) placeholder
      },
    ],
  } satisfies TestimonialsConfig,
};

// (default) replace with the real service details
export const SERVICES: ServiceItem[] = [
  // group "marketing" (7)
  {
    slug: 'بناء-العلامة-التجارية-والهوية',
    group: 'marketing',
    title: 'بناء العلامة التجارية والهوية',
    shortDesc: 'صياغة هوية بصرية واستراتيجية متكاملة تميّز علامتك التجارية في السوق السعودي.',
    intro:
      'نبتكر هويات بصرية واستراتيجيات تموضع متكاملة تعكس قيم شركتك وتمنحها حضوراً واضحاً ومتسقاً عبر جميع نقاط التواصل الرقمية والمطبوعة.',
    tagline:
      'نبتكر هويات بصرية واستراتيجيات تموضع متكاملة تعكس قيم شركتك وتمنحها حضوراً واضحاً ومتسقاً عبر جميع نقاط التواصل الرقمية والمطبوعة.',
    icon: 'palette',
    svgIcon: 'palette',
    tags: ['شعار وهوية', 'دليل العلامة', 'استراتيجية'],
    deliverables: [
      { title: 'دليل الهوية البصرية', desc: 'الشعار، الألوان، الخطوط، وقواعد الاستخدام الكاملة.', icon: 'style' },
      { title: 'نبرة الصوت والرسائل', desc: 'صياغة الخطاب التسويقي الملائم لجمهورك المستهدف.', icon: 'record_voice_over' },
      { title: 'تصميم التطبيقات التجارية', desc: 'بطاقات الأعمال، العروض التقديمية، وقوالب المنصات.', icon: 'layers' },
      { title: 'تحليل التموضع التنافسي', desc: 'دراسة السوق والمنافسين لبناء ميزة تنافسية واضحة.', icon: 'track_changes' },
    ],
    // (default) replace with the real service content
    for: ['شركات ناشئة تبني علامتها', 'علامات تحتاج إعادة تموضع', 'مؤسسات تريد هوية موحدة'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'كم تستغرق عملية بناء الهوية؟',
        a: 'تستغرق عادةً من 3 إلى 5 أسابيع شاملة دراسة السوق، تصميم الشعار، ومراجعة التطبيقات حتى تسليم دليل الهوية النهائي.',
      },
      {
        q: 'ما الملفات التي أستلمها عند انتهاء المشروع؟',
        a: 'تستلم دليل الهوية الكامل بصيغة PDF مع الملفات المصدرية المفتوحة للشعار (AI, SVG, PNG) وقوالب جاهزة للنشر والطباعة.',
      },
      {
        q: 'هل يمكن تحديث هويتي الحالية دون تغيير الشعار بالكامل؟',
        a: 'نعم، نقيّم الهوية القائمة ونحافظ على العناصر القوية فيها مع تحديث الألوان والخطوط والتطبيقات لتواكب السوق.',
      },
    ],
  },
  {
    slug: 'التسويق-عبر-المؤثرين-السعوديين-والعالميين',
    group: 'marketing',
    title: 'التسويق عبر المؤثرين السعوديين والعالميين',
    shortDesc: 'إدارة حملات مدروسة مع نخبة صناع المحتوى للوصول الدقيق لجمهورك.',
    intro:
      'نربط علامتك التجارية بالمؤثرين الأنسب لقطاعك في المملكة والخليج، مع إدارة كاملة للتعاقد والمحتوى وقياس العائد الفعلي من كل حملة.',
    tagline:
      'نربط علامتك التجارية بالمؤثرين الأنسب لقطاعك في المملكة والخليج، مع إدارة كاملة للتعاقد والمحتوى وقياس العائد الفعلي من كل حملة.',
    icon: 'campaign',
    svgIcon: 'megaphone',
    tags: ['اختيار المؤثرين', 'إدارة الحملات', 'تقارير'],
    deliverables: [
      { title: 'اختيار المؤثرين بدقة', desc: 'فرز صناع المحتوى بناءً على جودة التفاعل والجمهور الحقيقي.', icon: 'verified_user' },
      { title: 'إدارة العقود والجدولة', desc: 'تنسيق كامل للمواعيد والالتزامات والضوابط النظامية.', icon: 'event_note' },
      { title: 'توجيه الرسائل الإبداعية', desc: 'سيناريوهات طبيعية تبرز المنتج وتدفع للتحويل.', icon: 'edit_note' },
      { title: 'تقارير الأداء والمبيعات', desc: 'تتبع الروابط والأكواد وقياس النتائج بالأرقام.', icon: 'analytics' },
    ],
    // (default) replace with the real service content
    for: ['متاجر تطلق منتجات جديدة', 'علامات تستهدف السوق السعودي والخليجي', 'شركات تخطط لحملات موسمية'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'كيف تضمنون أن متابعي المؤثر حقيقيون ومناسبون لنشاطنا؟',
        a: 'نحلل بيانات الجمهور لكل مؤثر من حيث الموقع الجغرافي والفئة العمرية ومعدل التفاعل الفعلي قبل الترشيح والتعاقد.',
      },
      {
        q: 'هل تشمل الإدارة التزام المؤثر بضوابط الإعلان في المملكة؟',
        a: 'نعم، نتأكد من التزام جميع المؤثرين المتعاقد معهم بالأنظمة المعتمدة وترخيص موثوق وتضمين بنود واضحة في العقود.',
      },
      {
        q: 'كيف نقيس مبيعات وعائد حملة المؤثرين؟',
        a: 'نخصص لكل صانع محتوى رابط تتبع وكود خصم خاصاً لقياس الزيارات والطلبات والمبيعات الفعلية في تقرير ختامي واضح.',
      },
    ],
  },
  {
    slug: 'التسويق-بالمحتوى',
    group: 'marketing',
    title: 'التسويق بالمحتوى',
    shortDesc: 'محتوى عربي وإنجليزي احترافي يبني الثقة ويحفّز قرار الشراء.',
    intro:
      'ننتج محتوى تسويقياً ومعرفياً متقناً يجمع بين السرد الجذاب وقواعد تحسين محركات البحث ليحول الزوار إلى عملاء دائمين.',
    tagline:
      'ننتج محتوى تسويقياً ومعرفياً متقناً يجمع بين السرد الجذاب وقواعد تحسين محركات البحث ليحول الزوار إلى عملاء دائمين.',
    icon: 'article',
    svgIcon: 'document',
    tags: ['مقالات', 'نصوص إعلانية', 'خطة محتوى'],
    deliverables: [
      { title: 'خطط المحتوى الشهرية', desc: 'تقويم تحريري متوازن يغطي المنصات والمدونة.', icon: 'calendar_month' },
      { title: 'كتابة المقالات والصفحات', desc: 'نصوص بيعية ومعرفية متوافقة مع نية البحث.', icon: 'description' },
      { title: 'صياغة الملفات التعريفية', desc: 'كتابة بروفايلات الشركات والعروض الاستثمارية.', icon: 'menu_book' },
      { title: 'مراجعة الأداء التحريري', desc: 'تحليل القراءة والتحويل وتحديث المحتوى باستمرار.', icon: 'insights' },
    ],
    // (default) replace with the real service content
    for: ['شركات B2B تبني موثوقيتها', 'مواقع تحتاج مقالات تتصدر البحث', 'علامات توحد خطابها العربي والإنجليزي'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'هل تكتبون المحتوى باللغتين العربية والإنجليزية؟',
        a: 'نعم، لدينا فريق تحرير ثنائي اللغة يكتب محتوى عربياً أصيلاً يلائم اللهجة والذوق المحلي إلى جانب الإنجليزية الاحترافية.',
      },
      {
        q: 'هل المقالات مهيأة لمحركات البحث منذ كتابتها؟',
        a: 'كل مقال وصفحة تُبنى وفق بحث كلمات مفتاحية حقيقية وهيكلة عناوين واضحة تدعم الأرشفة وجذب الزيارات العضوية.',
      },
      {
        q: 'كيف تتم مراجعة النصوص واعتمادها قبل النشر؟',
        a: 'نشاركك مسودات الخطة والمقالات عبر جدول متابعة منظم لإبداء ملاحظاتك واعتمادها قبل النشر على موقعك أو منصاتك.',
      },
    ],
  },
  {
    slug: 'إعلانات-الدفع-مقابل-النقر',
    group: 'marketing',
    title: 'إعلانات الدفع مقابل النقر',
    shortDesc: 'حملات إعلانية مدفوعة مقاسة تجلب عملاء محتملين بتكلفة مدروسة.', // (default)
    intro:
      'نصمم وندير حملات إعلانية دقيقة الاستهداف على محركات البحث والمنصات الاجتماعية مع تحسين مستمر لتكلفة الاستحواذ وزيادة العملاء المحتملين.',
    tagline:
      'نصمم وندير حملات إعلانية دقيقة الاستهداف على محركات البحث والمنصات الاجتماعية مع تحسين مستمر لتكلفة الاستحواذ وزيادة العملاء المحتملين.',
    icon: 'ads_click',
    svgIcon: 'target',
    tags: ['Google Ads', 'إعلانات السوشيال', 'تحسين التحويل'],
    deliverables: [
      { title: 'إعلانات البحث والتسوق', desc: 'استهداف الكلمات عالية النية على Google Ads.', icon: 'search' },
      { title: 'حملات منصات التواصل', desc: 'إعلانات سناب شات، إنستغرام، إكس، وتيك توك ولينكدإن.', icon: 'share' },
      { title: 'اختبارات A/B المستمرة', desc: 'تجربة التصاميم والنصوص لاختيار الأعلى تحويلاً.', icon: 'science' },
      { title: 'تتبع التحويلات الدقيق', desc: 'ربط البكسل وأحداث التحويل بتقارير أسبوعية واضحة.', icon: 'monitoring' },
    ],
    // (default) replace with the real service content
    for: ['منشآت تريد عملاء محتملين سريعاً', 'متاجر ترفع عائد الإنفاق الإعلاني', 'شركات تطلق عروضاً أو فروعاً جديدة'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'هل تشمل الباقة ميزانية الإعلانات أم تُدفع مباشرة للمنصات؟',
        a: 'تُدفع ميزانية الإعلانات مباشرة إلى منصات مثل Google أو Snapchat أو TikTok من حسابك الإعلاني لضمان الشفافية الكاملة.',
      },
      {
        q: 'أي المنصات الإعلانية ترشحونها للسوق السعودي؟',
        a: 'نحدد المزيج الأنسب حسب نشاطك؛ فالبحث عبر Google يلتقط نية الشراء المباشرة، بينما سناب شات وتيك توك ولينكدإن توسع الوصول.',
      },
      {
        q: 'كيف يتم تقليل تكلفة الاستحواذ بمرور الوقت؟',
        a: 'عبر متابعة أسبوعية للاستهداف والكلمات السلبية واختبارات A/B على التصاميم والصفحات المقصودة لإيقاف ما لا يحوّل.',
      },
    ],
  },
  {
    slug: 'التسويق-عبر-الفيديو',
    group: 'marketing',
    title: 'التسويق عبر الفيديو',
    shortDesc: 'فيديوهات قصيرة وإعلانية تروي قصة علامتك وتحقق تفاعلاً عالياً.', // (default)
    intro:
      'نحول أفكارك إلى محتوى مرئي احترافي يشمل الفيديو الإعلاني والموشن جرافيك والمقاطع القصيرة المخصصة لرفع التفاعل والمبيعات.',
    tagline:
      'نحول أفكارك إلى محتوى مرئي احترافي يشمل الفيديو الإعلاني والموشن جرافيك والمقاطع القصيرة المخصصة لرفع التفاعل والمبيعات.',
    icon: 'videocam',
    svgIcon: 'video',
    tags: ['سيناريو', 'تصوير ومونتاج', 'ريلز'],
    deliverables: [
      { title: 'كتابة السيناريو والإخراج', desc: 'نصوص إعلانية مركزة تناسب منصات العرض الحديثة.', icon: 'movie_edit' },
      { title: 'موشن جرافيك ثنائي وثلاثي', desc: 'تبسيط الخدمات والأنظمة المعقدة بصرياً.', icon: 'animation' },
      { title: 'إنتاج ريلز وتيك توك', desc: 'مقاطع قصيرة سريعة الإيقاع ملائمة للانتشار.', icon: 'smartphone' },
      { title: 'معالجة الصوت والمونتاج', desc: 'تعليق صوتي احترافي ومكساج وتصحيح ألوان.', icon: 'graphic_eq' },
    ],
    // (default) replace with the real service content
    for: ['علامات تطلق حملات ريلز وتيك توك', 'شركات تقنية تبسط خدماتها بصرياً', 'متاجر ترفع التحويل بإعلانات الفيديو'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'هل تتولون كتابة السيناريو والفكرة قبل التصوير أو التحريك؟',
        a: 'نعم، نبدأ بكتابة النص والسيناريو البصري مع خطاف قوي في الثواني الثلاث الأولى ثم ننتقل للتنفيذ بعد اعتمادك.',
      },
      {
        q: 'هل تسلمون المقاطع بأبعاد مناسبة لجميع المنصات؟',
        a: 'نسلم النسخ بالأبعاد الطولية (9:16) لريلز وتيك توك وسناب شات، والأفقية (16:9) للموقع ويوتيوب حسب خطة النشر.',
      },
      {
        q: 'كم تستغرق مدة إنتاج الفيديو الإعلاني أو الموشن جرافيك؟',
        a: 'تتراوح عادة بين 5 و12 يوم عمل حسب نوع الفيديو ومدته، مع مراجعة وتعديل مرحلتَي التحريك والصوت.',
      },
    ],
  },
  {
    slug: 'تحسين-محركات-البحث',
    group: 'marketing',
    title: 'تحسين محركات البحث',
    shortDesc: 'رفع ظهور موقعك في الصفحات الأولى لجلب عملاء مستهدفين باستمرار.',
    intro:
      'نعمل على تحسين الجوانب التقنية والمحتوى والروابط لرفع ترتيب موقعك في نتائج البحث السعودية وزيادة الزيارات العضوية المؤهلة.',
    tagline:
      'نعمل على تحسين الجوانب التقنية والمحتوى والروابط لرفع ترتيب موقعك في نتائج البحث السعودية وزيادة الزيارات العضوية المؤهلة.',
    icon: 'trending_up',
    svgIcon: 'seo',
    tags: ['SEO تقني', 'SEO داخلي', 'تقارير الترتيب'],
    deliverables: [
      { title: 'تدقيق السيو التقني', desc: 'معالجة الفهرسة، السرعة، والبيانات المهيكلة Schema.', icon: 'build' },
      { title: 'بحث الكلمات المفتاحية', desc: 'تحليل نية البحث في السوق السعودي والمحلي.', icon: 'manage_search' },
      { title: 'تحسين الصفحات الداخلية', desc: 'ضبط العناوين، البنية الهرمية، والروابط الداخلية.', icon: 'tune' },
      { title: 'بناء السلطة والروابط', desc: 'تقارير ترتيب شهرية وقياس نمو الزيارات العضوية.', icon: 'leaderboard' },
    ],
    // (default) replace with the real service content
    for: ['مواقع شركات تبحث عن زيارات مستدامة', 'متاجر تريد تصدر كلمات الشراء', 'منصات إخبارية تتوسع عضوياً'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'متى تبدأ نتائج تحسين محركات البحث بالظهور؟',
        a: 'تظهر التحسينات التقنية والأرشفة خلال الأسابيع الأولى، بينما ينمو الترتيب والزيارات العضوية بوضوح خلال 3 إلى 6 أشهر.',
      },
      {
        q: 'ما الفرق بين السيو التقني وتحسين الصفحات الداخلية؟',
        a: 'السيو التقني يعالج السرعة والفهرسة والبيانات المهيكلة، أما الداخلي فيركز على الكلمات المفتاحية والمحتوى والروابط.',
      },
      {
        q: 'هل نحصل على تقارير دورية لمتابعة الترتيب والزيارات؟',
        a: 'نعم، نصدر تقريراً شهرياً يوضح تطور الكلمات المفتاحية، الزيارات العضوية من Google Search Console، والإجراءات القادمة.',
      },
    ],
  },
  {
    slug: 'إدارة-وسائل-التواصل-الاجتماعي',
    group: 'marketing',
    title: 'إدارة وسائل التواصل الاجتماعي',
    shortDesc: 'حضور إبداعي يومي وبناء مجتمع تفاعلي يعزز ولاء العملاء.',
    intro:
      'ندير حساباتك الاجتماعية بشكل متكامل من الاستراتيجية والتصميم وكتابة المحتوى حتى التفاعل مع الجمهور وتحليل النتائج الشهرية.',
    tagline:
      'ندير حساباتك الاجتماعية بشكل متكامل من الاستراتيجية والتصميم وكتابة المحتوى حتى التفاعل مع الجمهور وتحليل النتائج الشهرية.',
    icon: 'forum',
    svgIcon: 'social',
    tags: ['تصميم المنشورات', 'جدولة', 'تفاعل'],
    deliverables: [
      { title: 'استراتيجية المحتوى والتقويم', desc: 'تحديد المحاور والمناسبات الوطنية والقطاعية.', icon: 'edit_calendar' },
      { title: 'التصاميم والهوية اليومية', desc: 'منشورات وقصص مصممة بروح العلامة التجارية.', icon: 'brush' },
      { title: 'إدارة المجتمع والردود', desc: 'متابعة التعليقات والرسائل بأسلوب احترافي سريع.', icon: 'question_answer' },
      { title: 'تحليل النمو والتفاعل', desc: 'تقارير دورية تقيس الوصول والنمو والتحويلات.', icon: 'bar_chart' },
    ],
    // (default) replace with the real service content
    for: ['شركات تريد حضوراً يومياً متسقاً', 'متاجر ومطاعم تبني مجتمعاً تفاعلياً', 'علامات تحتاج إدارة شاملة للحسابات'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'ما المنصات التي تشملها خدمة إدارة الحسابات؟',
        a: 'ندير الحسابات على إنستغرام، إكس، تيك توك، سناب شات، ولينكدإن، ونخصص نوع المحتوى لطبيعة كل منصة.',
      },
      {
        q: 'هل تتولون الرد على تعليقات ورسائل الجمهور؟',
        a: 'نعم، ندير التفاعل اليومي وفق دليل ردود معتمد يحفظ نبرة علامتك ويحوّل الاستفسارات إلى مبيعات أو تذاكر دعم.',
      },
      {
        q: 'كيف أعتمد المحتوى الشهري قبل نشره؟',
        a: 'نرفع خطة المحتوى والتصاميم قبل بداية كل فترة للمراجعة والاعتماد دفعة واحدة، مع مرونة كاملة للمستجدات والمواسم.',
      },
    ],
  },
  // group "tech" (4)
  {
    slug: 'ذكاء-اصطناعي',
    group: 'tech',
    featured: true,
    title: 'ذكاء اصطناعي',
    shortDesc: 'مساعدون أذكياء وأتمتة تخدم عملاءك وتختصر وقت فريقك بدقة عالية.',
    intro:
      'نطوّر حلول ذكاء اصطناعي وأتمتة متصلة ببيانات نشاطك فقط، للرد الفوري على استفسارات العملاء باللهجة السعودية وتسجيل الطلبات والحجوزات.',
    tagline:
      'نطوّر حلول ذكاء اصطناعي وأتمتة متصلة ببيانات نشاطك فقط، للرد الفوري على استفسارات العملاء باللهجة السعودية وتسجيل الطلبات والحجوزات.',
    icon: 'smart_toy',
    svgIcon: 'chip',
    tags: ['مساعد للعملاء', 'أتمتة العمليات', 'تحليل البيانات'],
    deliverables: [
      { title: 'مساعد محادثة ذكي', desc: 'ردود فورية على واتساب والموقع وفق معلومات نشاطك.', icon: 'forum' },
      { title: 'فهم اللهجة السعودية', desc: 'تواصل طبيعي وواضح باللغة العربية والإنجليزية.', icon: 'translate' },
      { title: 'تسجيل الطلبات والحجوزات', desc: 'تحويل المحادثات إلى تذاكر ومواعيد في نظامك.', icon: 'event_available' },
      { title: 'أتمتة المهام الداخلية', desc: 'تلخيص التقارير وفرز العملاء المحتملين تلقائياً.', icon: 'bolt' },
    ],
    // (default) replace with the real service content
    for: ['عيادات ومراكز حجوزات تستقبل رسائل يومية', 'متاجر تبيع وتخدم العملاء عبر واتساب', 'شركات تؤتمت خدمة العملاء والفرز'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'هل يفهم المساعد اللهجة السعودية والمصطلحات المحلية؟',
        a: 'نعم، نضبط النماذج وسيناريوهات الرد لفهم اللهجة السعودية والعربية الفصحى والإنجليزية والرد بأسلوب يناسب عملاءك.',
      },
      {
        q: 'كيف تضمنون أن المساعد يجيب من بيانات شركتنا فقط؟',
        a: 'نربط المساعد بقاعدة معرفة معتمدة من ملفاتك وأسعارك وسياساتك، مع ضوابط تمنع التخمين وتحول الحالات الخاصة لفريقك.',
      },
      {
        q: 'هل يمكن ربط المساعد بنظام المواعيد أو الـ CRM لدينا؟',
        a: 'نعم، نربط المساعد عبر واجهات API لتسجيل الحجوزات والطلبات ورفع بيانات العملاء مباشرة إلى نظامك أو جدول المتابعة.',
      },
    ],
  },
  {
    slug: 'تصميم-وتطوير-المواقع-الإلكترونية',
    group: 'tech',
    title: 'تصميم وتطوير المواقع الإلكترونية',
    shortDesc: 'مواقع وتطبيقات ويب سريعة ومتجاوبة ومهيأة لمحركات البحث.',
    intro:
      'نطور مواقع تعريفية، منصات إخبارية، ومتاجر إلكترونية مصممة خصيصاً لعلامتك التجارية بأداء سريع وتجربة تصفح متكاملة.',
    tagline:
      'نطور مواقع تعريفية، منصات إخبارية، ومتاجر إلكترونية مصممة خصيصاً لعلامتك التجارية بأداء سريع وتجربة تصفح متكاملة.',
    icon: 'language',
    svgIcon: 'browser',
    tags: ['تصميم', 'تطوير', 'لوحة تحكم'],
    deliverables: [
      { title: 'تصميم مخصص ومتجاوب', desc: 'واجهات عصرية متوافقة مع الجوال والأجهزة اللوحية.', icon: 'devices' },
      { title: 'هندسة سرعة التحميل', desc: 'تحسين مؤشرات Core Web Vitals وأداء الصفحات.', icon: 'speed' },
      { title: 'لوحة تحكم مرنة', desc: 'إدارة سهلة للمحتوى والمنتجات والمقالات بالعربية.', icon: 'dashboard' },
      { title: 'تهيئة تقنية للـ SEO', desc: 'بنية روابط وبيانات منظمة جاهزة للأرشفة والتصدر.', icon: 'manage_search' },
    ],
    // (default) replace with the real service content
    for: ['شركات تؤسس واجهة رقمية سريعة', 'منصات إخبارية ومتاجر إلكترونية', 'علامات تستبدل موقعها القديم'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'هل الموقع مصمم خصيصاً أم يعتمد على قوالب جاهزة؟',
        a: 'نصمم الواجهات حسب هوية علامتك وتجربة عملائك مع بنية برمجية نظيفة، دون حشو قوالب تثقل السرعة.',
      },
      {
        q: 'هل يمكنني تعديل النصوص والصور بنفسي بعد الإطلاق؟',
        a: 'نعم، نوفر لوحة تحكم عربية واضحة تتيح لفريقك تحديث الصفحات والمقالات والخدمات بسهولة ودون خبرة برمجية.',
      },
      {
        q: 'هل تقدمون خدمات الاستضافة والدعم الفني بعد الإطلاق؟',
        a: 'نساعدك في إعداد الاستضافة والنطاق وشهادة الأمان، مع خطط دعم وصيانة دورية للتحديثات والنسخ الاحتياطي.',
      },
    ],
  },
  {
    slug: 'تطوير-التطبيقات-الجوالة',
    group: 'tech',
    title: 'تطوير التطبيقات الجوالة',
    shortDesc: 'تطبيقات iOS وأندرويد بتجربة استخدام سلسة.', // (default)
    intro:
      'نصمم ونبرمج تطبيقات جوالة متكاملة من مرحلة التخطيط وتجربة المستخدم حتى النشر على المتاجر والصيانة المستمرة.',
    tagline:
      'نصمم ونبرمج تطبيقات جوالة متكاملة من مرحلة التخطيط وتجربة المستخدم حتى النشر على المتاجر والصيانة المستمرة.',
    icon: 'phone_iphone',
    svgIcon: 'smartphone',
    tags: ['iOS', 'أندرويد', 'تجربة المستخدم'],
    deliverables: [
      { title: 'تصميم واجهات UI/UX', desc: 'تجربة استخدام عربية سهلة متوافقة مع أنماط iOS وAndroid.', icon: 'design_services' },
      { title: 'برمجة عالية الأداء', desc: 'تطوير تطبيقات أصلية وهجينة بسرعة استجابة عالية.', icon: 'code' },
      { title: 'الربط ببوابات الدفع', desc: 'تكامل مدى، Apple Pay، STC Pay والخدمات الحكومية.', icon: 'payments' },
      { title: 'النشر والدعم الفني', desc: 'إدارة الرفع على المتاجر وتحديثات الأمان المستمرة.', icon: 'support_agent' },
    ],
    // (default) replace with the real service content
    for: ['مشاريع تطلق تطبيقاً للعملاء', 'متاجر ترفع ولاء الشراء عبر الجوال', 'منصات خدمات وحجوزات وتوصيل'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'هل يتم بناء التطبيق لنظامي iOS وأندرويد معاً؟',
        a: 'نعم، نحدد معك التقنية الأنسب سواء عبر كود مشترك سريع الإطلاق أو تطوير أصلي لكل منصة حسب متطلبات المشروع.',
      },
      {
        q: 'هل تدعمون الربط مع مدى وApple Pay وبوابات الدفع السعودية؟',
        a: 'نعم، ندمج بوابات الدفع المعتمدة محلياً مثل مدى وApple Pay وSTC Pay وبوابات الدفع الإلكتروني وتطبيقات التوصيل.',
      },
      {
        q: 'هل تتولون رفع التطبيق على App Store وGoogle Play؟',
        a: 'نجهز ملفات المتاجر، نتابع إجراءات المراجعة حتى الاعتماد والنشر، ونستمر معك في التحديثات الدورية.',
      },
    ],
  },
  {
    slug: 'البرمجيات-والأنظمة-المتكاملة',
    group: 'tech',
    title: 'البرمجيات والأنظمة المتكاملة',
    shortDesc: 'أنظمة مخصصة وإدارة موارد وربط برمجي يرفع كفاءة تشغيل شركتك.',
    intro:
      'نبني أنظمة برمجية سحابية ولوحات تحكم مخصصة، مع ربط برمجي آمن عبر APIs لتوحيد عمليات المبيعات والتشغيل والمحاسبة.',
    tagline:
      'نبني أنظمة برمجية سحابية ولوحات تحكم مخصصة، مع ربط برمجي آمن عبر APIs لتوحيد عمليات المبيعات والتشغيل والمحاسبة.',
    icon: 'hub',
    svgIcon: 'nodes',
    tags: ['أنظمة مخصصة', 'ربط الأنظمة', 'دعم فني'],
    deliverables: [
      { title: 'تحليل المتطلبات والهندسة', desc: 'رسم تدفق العمليات وقواعد البيانات بدقة عالية.', icon: 'account_tree' },
      { title: 'أنظمة ERP وCRM مخصصة', desc: 'لوحات إدارة فرق العمل والعملاء والفوترة.', icon: 'dns' },
      { title: 'تكامل الواجهات البرمجية', desc: 'ربط الأنظمة مع مزودي الشحن والدفع والرسائل.', icon: 'api' },
      { title: 'الأمان والنسخ الاحتياطي', desc: 'صلاحيات دقيقة وحماية مستمرة للبيانات.', icon: 'security' },
    ],
    // (default) replace with the real service content
    for: ['شركات تنقل عملياتها لأنظمة سحابية', 'مؤسسات تربط المبيعات والمحاسبة والمخزون', 'فرق عمل تحتاج لوحات تحكم وصلاحيات مخصصة'],
    steps: null,
    // (default) replace with the real service content
    faq: [
      {
        q: 'متى نحتاج نظاماً مخصصاً بدلاً من البرامج الجاهزة؟',
        a: 'عندما تفرض طبيعة تشغيلك تدفقات أو صلاحيات أو تقارير لا تدعمها الأنظمة الجاهزة، أو عند حاجتك لملكية كاملة للبيانات.',
      },
      {
        q: 'هل يمكن ربط النظام الجديد بأنظمة المحاسبة أو الشحن الحالية؟',
        a: 'نعم، نصمم طبقة تكامل عبر REST APIs وWebhooks لربط النظام بمزودي الدفع والشحن والرسائل وبرامج المحاسبة.',
      },
      {
        q: 'كيف تتم حماية البيانات وإدارة صلاحيات المستخدمين؟',
        a: 'نطبّق تشفير الاتصالات، صلاحيات مخصصة لكل دور وظيفي، سجل تدقيق للعمليات، ونسخاً احتياطياً آلياً منتظماً.',
      },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'طلاب-السعودية-إدارة-وسائل-التواصل-الاجتماعي',
    variant: 'students',
    title: 'طلاب السعودية - إدارة منصات التواصل',
    shortTitle: 'طلاب السعودية',
    category: 'إدارة وسائل التواصل الاجتماعي',
    image: ASSETS.projectSaudiStudents,
    imageAlt: 'صورة تعبيرية لمشروع طلاب السعودية',
    photo: {
      wide: '/assets/aistudio/students-wide_da1aabc9.jpeg',
      tall: '/assets/aistudio/students-tall_154421de.jpeg',
    },
    shot: '',
    heroWordmark: 'طلاب السعودية',
    heroHeadline: 'رحلتك الدراسية تبدأ من هنا',
    heroSubtext: 'معلومات وإرشادات واضحة لاختيار وجهتك وبرنامجك',
    photoAlt: 'صورة تعبيرية لمشروع طلاب السعودية',
    cardSummary:
      'منصة متخصصة في دعم الطلاب داخل المملكة تسهّل الدراسة بالخارج، أدرنا حضورها على وسائل التواصل الاجتماعي.',
    description:
      'طلاب السعودية منصة متخصصة في دعم الطلاب داخل المملكة العربية السعودية، تهدف إلى تسهيل الدراسة بالخارج من خلال تقديم معلومات وإرشادات واضحة تساعد الطلاب على اختيار الوجهة والبرنامج الدراسي المناسب عبر وسائل التواصل الاجتماعي',
    highlights: [
      { label: 'نطاق العمل', value: 'استراتيجية ومحتوى منصات التواصل' },
      { label: 'الجمهور المستهدف', value: 'الطلاب والخريجون في المملكة' },
      { label: 'الأثر الرقمي', value: 'رفع الوعي والتفاعل مع البرامج الدراسية' },
    ],
  },
  {
    slug: 'صحيفة-أصداء-الخليج-موقع-إلكتروني',
    variant: 'asdaa',
    title: 'صحيفة أصداء الخليج - موقع إلكتروني',
    shortTitle: 'صحيفة أصداء الخليج',
    category: 'موقع إلكتروني',
    image: ASSETS.projectAsdaaNews,
    imageAlt: 'صورة تعبيرية لمشروع صحيفة أصداء الخليج',
    photo: {
      wide: '/assets/aistudio/asdaa-wide_15c4802b.jpeg',
      tall: '/assets/aistudio/asdaa-tall_11cb8829.jpeg',
    },
    shot: '',
    heroWordmark: 'أصداء الخليج',
    heroHeadline: 'أخبار الخليج لحظة بلحظة',
    heroSubtext: 'تقارير حصرية وتغطية يومية موثوقة',
    photoAlt: 'صورة تعبيرية لمشروع صحيفة أصداء الخليج',
    cardSummary:
      'صحيفة سعودية مرخصة للأخبار والتقارير الحصرية، صممنا وطورنا موقعها لتحسين تجربة القراءة وتسريع إنتاج المحتوى.',
    description:
      'صحيفة أصداء الخليج هي صحيفة سعودية مرخصة تقدم الأخبار والتقارير الحصرية، بدأنا المشروع بفهم أهداف الصحيفة التي ركزت على تعزيز حضورها الرقمي، تحسين تجربة القراءة للجمهور، وتسريع إنتاج المحتوى بدقة أكبر، خاصة مع التوسع في الأخبار اليومية والفيديوهات ولتحقيق هذا الهدف علينا الاعتماد على خبراتنا في تصميم وتطوير المواقع الالكترونية',
    highlights: [
      { label: 'نطاق العمل', value: 'تصميم وتطوير بوابة إخبارية متكاملة' },
      { label: 'الأولوية التقنية', value: 'سرعة التصفح وتجربة القراءة والوسائط' },
      { label: 'الأثر الرقمي', value: 'تسريع النشر اليومي وتعزيز الأرشفة' },
    ],
  },
  {
    slug: 'فبيكو-إدارة-وسائل-التواصل-الاجتماعي',
    variant: 'fabico',
    title: 'فيبكو - موقع إلكتروني',
    shortTitle: 'فيبكو',
    metaTitle: 'فيبكو - موقع إلكتروني | أعمالنا | بيت التكنولوجيا',
    category: 'موقع إلكتروني',
    image: ASSETS.projectFabicoSocial,
    imageAlt: 'صورة تعبيرية لمشروع فبيكو',
    photo: {
      wide: '/assets/aistudio/fabico-wide_9624b716.jpeg',
      tall: '/assets/aistudio/fabico-tall_de0485dc.jpeg',
    },
    shot: '',
    heroWordmark: 'فيبكو',
    heroHeadline: 'علامة تجارية تصنع حضورها',
    heroSubtext: 'هوية رقمية متكاملة تتواصل بفعالية مع جمهورك',
    photoAlt: 'صورة تعبيرية لمشروع فبيكو',
    client: 'Fpico',
    year: '2025',
    workType: 'تصميم وتطوير مواقع إلكترونية',
    duration: '3 أسابيع',
    stack: ['Angular', 'Laravel', 'SQL'],
    intro: 'فيبكو هي شركة متخصصة في خدمات الإنشاءات والمقاولات داخل المملكة العربية السعودية.',
    cardSummary:
      'فيبكو هي شركة متخصصة في خدمات الإنشاءات والمقاولات داخل المملكة العربية السعودية.',
    description:
      'فيبكو هي شركة متخصصة في خدمات الإنشاءات والمقاولات داخل المملكة العربية السعودية وتتميز بتنفيذ مشاريع كبيرة ومتنوعة تتطلب مستوى عالٍ من الاحترافية والدقة، وكان هدفنا تحويل خبرة الشركة الميدانية إلى تجربة رقمية متكاملة تمكّن العملاء من الاطلاع على المشاريع السابقة والتعرف على الخدمات بشكل سلس وواضح، كما حرصنا على تسهيل جمع بيانات العملاء المحتملين وتعزيز التواصل المباشر معهم.',
    approach: [
      'فيبكو هي شركة متخصصة في خدمات الإنشاءات والمقاولات داخل المملكة العربية السعودية وتتميز بتنفيذ مشاريع كبيرة ومتنوعة تتطلب مستوى عالٍ من الاحترافية والدقة، وكان هدفنا تحويل خبرة الشركة الميدانية إلى تجربة رقمية متكاملة تمكّن العملاء من الاطلاع على المشاريع السابقة والتعرف على الخدمات بشكل سلس وواضح، كما حرصنا على تسهيل جمع بيانات العملاء المحتملين وتعزيز التواصل المباشر معهم.',
      'قمنا بتصميم وتطوير الموقع باستخدام بنية تقنية قوية تعتمد على Angular و Laravel مع قاعدة بيانات SQL لضمان استقرار الموقع وسرعة الأداء، وركزنا على تنظيم المحتوى بطريقة متناسقة تبرز المشاريع والخدمات بشكل جذاب مع الحفاظ على هوية بصرية متكاملة تعكس قوة العلامة التجارية.',
    ],
    challenges: '',
    result: '',
    highlights: [
      { label: 'إدارة الهوية الرقمية والمحتوى الاجتماعي', value: 'تصميم وتطوير مواقع إلكترونية' },
      { label: 'العميل', value: 'Fpico' },
      { label: 'السنة', value: '2025' },
    ],
    factsTitle: 'معلومات عن المشروع',
    facts: [
      { label: 'نوع العمل', value: 'تصميم وتطوير مواقع إلكترونية' },
      { label: 'العميل', value: 'Fpico' },
      { label: 'السنة', value: '2025' },
      { label: 'المدة المستغرقة', value: '3 أسابيع' },
    ],
  },
];

// (default) replace with the real article text
export const ARTICLES: ArticleItem[] = [
  {
    slug: 'ماهي-علاقة-الـ-seo-بالتسويق-الرقمي',
    title: 'ماهي علاقة الـ seo بالتسويق الرقمي',
    date: '28 جمادى الآخر 1448 هـ',
    initials: 'س ر',
    category: 'تحسين محركات البحث', // (default)
    author: 'فريق بيت التكنولوجيا', // (default)
    readMinutes: 5, // (default)
    readTime: '5 دقائق للقراءة',
    excerpt:
      'تعرّف على موقع تحسين محركات البحث داخل منظومة التسويق الرقمي وكيف يدعم نتائجك.', // (default)
    summary:
      'تعرّف على موقع تحسين محركات البحث داخل منظومة التسويق الرقمي وكيف يدعم نتائجك.',
    cover: '', // optional image URL, empty = built cover
    coverKeyword: 'SEO',
    image: ASSETS.blogSeoMarketing,
    imageAlt: 'استراتيجية تحسين محركات البحث والتسويق الرقمي في السوق السعودي',
    tags: ['SEO', 'التسويق الرقمي', 'المحتوى'],
    body: [
      {
        type: 'p',
        text: 'يمثّل تحسين محركات البحث SEO ركيزة أساسية في أي خطة تسويق رقمي حديثة، فهو الجسر الذي يربط بين بحث العميل الفعلي عن خدمة أو حل، وبين ظهور موقعك كخيار موثوق في اللحظة المناسبة.',
      },
      {
        type: 'h2',
        id: 'seo-role-in-marketing',
        text: 'موقع SEO داخل منظومة التسويق الرقمي',
      },
      {
        type: 'p',
        text: 'بينما تستقطب الحملات المدفوعة ومنصات التواصل الانتباه السريع، يبني تحسين محركات البحث تدفقاً مستمراً من الزيارات العضوية عالية النية، ويقلّل تكلفة الاستحواذ على المدى المتوسط والطويل.',
      },
      {
        type: 'list',
        items: [
          'استهداف العملاء في لحظة البحث الفعلية عن خدماتك ومنتجاتك.',
          'دعم الصفحات المقصودة للحملات الإعلانية برفع جودة التجربة والوضوح.',
          'بناء أصل رقمي مستدام يستمر في جلب الفرص حتى بعد توقف الإنفاق الإعلاني.',
        ],
      },
      {
        type: 'h2',
        id: 'integration-with-channels',
        text: 'كيف يتكامل تحسين محركات البحث مع القنوات الأخرى؟',
      },
      {
        type: 'p',
        text: 'بيانات الكلمات المفتاحية التي نجمعها في SEO توجّه صياغة نصوص الإعلانات الممولة وموضوعات المحتوى الاجتماعي، بينما يساهم التفاعل على الشبكات الاجتماعية في تسريع اكتشاف صفحاتك وتعزيز حضور علامتك التجارية.',
      },
      {
        type: 'h2',
        id: 'measuring-real-impact',
        text: 'قياس الأثر الحقيقي على المبيعات والعملاء',
      },
      {
        type: 'p',
        text: 'لا تقتصر نتائج SEO على ترتيب الكلمات المفتاحية فحسب، بل تُقاس بعدد المكالمات وطلبات التواصل وتذاكر الحجز القادمة من البحث العضوي، وربطها بمراحل رحلة العميل داخل موقعك.',
      },
      {
        type: 'p',
        text: 'عندما يعمل تحسين محركات البحث بتناغم مع المحتوى والبرمجة والتجربة البصرية، يتحوّل موقعك من مجرد واجهة تعريفية إلى قناة مبيعات تعمل على مدار الساعة.',
      },
    ],
  },
  {
    slug: 'السيو-التقني-technical-seo',
    title: 'السيو التقني technical seo',
    date: '26 جمادى الآخر 1448 هـ',
    initials: 'ت س',
    category: 'تحسين محركات البحث', // (default)
    author: 'فريق بيت التكنولوجيا', // (default)
    readMinutes: 5, // (default)
    readTime: '5 دقائق للقراءة',
    excerpt:
      'كيف تهيّئ بنية موقعك وسرعته وأرشفته لتفهمه محركات البحث وترفعه في النتائج الأولى.', // (default)
    summary:
      'كيف تهيّئ بنية موقعك وسرعته وأرشفته لتفهمه محركات البحث وترفعه في النتائج الأولى.',
    cover: '', // optional image URL, empty = built cover
    coverKeyword: 'Technical SEO',
    image: ASSETS.blogTechnicalSeo,
    imageAlt: 'تهيئة البنية التقنية وسرعة الموقع لتحسين محركات البحث',
    tags: ['SEO', 'التسويق الرقمي', 'المحتوى'],
    body: [
      {
        type: 'p',
        text: 'السيو التقني Technical SEO هو الأساس الهندسي الذي يمكّن عناكب البحث من الوصول إلى صفحات موقعك وفهم محتواها وأرشفتها بسرعة ودقة، مهما كان حجم الموقع أو تنوع خدماته.',
      },
      {
        type: 'h2',
        id: 'crawling-and-indexing',
        text: 'تسهيل الزحف والأرشفة دون عوائق',
      },
      {
        type: 'p',
        text: 'تبدأ صحة الموقع التقنية من ضبط ملف robots.txt وخرائط الموقع XML Sitemap، والتخلص من الروابط المعطوبة وسلاسل التحويل الطويلة التي تستهلك ميزانية الزحف دون فائدة.',
      },
      {
        type: 'list',
        items: [
          'تقديم خريطة موقع محدثة تتضمن الصفحات القانونية والأساسية فقط.',
          'استخدام وسوم canonical لمنع تكرار المحتوى عبر مسارات مختلفة.',
          'ضمان تصيير النصوص والروابط بوضوح على الخادم لسهولة الفهرسة.',
        ],
      },
      {
        type: 'h2',
        id: 'speed-and-core-web-vitals',
        text: 'السرعة ومؤشرات الأداء Core Web Vitals',
      },
      {
        type: 'p',
        text: 'تُعطي محركات البحث أولوية واضحة للمواقع السريعة والمستقرة بصرياً على الجوال؛ لذا فإن ضغط الصور وتقليل الشيفرات غير الضرورية وتحسين زمن استجابة الخادم تنعكس مباشرة على الترتيب والتحويلات.',
      },
      {
        type: 'h2',
        id: 'structured-data-and-security',
        text: 'البيانات المهيكلة وأمان الاتصال',
      },
      {
        type: 'p',
        text: 'يساعد تفعيل HTTPS وإضافة بيانات Schema المنظمة مثل Article وOrganization وFAQPage محركات البحث على قراءة كيان شركتك بدقة وعرض نتائج أكثر ثراءً في صفحة البحث.',
      },
      {
        type: 'p',
        text: 'الاستثمار في السيو التقني منذ مرحلة تطوير الموقع يوفر شهوراً من الإصلاحات اللاحقة ويضع مشروعك على قاعدة تقنية جاهزة للتصدر.',
      },
    ],
  },
  {
    slug: 'السيو-الداخلي-on-page-seo',
    title: 'السيو الداخلي on-page seo',
    date: '21 جمادى الآخر 1448 هـ',
    initials: 'س د',
    category: 'تحسين محركات البحث', // (default)
    author: 'فريق بيت التكنولوجيا', // (default)
    readMinutes: 4, // (default)
    readTime: '4 دقائق قراءة',
    excerpt:
      'دليل عملي لضبط العناوين والمحتوى والروابط الداخلية داخل صفحات موقعك لجذب زيارات مستهدفة.', // (default)
    summary:
      'دليل عملي لضبط العناوين والمحتوى والروابط الداخلية داخل صفحات موقعك لجذب زيارات مستهدفة.',
    cover: '', // optional image URL, empty = built cover
    coverKeyword: 'On-Page SEO',
    image: ASSETS.blogOnPageSeo,
    imageAlt: 'تنظيم العناوين والمحتوى والروابط الداخلية في صفحات الويب',
    tags: ['SEO', 'التسويق الرقمي', 'المحتوى'],
    body: [
      {
        type: 'p',
        text: 'يركّز السيو الداخلي On-Page SEO على كل ما يراه القارئ ومحرك البحث داخل الصفحة نفسها، بدءاً من وضوح العنوان ووصولاً إلى ترتيب الفقرات وعمق الإجابة وجودة الربط الداخلي.',
      },
      {
        type: 'h2',
        id: 'titles-and-hierarchy',
        text: 'هندسة العناوين وتطابقها مع نية البحث',
      },
      {
        type: 'p',
        text: 'ينبغي أن يحتوي كل عنوان رئيسي H1 ووصف تعريفي Meta Description على الفكرة المحورية للصفحة بصياغة طبيعية تجذب النقر، مع تقسيم النص عبر عناوين H2 وH3 منطقية تسهل المسح السريع.',
      },
      {
        type: 'list',
        items: [
          'عنوان صفحة فريد وواضح يعكس الكلمة الأساسية دون حشو.',
          'روابط قصيرة ومقروءة باللغة العربية تعبّر عن موضوع الصفحة.',
          'نصوص بديلة دقيقة للصور Alt Text تدعم الوصول والفهرسة.',
        ],
      },
      {
        type: 'h2',
        id: 'content-quality-and-readability',
        text: 'جودة المحتوى وتجربة القراءة العربية',
      },
      {
        type: 'p',
        text: 'الخوارزميات الحديثة تقيس مدى استفادة القارئ من المحتوى؛ لذا فإن الفقرات القصيرة والأمثلة العملية من السوق المحلي والإجابات المباشرة تزيد مدة البقاء وتخفض معدل الارتداد.',
      },
      {
        type: 'h2',
        id: 'internal-linking-strategy',
        text: 'استراتيجية الروابط الداخلية وتوزيع القوة',
      },
      {
        type: 'p',
        text: 'ربط المقالات المعرفية بصفحات الخدمات والمشاريع ذات الصلة بنصوص روابط وصفية يوجّه الزائر إلى الخطوة التالية، ويساعد محركات البحث على استيعاب أولوية الصفحات في موقعك.',
      },
      {
        type: 'p',
        text: 'مع الالتزام بهذه الخطوات البسيطة في كل صفحة ومقال تنشره، يرتفع وضوح موقعك تدريجياً وتتحول الزيارات اليومية إلى عملاء مهتمين فعلياً بخدماتك.',
      },
    ],
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: 'كل شيء في مكان واحد',
    techHouse: 'تسويق ومواقع وتطبيقات وذكاء اصطناعي وSEO وسوشيال ميديا في فريق واحد',
    traditional: 'كل خدمة لدى جهة مختلفة',
  },
  {
    feature: 'الخبرة',
    techHouse: 'أكثر من 8 سنوات في السوق السعودي',
    traditional: 'تختلف من جهة لأخرى',
  },
  {
    feature: 'تقنية نبنيها بأنفسنا',
    techHouse: 'برمجيات وتطبيقات وحلول ذكاء اصطناعي من تطوير فريقنا',
    traditional: 'تعتمد على مزودين خارجيين',
  },
  {
    feature: 'قياس النتيجة',
    techHouse: 'تقارير مرتبطة بالنتائج الفعلية كالتواصل والعملاء المحتملين',
    traditional: 'تقارير إعجابات ومشاهدات',
  },
  {
    feature: 'الدعم',
    techHouse: 'دعم مستمر بعد التسليم',
    traditional: 'ينتهي الدعم مع التسليم',
  },
  {
    feature: 'الشراكة',
    techHouse: 'شريكك من البداية للنهاية',
    traditional: 'تنفيذ دون متابعة',
  },
];

export const VALUE_CARDS: ValueCard[] = [
  {
    title: 'تقنية نبنيها بأنفسنا',
    desc: 'نصمم ونطوّر المواقع والتطبيقات والأنظمة الداخلية بفريقنا الهندسي دون الاعتماد على حلول مقيدة.',
    icon: 'terminal',
  },
  {
    title: 'ذكاء اصطناعي في كل خطوة',
    desc: 'ندمج الأتمتة والمساعدين الأذكياء لتسريع خدمة العملاء وتنظيم الطلبات ورفع كفاءة الفرق.',
    icon: 'auto_awesome',
  },
  {
    title: 'تقرير يقيس ما يهمك',
    desc: 'تركز تقاريرنا على المؤشرات الفعلية للنمو: العملاء المحتملون، المكالمات، والتحويلات الحقيقية.',
    icon: 'query_stats',
  },
  {
    title: 'شراكة ودعم مستمر',
    desc: 'نبقى بجانبك بعد الإطلاق للتطوير والتحسين المستمر ومواكبة توسع أعمالك في المملكة.',
    icon: 'handshake',
  },
];

export const AI_CHAT_TABS: AiChatTab[] = [
  {
    id: 'medical',
    label: 'مراكز طبية',
    headerName: 'عيادة الابتسامة',
    headerSub: 'متصل الآن',
    messages: [
      { sender: 'user', text: 'السلام عليكم، ابي احجز موعد تنظيف أسنان', time: '9:41 م' },
      {
        sender: 'bot',
        text: 'وعليكم السلام، حيّاك الله 🌷 عندنا مواعيد متاحة بكرة الساعة 4:30 م و 6:00 م. أي وقت يناسبك؟',
        time: '9:41 م',
      },
      { sender: 'user', text: '6 تمام', time: '9:42 م' },
      {
        sender: 'bot',
        text: 'تم تسجيل حجزك ✅ تنظيف أسنان، بكرة 6:00 م. بنرسل لك تذكير قبل الموعد بساعتين.',
        time: '9:42 م',
      },
    ],
  },
  {
    id: 'schools',
    label: 'مدارس',
    headerName: 'مدرسة تجريبية',
    headerSub: 'متصل الآن',
    messages: [
      { sender: 'user', text: 'رسالة صوتية', time: '7:05 م', isVoiceNote: true, voiceDuration: '0:14' },
      {
        sender: 'bot',
        text: 'أهلاً بك 👋 أرسلت لك تفاصيل الرسوم وخطوات التسجيل للصف الرابع 📄 تحب أحجز لك زيارة للمدرسة؟',
        time: '7:05 م',
      },
      { sender: 'user', text: 'ايوه يوم الأحد', time: '7:06 م' },
      {
        sender: 'bot',
        text: 'تمام، سجلت طلب الزيارة يوم الأحد ✅ وبيتواصل معك قسم القبول لتأكيد الوقت.',
        time: '7:06 م',
      },
    ],
  },
  {
    id: 'ecommerce',
    label: 'متاجر إلكترونية',
    headerName: 'متجر تجريبي',
    headerSub: 'متصل الآن',
    messages: [
      { sender: 'user', text: 'طلبي وصل فين؟ رقم الطلب 4471', time: '11:20 ص' },
      {
        sender: 'bot',
        text: 'طلبك #4471 خرج للتوصيل اليوم 🚚 ومتوقع يوصلك قبل 9 مساءً.',
        time: '11:20 ص',
      },
      { sender: 'user', text: 'عندكم نفس الشنطة باللون الأسود؟', time: '11:21 ص' },
      {
        sender: 'bot',
        text: 'إيه متوفرة ✅ هذا رابطها باللون الأسود. أضيفها لسلتك؟',
        time: '11:21 ص',
      },
    ],
  },
  {
    id: 'events',
    label: 'معارض وفعاليات',
    headerName: 'معرض تجريبي',
    headerSub: 'متصل الآن',
    messages: [
      { sender: 'user', text: 'وين بوابة دخول العارضين؟', time: '7:52 ص' },
      {
        sender: 'bot',
        text: 'بوابة العارضين رقم 3 من الجهة الشمالية، وتفتح 8:00 ص 📍 أرسل لك الموقع على الخريطة؟',
        time: '7:52 ص',
      },
      { sender: 'user', text: 'فيه تسريب مويه عند جناح B12', time: '7:54 ص' },
      {
        sender: 'bot',
        text: 'تم تسجيل البلاغ ✅ رقم 1182، وأُبلغ فريق الصيانة الآن. شكراً لك.',
        time: '7:54 ص',
      },
    ],
  },
];

export const MARQUEE_PHRASE = 'بيت التكنولوجيا شريكك نحو النجاح الرقمي';

export const PLACEHOLDER_LOGOS = Array.from({ length: 8 }, (_, idx) => ({
  id: idx + 1,
  label: `شريك ${idx + 1}`,
}));

export const BENEFITS: BenefitItem[] = [
  {
    num: '01',
    title: 'خبرة متميزة',
    desc: 'فريق متخصص بخبرة تتجاوز 8 سنوات في السوق السعودي، في التسويق الرقمي والبرمجيات.',
    icon: 'award',
  },
  {
    num: '02',
    title: 'تقنيات حديثة',
    desc: 'نعتمد أحدث تقنيات التحول الرقمي والذكاء الاصطناعي في كل مشروع.',
    icon: 'cpu',
  },
  {
    num: '03',
    title: 'التزام بالجودة',
    desc: 'ننفذ مشاريعنا بمعايير عالية ونراجعها قبل التسليم لضمان رضا عملائنا.',
    icon: 'shield-check',
  },
  {
    num: '04',
    title: 'شراكات استراتيجية',
    desc: 'نبني علاقات طويلة مع عملائنا وشركائنا لتحقيق نمو مستدام.',
    icon: 'handshake',
  },
  {
    num: '05',
    title: 'أمان البيانات',
    desc: 'نحمي معلومات عملائك ومشاريعهم بحلول وممارسات أمان موثوقة.',
    icon: 'lock',
  },
  {
    num: '06',
    title: 'إبداع وابتكار',
    desc: 'أفكار وحلول متجددة تواكب التغيّر السريع في الأسواق الرقمية.',
    icon: 'lightbulb',
  },
];

export const PROCESS_STEPS: ProcessStepItem[] = [
  {
    num: '01',
    title: 'نفهم',
    desc: 'نبدأ بجلسة نفهم فيها أهدافك ونشاطك وجمهورك وما تحتاجه فعلاً.',
    deliverable: 'وثيقة الأهداف والاحتياجات',
  },
  {
    num: '02',
    title: 'نصمم',
    desc: 'نقترح الحل المناسب ونخطط المشروع كاملاً قبل أن نبدأ التنفيذ.',
    deliverable: 'خطة العمل والتصاميم',
  },
  {
    num: '03',
    title: 'ننفذ',
    desc: 'نبني وننفذ على مراحل واضحة، مع عرض التقدم ومتابعة مستمرة معك.',
    deliverable: 'النسخة الأولى للمراجعة',
  },
  {
    num: '04',
    title: 'نشغّل وندعم',
    desc: 'نبقى معك بعد الإطلاق: تشغيل ومتابعة وتطوير ودعم فني.',
    deliverable: 'تقارير ودعم مستمر',
  },
];

export const MARKETING_MEGA_ITEMS: MegaMarketingItem[] = [
  {
    title: 'بناء العلامة التجارية والهوية',
    route: '/الخدمات/بناء-العلامة-التجارية-والهوية',
    icon: 'palette',
  },
  {
    title: 'التسويق عبر المؤثرين السعوديين والعالميين',
    route: '/الخدمات/التسويق-عبر-المؤثرين-السعوديين-والعالميين',
    icon: 'megaphone',
  },
  {
    title: 'التسويق بالمحتوى',
    route: '/الخدمات/التسويق-بالمحتوى',
    icon: 'document',
  },
  {
    title: 'إعلانات الدفع مقابل النقر',
    route: '/الخدمات/إعلانات-الدفع-مقابل-النقر',
    icon: 'target',
  },
  {
    title: 'التسويق عبر الفيديو',
    route: '/الخدمات/التسويق-عبر-الفيديو',
    icon: 'video',
  },
  {
    title: 'تحسين محركات البحث',
    route: '/الخدمات/تحسين-محركات-البحث',
    icon: 'seo',
  },
  {
    title: 'إدارة وسائل التواصل الاجتماعي',
    route: '/الخدمات/إدارة-وسائل-التواصل-الاجتماعي',
    icon: 'social',
  },
];

export const TECH_MEGA_ITEMS: MegaTechItem[] = [
  {
    title: 'تصميم وتطوير المواقع الإلكترونية',
    desc: 'مواقع احترافية سريعة ومتجاوبة تعكس علامتك.',
    route: '/الخدمات/تصميم-وتطوير-المواقع-الإلكترونية',
    icon: 'browser',
  },
  {
    title: 'تطوير التطبيقات الجوالة',
    desc: 'تطبيقات iOS وأندرويد بتجربة استخدام سلسة.',
    route: '/الخدمات/تطوير-التطبيقات-الجوالة',
    icon: 'smartphone',
  },
  {
    title: 'البرمجيات والأنظمة المتكاملة',
    desc: 'أنظمة مخصصة تربط عملياتك في منصة واحدة.',
    route: '/الخدمات/البرمجيات-والأنظمة-المتكاملة',
    icon: 'nodes',
  },
  {
    title: 'ذكاء اصطناعي',
    desc: 'حلول وأتمتة ذكية للرد على العملاء وتحليل البيانات.',
    route: '/الخدمات/ذكاء-اصطناعي',
    icon: 'chip',
    badge: 'جديد',
  },
];

export const WHY_JOIN_ITEMS: WhyJoinItem[] = [
  {
    num: '01',
    title: 'الإبداع',
    desc: 'مساحة حقيقية لأفكارك ومشاريع تتحدى مهاراتك.',
    icon: 'lightbulb',
  },
  {
    num: '02',
    title: 'التطور المهني',
    desc: 'نتعلم معاً ونطور مهاراتنا مع كل مشروع جديد.',
    icon: 'trending-up',
  },
  {
    num: '03',
    title: 'روح المبادرة',
    desc: 'نشجع من يقترح ويبادر ويصنع الفرق.',
    icon: 'rocket',
  },
  {
    num: '04',
    title: 'تأثير حقيقي',
    desc: 'عملك يظهر في مشاريع وعلامات سعودية رائدة.',
    icon: 'target',
  },
];

export const CAREERS_STEPS: CareersStepItem[] = [
  {
    num: '01',
    title: 'قدّم طلبك',
    desc: 'أرسل سيرتك الذاتية ونماذج أعمالك.',
  },
  {
    num: '02',
    title: 'مراجعة الطلب',
    desc: 'يراجع فريقنا ملفك ويتواصل معك.',
  },
  {
    num: '03',
    title: 'المقابلة',
    desc: 'نتعرف على خبرتك وأسلوبك في العمل.',
  },
  {
    num: '04',
    title: 'انضم للفريق',
    desc: 'نبدأ رحلتنا معاً في بيت التكنولوجيا.',
  },
];
