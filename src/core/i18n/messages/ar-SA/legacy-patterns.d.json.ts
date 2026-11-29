/**
 * @file src/core/i18n/messages/ar-SA/legacy-patterns.d.json.ts
 * 文件职责：为阿拉伯语旧文案正则模板目录 legacy-patterns.json 提供轻量 TypeScript 模块类型声明。
 * 主要内容：将 legacy-patterns.json 的默认导出约束为 LegacyPatternSet，避免编译器展开预生成的早晚期正则模板元组。
 * 模块边界：仅承担编译期模块类型声明，不改变构建产物或运行期匹配顺序；模板语法与捕获组由 i18n 测试校验。
 */
import type {LegacyPatternSet} from '../../types';

declare const legacyPatterns: LegacyPatternSet;
export default legacyPatterns;
