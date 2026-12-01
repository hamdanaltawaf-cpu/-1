/**
 * @file src/core/language/localTranslation.ts
 *
 * 文件职责：把指定或自动识别的翻译语言解析为本地模型 tokenizer 接受的语言码。
 * 主要内容：绑定统一全文语言识别链并转交纯语言码映射规则，保持 OPUS、混元、M2M100 与 NLLB 的语言别名、简繁映射和不支持语言错误一致。
 * 模块边界：本文件属于 core 纯语言规则，不读配置存储、不访问页面或模型运行时；依赖静态模型目录，配置目录不得反向依赖本模块或文本检测。
 */
import {detectlang} from './detect';
import {resolveLocalTranslationLanguageCodeWithDetector} from './localTranslationCodes';

/** 把 FluentRead 的语言码转换为所选模型 tokenizer 接受的语言码。 */
export function resolveLocalTranslationLanguageCode(
    modelValue: unknown,
    languageValue: unknown,
    textForAutoDetection = '',
): string {
    return resolveLocalTranslationLanguageCodeWithDetector(
        modelValue,
        languageValue,
        textForAutoDetection,
        detectlang,
    );
}
