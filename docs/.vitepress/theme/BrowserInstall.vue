<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import BrowserGlyph from './BrowserGlyph.vue'
const props = defineProps<{ en?: boolean; ar?: boolean; showDocs?: boolean }>()
const { lang } = useData()
const isAr = () => props.ar || (!props.en && lang.value.startsWith('ar'))
const isEn = () => props.en || (!props.ar && lang.value.startsWith('en'))
const t = (zh: string, english: string, arabic?: string) =>
  isAr() && arabic ? arabic : isEn() ? english : zh
const menu = ref<HTMLDetailsElement | null>(null)
function outside(event: MouseEvent) {
  if (event.target instanceof Node && !menu.value?.contains(event.target) && menu.value)
    menu.value.open = false
}
function escape(event: KeyboardEvent) {
  if (event.key === 'Escape' && menu.value?.open) {
    menu.value.open = false
    menu.value.querySelector('summary')?.focus()
  }
}
onMounted(() => {
  document.addEventListener('click', outside)
  document.addEventListener('keydown', escape)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', outside)
  document.removeEventListener('keydown', escape)
})
</script>
<template>
  <div class="bv-install">
    <div class="bv-install-actions">
      <a
        class="bv-button bv-primary"
        href="https://github.com/hamdanaltawaf-cpu/Nutqo/releases/latest"
        target="_blank"
        rel="noopener noreferrer"
      >
        <BrowserGlyph browser="Chrome" />{{ t('下载 Nutqo', 'Download Nutqo', 'حمّل Nutqo') }}
      </a>
      <details ref="menu" class="bv-browser-menu">
        <summary class="bv-button bv-secondary">
          <span class="bv-browser-pair"
            ><BrowserGlyph browser="Edge" /><BrowserGlyph browser="Firefox"
          /></span>
          {{ t('其他浏览器', 'Other browsers', 'متصفحات أخرى') }}
          <svg class="bv-menu-chevron" viewBox="0 0 16 16" aria-hidden="true">
            <path d="m4 6 4 4 4-4" />
          </svg>
        </summary>
        <div class="bv-browser-options">
          <a
            href="https://github.com/hamdanaltawaf-cpu/Nutqo/releases/latest"
            target="_blank"
            rel="noopener noreferrer"
            ><BrowserGlyph browser="Chrome" /><span>Chrome</span
            ><span aria-hidden="true">↗</span></a
          >
          <a
            href="https://github.com/hamdanaltawaf-cpu/Nutqo/releases/latest"
            target="_blank"
            rel="noopener noreferrer"
            ><BrowserGlyph browser="Firefox" /><span>Firefox</span
            ><span aria-hidden="true">↗</span></a
          >
          <a class="bv-platform-guide" :href="withBase((isEn() ? '/en' : '') + '/guide/getting-started')"
            >{{ t('更多安装方式', 'More installation options', 'خيارات تثبيت إضافية')
            }}<span aria-hidden="true">→</span></a
          >
        </div>
      </details>
      <a
        v-if="showDocs"
        class="bv-button bv-secondary bv-docs-link"
        :href="withBase((isEn() ? '/en' : '') + '/docs/')"
        >{{ t('使用文档', 'Documentation', 'الوثائق') }}</a
      >
    </div>
    <div class="bv-install-fallbacks">
      <span>{{ t('发布包', 'Release packages', 'حزم الإصدار') }}</span>
      <div class="bv-install-fallback-links">
        <a
          href="https://github.com/hamdanaltawaf-cpu/Nutqo/releases/latest"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('从 GitHub 下载', 'Download from GitHub', 'التنزيل من GitHub') }}
        </a>
      </div>
    </div>
  </div>
</template>
