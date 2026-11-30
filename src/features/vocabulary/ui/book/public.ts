/**
 * @file src/features/vocabulary/ui/book/public.ts
 * 文件职责：为学习中心默认收藏页提供独立的轻量公共组件出口，避免静态引入材料工作区子模块。
 * 主要内容：单独静态导出 VocabularyBook 组件，使默认收藏视图与按需加载的阅读材料面板完全分块。
 * 模块边界：仅向界面组合层暴露收藏视图组件，不携带材料导入、备份或文档恢复客户端，数据契约仍在 vocabulary/public.ts。
 */
export {default as VocabularyBook} from '../VocabularyBook.vue';
