<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
const { lang } = useData()
const en = computed(() => lang.value.startsWith('en'))
const ar = computed(() => lang.value.startsWith('ar'))
const t = (zh: string, english: string, arabic?: string) =>
  ar.value && arabic ? arabic : en.value ? english : zh
const link = (path: string) => withBase((en.value ? '/en' : '') + path)
const groups = computed(() => [
  {
    title: t('安装与使用环境', 'Installation & platforms', 'التثبيت والمنصات'),
    id: 'installation',
    items: [
      [t('离线下载与安装', 'Offline installation', 'التثبيت دون اتصال بالمتجر'), '/guide/offline-install'],
      [t('手机与 Safari', 'Mobile & Safari', 'الجوال وSafari'), '/guide/mobile-safari'],
      [t('油猴脚本', 'Userscripts', 'سكربتات المستخدم'), '/guide/userscript'],
      [t('Thunderbird 邮件翻译', 'Thunderbird email translation', 'ترجمة بريد Thunderbird'), '/guide/thunderbird'],
      [t('Zotero 文献翻译', 'Zotero literature translation', 'ترجمة أدبيات Zotero'), '/guide/zotero'],
    ],
  },
  {
    title: t('网页翻译', 'Webpage translation', 'ترجمة صفحات الويب'),
    id: 'webpage',
    items: [
      [
        t('双语翻译与局部翻译', 'Bilingual page & section translation', 'ترجمة الصفحات والأقسام ثنائية اللغة'),
        '/guide/webpage-translation',
      ],
      [t('划词翻译', 'Selection translation', 'الترجمة بتحديد النص'), '/guide/deepseek-harness'],
      [t('悬浮段落翻译', 'Hover translation', 'ترجمة التمرير فوق الفقرات'), '/guide/hover-translation'],
      [t('输入框翻译', 'Input translation', 'ترجمة مربعات الإدخال'), '/guide/input-translation'],
      [t('翻译中心', 'Translation Center', 'مركز الترجمة'), '/guide/translation-center'],
    ],
  },
  {
    title: t('图片、文档与视频', 'Images, documents & video', 'الصور والمستندات والفيديو'),
    id: 'media',
    items: [
      [t('图片与漫画翻译', 'Image & comic translation', 'ترجمة الصور والمانغا'), '/guide/image-translation'],
      [t('圈选翻译', 'Area translation', 'ترجمة المنطقة'), '/guide/area-translation'],
      [t('文档翻译', 'Document translation', 'ترجمة المستندات'), '/guide/document-translation'],
      [t('视频与会议翻译', 'Video & meeting translation', 'ترجمة الفيديو والاجتماعات'), '/guide/video-subtitles'],
    ],
  },
  {
    title: t('学习与表达', 'Learning & writing', 'التعلم والكتابة'),
    id: 'learning',
    items: [
      [t('学习中心', 'Learning center', 'مركز التعلم'), '/guide/vocabulary-book'],
      [t('词性与句法', 'Sentence structure', 'بنية الجملة'), '/guide/sentence-analysis'],
      [t('双语分享卡片', 'Share cards', 'بطاقات المشاركة'), '/guide/share-cards'],
      [t('写作助手', 'Writing assistant', 'مساعد الكتابة'), '/guide/writing-assistant'],
    ],
  },
  {
    title: t('服务与设置', 'Providers & settings', 'الخدمات والإعدادات'),
    id: 'settings',
    items: [
      [t('翻译服务', 'Translation providers', 'خدمات الترجمة'), '/config/translation-engines'],
      [t('外观与阅读辅助', 'Appearance & reading aids', 'المظهر ومساعدات القراءة'), '/config/appearance'],
      [t('快捷键与触发方式', 'Shortcuts & triggers', 'الاختصارات والمشغلات'), '/guide/custom-hotkey'],
      [t('术语库', 'Glossaries', 'قواميس المصطلحات'), '/guide/glossary'],
      [t('网站规则', 'Site rules', 'قواعد المواقع'), '/config/site-adaptation'],
      [t('备份与同步', 'Backup & sync', 'النسخ الاحتياطي والمزامنة'), '/config/backup-sync'],
      [t('WebDAV 云备份', 'WebDAV backup', 'النسخ الاحتياطي عبر WebDAV'), '/guide/webdav'],
      [t('翻译统计', 'Translation statistics', 'إحصائيات الترجمة'), '/guide/translation-stats'],
      [t('模型用量', 'Model usage', 'استخدام النماذج'), '/guide/model-usage'],
    ],
  },
])
</script>
<template>
  <div class="fr-docs">
    <div class="fr-docs-intro">
      <p class="fr-docs-eyebrow">{{ t('Nutqo', 'Nutqo') }}</p>
      <h1>{{ t('使用文档', 'Documentation', 'الوثائق') }}</h1>
      <p>
        {{
          t(
            '查找安装、翻译、学习和设置的操作步骤。',
            'Find steps for installation, translation, learning, and settings.',
            'اعثر على خطوات التثبيت والترجمة والتعلم والإعدادات.'
          )
        }}
      </p>
    </div>
    <section class="fr-docs-start" aria-labelledby="fr-start-title">
      <h2 id="fr-start-title">{{ t('快速开始', 'Quick start', 'البدء السريع') }}</h2>
      <p>
        {{
          t(
            '安装插件、固定图标、选择目标语言，翻译第一篇网页。',
            'Install and pin the extension, choose a target language, and translate your first webpage.',
            'ثبّت الإضافة، وثبّت أيقونتها، واختر لغتك المستهدفة، وترجم أول صفحة لك.'
          )
        }}
      </p>
      <a class="bv-button bv-primary" :href="link('/guide/getting-started')"
         >{{ t('查看快速开始', 'Open the quick start guide', 'افتح دليل البدء السريع') }} →</a
      >
    </section>
    <h2>{{ t('指南目录', 'Browse guides', 'تصفح الأدلة') }}</h2>
    <div class="fr-docs-directory">
      <section v-for="group in groups" :key="group.id" class="fr-docs-group">
        <h3 :id="en ? group.title.toLowerCase().replace(/[^a-z]+/g, '-') : group.title">
          {{ group.title }}
        </h3>
        <div class="fr-docs-links">
          <a v-for="item in group.items" :key="item[1]" :href="link(item[1])"
            >{{ item[0] }} <span aria-hidden="true">→</span></a
          >
        </div>
      </section>
    </div>
    <section class="fr-docs-help">
      <h2>{{ t('设计与贡献', 'Design & contribution', 'التصميم والمساهمة') }}</h2>
      <p>{{ t('查看视觉规范与真实组件，在不同主题和尺寸下体验界面交互。', 'Explore visual guidelines and real components across themes and screen sizes.', 'استكشف إرشادات التصميم والمكونات الحقيقية عبر السمات وأحجام الشاشات.') }}</p>
      <a :href="link('/guide/design-system')" >{{ t('设计系统与组件预览', 'Design system & component previews', 'نظام التصميم ومعاينة المكونات') }} →</a>
    </section>
    <section class="fr-docs-help">
      <h2>{{ t('帮助', 'Help', 'المساعدة') }}</h2>
      <a :href="link('/guide/faq')" >{{ t('常见问题与排查', 'Questions & troubleshooting', 'الأسئلة الشائعة واستكشاف الأخطاء') }} →</a>
      <a :href="link('/guide/privacy')" >{{ t('数据与隐私', 'Data & privacy', 'البيانات والخصوصية') }} →</a>
    </section>
  </div>
</template>
