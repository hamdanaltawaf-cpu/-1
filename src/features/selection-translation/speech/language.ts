/**
 * @file src/features/selection-translation/speech/language.ts
 * 文件职责：把词条、划词与学习界面传入的语言标记规范化为语音合成引擎可直接消费的 BCP-47 音色标签。
 * 主要内容：展开三位 ISO 639-3 主语言码并保留原有脚本与地区子标签，识别简繁中文脚本，提供常用语种默认朗读地区别名及安全回退。
 * 模块边界：纯字符串与语言代码映射函数，不加载统计语言检测词表、不发起后台消息，也不推断翻译跳过方向。
 */
import {getChineseScript} from '@/src/core/language/chinese';
import {normalizeDetectedLanguageCode} from '@/src/core/language/codes';

export function normalizeSpeechLanguage(language: string | undefined, fallback = 'en-US'): string {
    let normalized = String(language ?? '').trim().replace(/_/g, '-');
    // 词书导入和语言检测可能保存 ISO 639-3（如 eng、jpn）；只归一化主语言子标签，
    // 再拼回原来的脚本和地区，避免 zho-Hant 被扩展成 zh-Hant-Hant。
    if (/^[a-z]{3}(?:-|$)/iu.test(normalized)) {
        const [primary, ...subtags] = normalized.split('-');
        const canonical = normalizeDetectedLanguageCode(primary);
        if (canonical) normalized = [canonical, ...subtags].join('-');
    }
    const lower = normalized.toLowerCase();
    if (!normalized || ['auto', 'detect', 'unknown', 'und'].includes(lower)) return fallback;

    const script = getChineseScript(normalized);
    if (script) return script === 'Hans' ? 'zh-CN' : 'zh-TW';

    const aliases: Record<string, string> = {
        // 只选择普通话朗读音色，不据此推断原文的简繁或跳过翻译。
        'cmn': 'zh-CN',
        'zho': 'zh-CN',
        'chi': 'zh-CN',
        'en': 'en-US',
        'ja': 'ja-JP',
        'ko': 'ko-KR',
        'fr': 'fr-FR',
        'de': 'de-DE',
        'es': 'es-ES',
        'it': 'it-IT',
        'pt': 'pt-BR',
        'ru': 'ru-RU',
    };

    if (Object.hasOwn(aliases, lower)) return aliases[lower];
    return /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(normalized) ? normalized : fallback;
}
