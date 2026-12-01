/**
 * @file src/services/translation/textClient.ts
 * 文件职责：为按需加载文本翻译客户端的界面与适配器提供窄重导出边界，使 Rollup/Rolldown 动态导入命名空间仅暴露文本翻译入口，不将视频字幕专属入口保留进单文件构建。
 */
export {translateText, translateTextBatch} from '@/src/services/translation/client';
