/**
 * @file src/core/i18n/messages/ar-SA.ts
 * 文件职责：聚合沙特阿拉伯语（ar-SA）界面翻译目录、旧文案词典与预展开的旧文案正则模板。
 * 主要内容：从独立 JSON 目录加载 ar-SA 的稳定界面消息、legacy 文本映射与正则模板，并注入阿拉伯语品牌标语供 UI 语言包生成器与运行时按需加载复用。
 * 模块边界：仅服务于界面第 8 语言资源注册；商店发布描述 product-descriptions.json 保持既有 7 种发布语言，不在此处混入商店元数据。
 */
import legacyPatterns from './ar-SA/legacy-patterns.json';
import legacyText from './ar-SA/legacyText.json';
import messages from './ar-SA/messages.json';
import brandTaglines from './brand-taglines.json';
import type {LegacyPatternSet, MessageCatalog} from '../types';

export const arSAMessages = {...messages, "brand.tagline": brandTaglines['ar-SA']} as MessageCatalog;
export const arSALegacyText = legacyText as MessageCatalog;
export const arSALegacyPatterns = legacyPatterns as unknown as LegacyPatternSet;
