/**
 * @file src/services/translation/timeout.ts
 * 文件职责：集中计算单条、批量与 Chrome 本地翻译请求的客户端超时预算及后台结果收取宽限时间。
 * 主要内容：区分 AI 服务用户预算、Chrome 单条模型准备与批量常规超时，并保留调用方显式传入的超时语义。
 * 模块边界：仅读取服务目录分类与配置中的 AI 超时秒数，不初始化翻译队列、语言预检或浏览器消息通道。
 */
import {services, servicesType} from '@/src/core/config/catalog';
import {normalizeAiRequestTimeoutMs} from '@/src/core/config/aiRequestTimeout';
import {config} from '@/src/services/config/store';

const DEFAULT_TRANSLATION_TIMEOUT_MS = 45_000;
const DEFAULT_CHROME_TRANSLATION_TIMEOUT_MS = 300_000;
export const TRANSLATION_RESPONSE_GRACE_MS = 1_000;

/** 设置秒数属于后台 AI 预算；页面额外等待一秒收取后台超时结果。批量 Chrome 沿用 45 秒，单条允许模型准备；显式 timeout 保留既有总等待语义。 */
export function getTranslationTimeout(service: string, explicitTimeout?: number, batch = false): number {
    if (explicitTimeout !== undefined) return explicitTimeout;
    if (service === services.chromeTranslator) return batch ? DEFAULT_TRANSLATION_TIMEOUT_MS : DEFAULT_CHROME_TRANSLATION_TIMEOUT_MS;
    return servicesType.isAI(service)
        ? normalizeAiRequestTimeoutMs(config.aiRequestTimeoutMs) + TRANSLATION_RESPONSE_GRACE_MS
        : DEFAULT_TRANSLATION_TIMEOUT_MS;
}
