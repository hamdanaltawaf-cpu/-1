import brandTaglines from '../../src/core/i18n/messages/brand-taglines.json'
import { defineConfig, type DefaultTheme } from 'vitepress'

const arSidebarLabels: Record<string, string> = {
  '/docs/': 'الوثائق',
  '/guide/getting-started': 'البدء السريع',
  '/guide/offline-install': 'التنزيل والتثبيت دون اتصال',
  '/guide/features': 'نظرة عامة على الميزات',
  '/guide/webpage-translation': 'ترجمة الصفحة والأقسام',
  '/guide/deepseek-harness': 'الترجمة بتحديد النص',
  '/guide/hover-translation': 'ترجمة التمرير فوق الفقرات',
  '/guide/input-translation': 'ترجمة مربعات الإدخال',
  '/guide/translation-center': 'مركز الترجمة',
  '/guide/information-highlight': 'التمييز الذكي',
  '/guide/image-translation': 'ترجمة الصور والمانغا',
  '/guide/area-translation': 'ترجمة المنطقة',
  '/guide/document-translation': 'ترجمة المستندات',
  '/guide/video-subtitles': 'ترجمة الفيديو والاجتماعات',
  '/guide/vocabulary-book': 'مركز التعلم',
  '/guide/sentence-analysis': 'بنية الجملة',
  '/guide/share-cards': 'بطاقات المشاركة',
  '/guide/writing-assistant': 'مساعد الكتابة',
  '/config/': 'نظرة عامة على الإعدادات',
  '/config/privacy-protection': 'خصوصية الترجمة',
  '/config/translation-engines': 'خدمات الترجمة',
  '/config/chatgpt-plan': 'حالة اتصال خطة ChatGPT',
  '/config/appearance': 'المظهر ومساعدات القراءة',
  '/guide/glossary': 'قواميس المصطلحات',
  '/guide/custom-hotkey': 'الاختصارات والمشغلات',
  '/config/site-adaptation': 'قواعد المواقع ومنطقة القراءة',
  '/config/backup-sync': 'النسخ الاحتياطي والمزامنة',
  '/guide/webdav': 'النسخ الاحتياطي السحابي عبر WebDAV',
  '/guide/translation-stats': 'إحصائيات الترجمة',
  '/guide/model-usage': 'استخدام نماذج الذكاء الاصطناعي',
  '/guide/chrome-translator': 'ترجمة Chrome المحلية',
  '/guide/userscript': 'سكربت المستخدم',
  '/guide/mobile-safari': 'الجوال وSafari',
  '/guide/thunderbird': 'ترجمة بريد Thunderbird',
  '/guide/zotero': 'ترجمة أدبيات Zotero',
  '/guide/design-system': 'نظام التصميم ومعاينة المكونات',
  '/guide/chatgpt-application': 'للمشرفين: طلب اتصال ChatGPT',
  '/guide/faq': 'الأسئلة الشائعة واستكشاف الأخطاء',
  '/guide/privacy': 'سياسة الخصوصية',
  '/guide/support': 'الدعم',
}
const guide = (en = false, ar = false): DefaultTheme.SidebarItem[] => {
  const p = en ? '/en' : ''
  const item = (zh: string, english: string, path: string) => ({
    text: ar ? (arSidebarLabels[path] ?? english) : en ? english : zh,
    link: p + path,
  })
  const group = (zh: string, english: string, arabic: string) => (ar ? arabic : en ? english : zh)
  return [
    {
      text: group('快速开始', 'Start here', 'ابدأ من هنا'),
      items: [
        item('文档首页', 'Documentation', '/docs/'),
        item('快速开始', 'Quick start', '/guide/getting-started'),
        item('离线下载与安装', 'Offline download & installation', '/guide/offline-install'),
        item('功能概览', 'Feature overview', '/guide/features'),
      ],
    },
    {
      collapsed: true,
      text: group('网页翻译', 'Webpage translation', 'ترجمة صفحات الويب'),
      items: [
        item('全文与局部翻译', 'Page & section translation', '/guide/webpage-translation'),
        item('划词翻译', 'Selection translation', '/guide/deepseek-harness'),
        item('悬浮段落翻译', 'Hover translation', '/guide/hover-translation'),
        item('输入框翻译', 'Input translation', '/guide/input-translation'),
        item('翻译中心', 'Translation Center', '/guide/translation-center'),
        item('智能高亮', 'Smart Highlighting', '/guide/information-highlight'),
      ],
    },
    {
      collapsed: true,
      text: group('图片、文档与视频', 'Images, documents & video', 'الصور والمستندات والفيديو'),
      items: [
        item('图片与漫画翻译', 'Image & comic translation', '/guide/image-translation'),
        item('圈选翻译', 'Area translation', '/guide/area-translation'),
        item('文档翻译', 'Document translation', '/guide/document-translation'),
        item('视频与会议翻译', 'Video & meeting translation', '/guide/video-subtitles'),
      ],
    },
    {
      collapsed: true,
      text: group('学习与表达', 'Learning & expression', 'التعلم والتعبير'),
      items: [
        item('学习中心', 'Learning center', '/guide/vocabulary-book'),
        item('词性与句法', 'Sentence structure', '/guide/sentence-analysis'),
        item('双语分享卡片', 'Share cards', '/guide/share-cards'),
        item('写作助手', 'Writing assistant', '/guide/writing-assistant'),
      ],
    },
    {
      text: group('服务与设置', 'Providers & settings', 'الخدمات والإعدادات'),
      collapsed: true,
      items: [
        item('设置概览', 'Settings overview', '/config/'),
        item('翻译隐私防护', 'Translation privacy', '/config/privacy-protection'),
        item('翻译服务', 'Translation providers', '/config/translation-engines'),
        item('ChatGPT 套餐接入状态', 'ChatGPT plan availability', '/config/chatgpt-plan'),
        item('译文外观与阅读辅助', 'Appearance & reading aids', '/config/appearance'),
        item('术语库', 'Glossaries', '/guide/glossary'),
        item('快捷键与触发方式', 'Shortcuts & triggers', '/guide/custom-hotkey'),
        item('网站规则与阅读范围', 'Site rules & reading area', '/config/site-adaptation'),
        item('备份与同步', 'Backup & sync', '/config/backup-sync'),
        item('WebDAV 云备份', 'WebDAV cloud backup', '/guide/webdav'),
        item('翻译统计', 'Translation statistics', '/guide/translation-stats'),
        item('模型用量', 'AI usage', '/guide/model-usage'),
      ],
    },
    {
      text: group('更多平台', 'More platforms', 'منصات أخرى'),
      collapsed: true,
      items: [
        item('Chrome 本地翻译', 'Chrome local translation', '/guide/chrome-translator'),
        item('油猴脚本', 'Userscript', '/guide/userscript'),
        item('移动端与 Safari', 'Mobile & Safari', '/guide/mobile-safari'),
        item('Thunderbird 邮件翻译', 'Thunderbird email translation', '/guide/thunderbird'),
        item('Zotero 文献翻译', 'Zotero literature translation', '/guide/zotero'),
      ],
    },
    {
      collapsed: true,
      text: group('设计与贡献', 'Design & contribution', 'التصميم والمساهمة'),
      items: [
        item('设计系统与组件预览', 'Design system & component previews', '/guide/design-system'),
        item('维护者申请 ChatGPT 接入', 'Maintainers: ChatGPT application', '/guide/chatgpt-application'),
      ],
    },
    {
      collapsed: true,
      text: group('帮助', 'Help', 'المساعدة'),
      items: [
        item('常见问题', 'Troubleshooting', '/guide/faq'),
        item('隐私政策', 'Privacy policy', '/guide/privacy'),
        item('赞助与支持', 'Sponsorship & support', '/guide/support'),
      ],
    },
  ]
}
const theme = (en = false, ar = false): DefaultTheme.Config => ({
  siteTitle: false,
  nav: [
    { text: en ? 'Features' : ar ? 'الميزات' : '功能', link: en ? '/en/#features' : '/#features' },
    {
      text: en ? 'Documentation' : ar ? 'الوثائق' : '使用文档',
      link: en ? '/en/docs/' : '/docs/',
      activeMatch: '^/(en/)?(docs|guide|config)/',
    },
    { text: en ? 'Help' : ar ? 'المساعدة' : '帮助', link: en ? '/en/guide/faq' : '/guide/faq' },
    {
      text: en ? 'Install' : ar ? 'التثبيت' : '安装',
      link: en ? '/en/guide/getting-started#install' : '/guide/getting-started#التثبيت',
    },
  ],
  sidebar: en
    ? { '/en/docs/': guide(true), '/en/guide/': guide(true), '/en/config/': guide(true) }
    : { '/docs/': guide(false, ar), '/guide/': guide(false, ar), '/config/': guide(false, ar) },
  outline: {
    level: [2, 3] as [number, number],
    label: en ? 'On this page' : ar ? 'في هذه الصفحة' : '本页目录',
  },
  docFooter: { prev: en ? 'Previous' : ar ? 'السابق' : '上一篇', next: en ? 'Next' : ar ? 'التالي' : '下一篇' },
  sidebarMenuLabel: en ? 'Menu' : ar ? 'القائمة' : '目录',
  returnToTopLabel: en ? 'Back to top' : ar ? 'العودة إلى الأعلى' : '回到顶部',
  darkModeSwitchLabel: en ? 'Appearance' : ar ? 'المظهر' : '外观',
  lightModeSwitchTitle: en ? 'Switch to light theme' : ar ? 'التبديل إلى السمة الفاتحة' : '切换浅色',
  darkModeSwitchTitle: en ? 'Switch to dark theme' : ar ? 'التبديل إلى السمة الداكنة' : '切换深色',
  langMenuLabel: en ? 'Language' : ar ? 'اللغة' : '切换语言',
  lastUpdated: { text: en ? 'Last updated' : ar ? 'آخر تحديث' : '最后更新' },
  footer: {
    message: en
      ? `${brandTaglines['en-US']} · <a href="/en/guide/privacy">Privacy policy</a>`
      : ar
        ? `${brandTaglines['ar-SA']} · <a href="/guide/privacy">سياسة الخصوصية</a>`
        : `${brandTaglines['zh-CN']} · <a href="/guide/privacy">隐私政策</a>`,
    copyright: '© Nutqo · GPL-3.0',
  },
})
export default defineConfig({
  title: 'Nutqo',
  description: `${brandTaglines['ar-SA']} إضافة متصفح مفتوحة المصدر للترجمة ثنائية اللغة.`,
  lang: 'ar-SA',
  appearance: false,
  base: '/Nutqo/',
  sitemap: { hostname: 'https://hamdanaltawaf-cpu.github.io/Nutqo' },
  transformHead({ pageData }) {
    if (pageData.relativePath === '404.md') {
      return [['meta', { name: 'robots', content: 'noindex' }]]
    }
    let route = pageData.relativePath.replace(/index\.md$/, '').replace(/\.md$/, '')
    route = route.replace(/^(en\/)?guide\/$/, '$1docs/')
    route = route.replace(/^(en\/)?writing-assistant$/, '$1guide/writing-assistant')
    route = route.replace(/^(en\/)?guide\/privacy-policy$/, '$1guide/privacy')
    const canonical = `https://hamdanaltawaf-cpu.github.io/Nutqo/${route}`
    const opposite = route.startsWith('en/') ? route.slice(3) : `en/${route}`
    return [
      ['link', { rel: 'canonical', href: canonical }],
      [
        'link',
        { rel: 'alternate', hreflang: route.startsWith('en/') ? 'en' : 'ar', href: canonical },
      ],
      [
        'link',
        {
          rel: 'alternate',
          hreflang: route.startsWith('en/') ? 'ar' : 'en',
          href: `https://hamdanaltawaf-cpu.github.io/Nutqo/${opposite}`,
        },
      ],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:url', content: canonical }],
    ]
  },
  lastUpdated: true,
  cleanUrls: true,
  srcExclude: [
    'architecture.md',
    'testing.md',
    'testing/**',
    'reports/**',
    'maintainers/**',
    'contributing/**',
    'development/**',
    'free-translation-apis.md',
  ],
  head: [
    ['meta', { name: 'theme-color', content: '#3B4FD9' }],
    ['link', { rel: 'icon', href: '/Nutqo/brand-icon.webp' }],
  ],
  locales: {
    // GuideLayout provides a stable page-level switch; translated headings have different hashes.
    root: {
      label: '',
      lang: 'ar-SA',
      dir: 'rtl',
      title: 'Nutqo',
      description: `${brandTaglines['ar-SA']} إضافة متصفح مفتوحة المصدر للترجمة ثنائية اللغة.`,
      head: [['meta', { property: 'og:site_name', content: 'Nutqo' }]],
      themeConfig: theme(false, true),
    },
    en: {
      label: '',
      lang: 'en',
      title: 'Nutqo',
      head: [['meta', { property: 'og:site_name', content: 'Nutqo' }]],
      description: `${brandTaglines['en-US']} An open-source browser extension for bilingual translation.`,
      themeConfig: theme(true),
    },
  },
  themeConfig: {
    logo: '/brand-icon.webp',
    siteTitle: 'Nutqo',
    socialLinks: [{ icon: 'github', link: 'https://github.com/hamdanaltawaf-cpu/Nutqo' }],
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: { buttonText: 'بحث', buttonAriaLabel: 'بحث في دليل الاستخدام' },
              modal: {
                noResultsText: 'لا توجد نتائج مطابقة',
                resetButtonTitle: 'مسح البحث',
                footer: {
                  selectText: 'اختيار',
                  navigateText: 'تنقّل',
                  closeText: 'إغلاق',
                },
              },
            },
          },
        },
      },
    },
  },
})
