/**
 * @file src/features/document-translation/pdfSource/public.ts
 * 文件职责：为后台原生 PDF 右键选区与工具栏动作暴露独立的 PDF 网址规范化公共契约。
 * 主要内容：转发在线 PDF 地址规范化、来源提取与内部阅读器路由构造函数，保持轻量零依赖调用面。
 * 模块边界：纯 URL 解析出口，不引入 Vue 异步组件、文档二进制编解码、站点规则目录或浏览器预览层。
 */
export {createPdfReaderUrl, getPdfSourceUrl, normalizeOnlinePdfUrl} from '../core/pdfSource';
