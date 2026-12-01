/**
 * @file src/services/translation/textClient.ts
 * 文件职责：为按需加载文本翻译客户端的界面与适配器提供窄重导出出口，隔离视频字幕专属翻译入口。
 * 主要内容：单独重导出 translateText 与 translateTextBatch，使动态导入命名空间只暴露文本翻译入口并保持单文件脚本摇树裁剪。
 * 模块边界：仅作为通用文本翻译客户端的纯静态重导出层，不新增请求调度、缓存或配置状态，底层协议仍归 services/translation/client.ts。
 */
export {translateText, translateTextBatch} from '@/src/services/translation/client';
