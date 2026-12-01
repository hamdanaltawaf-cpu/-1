/**
 * @file src/core/translation/documentInlineMarkerSyntax.ts
 * 文件职责：提供无副作用的文档编号行内标签语法归一函数，供纯文档还原与翻译校验双方共享。
 * 主要内容：将 HTML 实体、全角括号、全角字母数字及多余空白写法的成对与自闭合编号标签统一还原为标准尖括号形式。
 * 模块边界：纯正则表达式变换，不加载语言检测词表、不校验译文语种质量，也不解码标签之外的普通文本实体。
 */
/** 只规范编号标签，不解码或改写正文中的其他实体。 */
export function normalizeDocumentInlineMarkers(text: string): string {
    return text.replace(/(?:&(?:lt|#0*60|#x0*3c);|[<＜〈（(])\s*([\/／]?)\s*[gＧｇ]\s*([0-9０-９]+)\s*([\/／]?)\s*(?:&(?:gt|#0*62|#x0*3e);|[>＞〉）)])/giu,
        (_, open: string, id: string, close: string) => `<${open ? '/' : ''}g${id.replace(/[０-９]/gu, value => String(value.charCodeAt(0) - 0xff10))}${close ? '/' : ''}>`);
}
