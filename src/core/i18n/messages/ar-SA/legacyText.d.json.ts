/**
 * @file src/core/i18n/messages/ar-SA/legacyText.d.json.ts
 * 文件职责：为阿拉伯语旧界面文案词典 legacyText.json 提供轻量 TypeScript 模块类型声明。
 * 主要内容：将 legacyText.json 的默认导出声明为只读字符串映射 MessageCatalog，消除大型词典的逐键字面量推导开销。
 * 模块边界：仅用于编译期 JSON 模块解析，不参与运行时资源打包或翻译查询；词条覆盖率由 i18n 测试守护。
 */
import type {MessageCatalog} from '../../types';

declare const legacyText: MessageCatalog;
export default legacyText;
