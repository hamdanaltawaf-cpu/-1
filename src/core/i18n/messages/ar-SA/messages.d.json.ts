/**
 * @file src/core/i18n/messages/ar-SA/messages.d.json.ts
 * 文件职责：为阿拉伯语稳定界面消息目录 messages.json 提供轻量 TypeScript 模块类型声明。
 * 主要内容：将 messages.json 的默认导出约束为 MessageCatalog，避免编译器对大型静态 JSON 目录做昂贵的字面量类型推导。
 * 模块边界：只描述静态 JSON 导出的类型契约，不包含运行期逻辑；实际键值完整性由 i18n 契约测试统一校验。
 */
import type {MessageCatalog} from '../../types';

declare const messages: MessageCatalog;
export default messages;
