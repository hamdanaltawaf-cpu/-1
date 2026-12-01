/**
 * @file src/app/offscreen/imageTranslation.ts
 * 文件职责：按需延迟装配 Offscreen Document 中图片读取、OCR、图片重绘以及圈选裁剪识别所需的能力，避免离屏容器启动时立即解析重型图像与漫画引擎。
 * 主要内容：通过单一具名重导出桶惰性加载远程图片读取、OCR 语言包管理、整图与区域识别绘制、漫画模型状态清理及本地推理诊断，仅在运行时已加载后执行资源释放。
 * 模块边界：该适配层不监听 runtime 消息、不探测浏览器 capability，也不自行持有底层 Worker；具体图像读取、OCR 与绘制逻辑仍归属 image-translation feature services。
 */
import type {MangaInferenceDiagnostics} from '@/src/features/image-translation/services/mangaInferenceClient';

type ImageTranslationRuntimeModule = typeof import('./imageTranslationRuntime');

let loadedRuntime: ImageTranslationRuntimeModule | undefined;

async function ensureImageTranslationRuntime(): Promise<ImageTranslationRuntimeModule> {
    loadedRuntime ??= await import('./imageTranslationRuntime');
    return loadedRuntime;
}

export async function fetchImageInOffscreen(
    ...args: Parameters<ImageTranslationRuntimeModule['fetchImageInOffscreen']>
): ReturnType<ImageTranslationRuntimeModule['fetchImageInOffscreen']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.fetchImageInOffscreen(...args);
}

export async function downloadImageOcrLanguages(
    ...args: Parameters<ImageTranslationRuntimeModule['downloadImageOcrLanguages']>
): ReturnType<ImageTranslationRuntimeModule['downloadImageOcrLanguages']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.downloadImageOcrLanguages(...args);
}

export async function removeImageOcrLanguages(
    ...args: Parameters<ImageTranslationRuntimeModule['removeImageOcrLanguages']>
): ReturnType<ImageTranslationRuntimeModule['removeImageOcrLanguages']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.removeImageOcrLanguages(...args);
}

export function disposeImageOcrWorker(): void {
    loadedRuntime?.disposeImageOcrWorker();
}

export async function cropAreaInOffscreen(
    ...args: Parameters<ImageTranslationRuntimeModule['cropAreaInOffscreen']>
): ReturnType<ImageTranslationRuntimeModule['cropAreaInOffscreen']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.cropAreaInOffscreen(...args);
}

export async function translateAreaInOffscreen(
    ...args: Parameters<ImageTranslationRuntimeModule['translateAreaInOffscreen']>
): ReturnType<ImageTranslationRuntimeModule['translateAreaInOffscreen']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.translateAreaInOffscreen(...args);
}

export async function translateImageInOffscreen(
    ...args: Parameters<ImageTranslationRuntimeModule['translateImageInOffscreen']>
): ReturnType<ImageTranslationRuntimeModule['translateImageInOffscreen']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.translateImageInOffscreen(...args);
}

export async function mangaOcrModelStatus(): ReturnType<ImageTranslationRuntimeModule['mangaOcrModelStatus']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.mangaOcrModelStatus();
}

export const mangaInferenceClient = {
    getDiagnostics(): MangaInferenceDiagnostics {
        return loadedRuntime
            ? loadedRuntime.mangaInferenceClient.getDiagnostics()
            : {preference: 'auto', cpuFallback: false, stage: 'idle', executionProviders: []};
    },
};

export async function removeMangaModels(): ReturnType<ImageTranslationRuntimeModule['removeMangaModels']> {
    const runtime = await ensureImageTranslationRuntime();
    return runtime.removeMangaModels();
}

export function disposeMangaModels(): void {
    loadedRuntime?.disposeMangaModels();
}
