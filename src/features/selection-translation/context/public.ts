/**
 * @file src/features/selection-translation/context/public.ts
 * 文件职责：向跨特性消费者暴露选区邻近上下文裁剪的轻量纯函数公共出口。
 * 主要内容：转发 summarizeSelectionContext，使阅读助手与文档选区无需引入完整划词状态机或统计语言检测器。
 * 模块边界：仅提供纯字符串摘要契约，不携带划词 DOM 锚点、词典查询或界面状态。
 */
export {summarizeSelectionContext} from '../contextSummary';
