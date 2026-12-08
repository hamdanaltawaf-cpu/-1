/**
 * @file src/features/settings/ui/previewSamples.ts
 * 文件职责：提供设置页各类预览（译文样式、图片/漫画、视频字幕）的固定示例译文。
 * 主要内容：按界面语言给出示例译文句子、漫画气泡与视频字幕样本；原文固定英文，译文跟随当前界面语言。
 * 模块边界：只导出静态样本数据；不读取配置、不翻译、不发起请求，未列出的语言回退英文样本。
 */

export interface ImagePreviewSample {
    bubble1: string
    bubble2: string
    tag: string
    title: string
    body: string
    note: string
}

const ENGLISH_IMAGE_SAMPLE: ImagePreviewSample = {
    bubble1: 'Let’s explore a bigger world!',
    bubble2: 'Ready? Let’s go!',
    tag: 'READING NOTES',
    title: 'Read. Discover a new perspective.',
    body: 'Every language offers a new way to see the world.',
    note: 'Fixed example: original in English, translation in the current interface language; it only illustrates how original and translation compare',
}

export const IMAGE_PREVIEW_SAMPLES: Record<string, ImagePreviewSample> = {
    'ar-SA': {bubble1: 'لنستكشف عالمًا أوسع معًا!', bubble2: 'حسنًا، لننطلق!', tag: 'ملاحظات القراءة', title: 'اقرأ، واكتشف منظورًا جديدًا', body: 'كل لغة تمنحك طريقة جديدة لرؤية العالم.', note: 'مثال ثابت: الأصل بالإنجليزية والترجمة بلغة الواجهة الحالية، يوضح فقط طريقة المقارنة بين الأصل والترجمة'},
    'zh-CN': {bubble1: '一起去看看更大的世界吧！', bubble2: '好呀，我们出发！', tag: '阅读笔记', title: '阅读，发现新的视角', body: '每一种语言，都带来一种看世界的新方式。', note: '固定示例：原文为英文，译文为当前界面语言，仅说明原图与译图的对照方式'},
    'ja-JP': {bubble1: 'もっと大きな世界を見に行こう！', bubble2: 'いいよ、出発しよう！', tag: '読書メモ', title: '読んで、新しい視点を発見しよう', body: '言語ごとに、世界の新しい見方が広がります。', note: '固定サンプル：原文は英語、訳文は現在の表示言語です。原図と訳図の対照方法のみを示します'},
    'ko-KR': {bubble1: '더 큰 세상을 함께 보러 가요!', bubble2: '좋아요, 출발해요!', tag: '독서 노트', title: '읽고, 새로운 시각을 발견하세요', body: '언어마다 세상을 보는 새로운 방식이 열립니다.', note: '고정 예시: 원문은 영어, 번역은 현재 인터페이스 언어로 표시됩니다. 원본과 번역의 대조 방식만 설명합니다'},
    'fr-FR': {bubble1: 'Allons découvrir un monde plus vaste !', bubble2: 'D’accord, on y va !', tag: 'NOTES DE LECTURE', title: 'Lisez. Découvrez une nouvelle perspective.', body: 'Chaque langue offre une nouvelle façon de voir le monde.', note: 'Exemple fixe : original en anglais, traduction dans la langue d’interface actuelle ; il illustre uniquement la comparaison original/traduction'},
    'ru-RU': {bubble1: 'Давай посмотрим на мир шире!', bubble2: 'Хорошо, отправляемся!', tag: 'ЗАМЕТКИ ЧТЕНИЯ', title: 'Читайте. Открывайте новый взгляд.', body: 'Каждый язык даёт новый способ видеть мир.', note: 'Фиксированный пример: оригинал на английском, перевод — на текущем языке интерфейса; показывает только способ сопоставления'},
    'es-ES': {bubble1: '¡Vamos a descubrir un mundo más grande!', bubble2: '¡Vale, vamos!', tag: 'NOTAS DE LECTURA', title: 'Lee. Descubre una nueva perspectiva.', body: 'Cada idioma ofrece una nueva forma de ver el mundo.', note: 'Ejemplo fijo: original en inglés y traducción en el idioma actual de la interfaz; solo ilustra la comparación entre original y traducción'},
}

export function imagePreviewSample(language: string): ImagePreviewSample {
    return IMAGE_PREVIEW_SAMPLES[language] ?? ENGLISH_IMAGE_SAMPLE
}

export const SENTENCE_PREVIEW_TRANSLATIONS: Record<string, [string, string]> = {
    'ar-SA': ['يجب أن تبدو القراءة هادئة وسهلة. ', 'حرّك المؤشر فوق جملة لتجد ترجمتها. '],
    'zh-CN': ['阅读应该轻松、自然。', '将光标移到某个句子上，即可找到对应译文。'],
    'ja-JP': ['読書は穏やかで無理なく感じられるべきです。', '文の上にカーソルを合わせると翻訳が見つかります。'],
    'ko-KR': ['독서는 차분하고 수월하게 느껴져야 합니다. ', '문장 위로 커서를 옮기면 번역을 찾을 수 있습니다. '],
    'fr-FR': ['La lecture doit être calme et sans effort. ', 'Survolez une phrase pour trouver sa traduction. '],
    'ru-RU': ['Чтение должно ощущаться спокойным и лёгким. ', 'Наведите курсор на предложение, чтобы увидеть перевод. '],
    'es-ES': ['La lectura debe sentirse tranquila y sin esfuerzo. ', 'Pasa el cursor sobre una frase para encontrar su traducción. '],
}

export function sentencePreviewSentences(language: string): [string, string] {
    return SENTENCE_PREVIEW_TRANSLATIONS[language] ?? ['Reading should feel calm and effortless. ', 'Move over a sentence to find its translation. ']
}

export const VIDEO_PREVIEW_TRANSLATIONS: Record<string, string> = {
    'ar-SA': 'قد تبدو ترجمة الفيديو بهذا الشكل.',
    'zh-CN': '视频字幕预览',
    'ja-JP': '動画字幕のプレビュー',
    'ko-KR': '동영상 자막 미리보기',
    'fr-FR': 'Aperçu des sous-titres vidéo',
    'ru-RU': 'Предпросмотр субтитров видео',
    'es-ES': 'Vista previa de subtítulos de video',
}

export function videoPreviewTranslation(language: string): string {
    return VIDEO_PREVIEW_TRANSLATIONS[language] ?? 'Video subtitle preview'
}
