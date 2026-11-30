/**
 * @file src/app/offscreen/imageTranslationRuntime.ts
 * 文件职责：为离屏图片与漫画翻译延迟加载层提供精确具名重导出桶，使打包器在按需分块时完整剪除未使用的内部符号。
 * 主要内容：汇总远程图片抓取、OCR 语言包下载删除与释放、区域及整图识别绘制、漫画模型状态清理及本地推理诊断端口。
 * 模块边界：纯具名重导出桶，不持有状态、不注册消息监听，仅由 offscreen/imageTranslation.ts 在首次调用时动态导入。
 */
export {fetchImageInOffscreen} from '@/src/features/image-translation/services/remoteImage';
export {
    disposeImageOcrWorker,
    downloadImageOcrLanguages,
    removeImageOcrLanguages,
} from '@/src/features/image-translation/services/ocrRuntime';
export {
    cropAreaInOffscreen,
    translateAreaInOffscreen,
    translateImageInOffscreen,
} from '@/src/features/image-translation/services/offscreenRuntime';
export {mangaOcrModelStatus} from '@/src/features/image-translation/services/mangaOcrAssets';
export {mangaInferenceClient} from '@/src/features/image-translation/services/mangaInferenceClient';
export {disposeMangaModels, removeMangaModels} from '@/src/features/image-translation/services/mangaOcr';
