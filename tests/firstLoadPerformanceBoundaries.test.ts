import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {normalizeDocumentInlineMarkers} from '@/src/core/translation/documentInlineMarkerSyntax';
import {summarizeSelectionContext} from '@/src/features/selection-translation/contextSummary';
import {normalizeSpeechLanguage} from '@/src/features/selection-translation/speech/language';
import {getTranslationTimeout, TRANSLATION_RESPONSE_GRACE_MS} from '@/src/services/translation/timeout';
import {config} from '@/src/services/config/store';

const PROJECT_ROOT = path.resolve(__dirname, '..');

function resolveInternalModule(specifier: string, fromFile: string): string | null {
    const base = specifier.startsWith('@/')
        ? path.join(PROJECT_ROOT, specifier.slice(2))
        : specifier.startsWith('.')
            ? path.resolve(path.dirname(fromFile), specifier)
            : null;
    if (!base) return null;
    for (const suffix of ['', '.ts', '.tsx', '.js', '.mjs', '.json', '.vue', '/index.ts', '/index.js']) {
        const candidate = `${base}${suffix}`;
        if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
    }
    return null;
}

function collectStaticImportClosure(entryRelPath: string): {files: Set<string>; externalPackages: Set<string>} {
    const files = new Set<string>();
    const externalPackages = new Set<string>();
    const visitFile = (absPath: string | null) => {
        if (!absPath) return;
        const rel = path.relative(PROJECT_ROOT, absPath).split(path.sep).join('/');
        if (files.has(rel)) return;
        files.add(rel);
        if (absPath.endsWith('.json')) return;
        const raw = fs.readFileSync(absPath, 'utf8');
        const scriptContent = absPath.endsWith('.vue')
            ? (raw.match(/<script[\s\S]*?<\/script>/giu) ?? []).join('\n')
            : raw;
        const sourceFile = ts.createSourceFile(absPath, scriptContent, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
        const walkAst = (node: ts.Node) => {
            if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
                && node.moduleSpecifier
                && ts.isStringLiteral(node.moduleSpecifier)) {
                const isTypeOnlyImport = ts.isImportDeclaration(node) && Boolean(node.importClause?.isTypeOnly);
                const isTypeOnlyExport = ts.isExportDeclaration(node) && node.isTypeOnly;
                if (!isTypeOnlyImport && !isTypeOnlyExport) {
                    const spec = node.moduleSpecifier.text;
                    if (spec.startsWith('@/') || spec.startsWith('.')) {
                        visitFile(resolveInternalModule(spec, absPath));
                    } else {
                        externalPackages.add(spec);
                    }
                }
            }
            ts.forEachChild(node, walkAst);
        };
        walkAst(sourceFile);
    };
    visitFile(path.join(PROJECT_ROOT, entryRelPath));
    return {files, externalPackages};
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
});

describe('first-load performance & lazy-loading boundaries', () => {
    it('keeps heavy language detectors, compilers, and MaterialWorkspace out of initial UI open closures', () => {
        const learningCenterSource = fs.readFileSync(
            path.join(PROJECT_ROOT, 'src/features/settings/ui/LearningCenter.vue'),
            'utf8',
        );
        expect(learningCenterSource).toContain("from '@/src/features/vocabulary/ui/book/public'");
        expect(learningCenterSource).not.toMatch(/import\s*\{[^}]*VocabularyBook[^}]*\}\s*from\s*['"]@\/src\/features\/vocabulary\/ui\/public['"]/u);

        const bookClosure = collectStaticImportClosure('src/features/vocabulary/ui/book/public.ts');
        expect(bookClosure.files.has('src/features/vocabulary/ui/MaterialWorkspace.vue')).toBe(false);
        expect(bookClosure.files.has('src/core/language/detect.ts')).toBe(false);

        const sidepanelClosure = collectStaticImportClosure('entrypoints/sidepanel/main.ts');
        expect(sidepanelClosure.files.has('src/services/translation/client.ts')).toBe(false);
        expect(sidepanelClosure.files.has('src/core/language/detect.ts')).toBe(false);

        const documentClosure = collectStaticImportClosure('entrypoints/document/main.ts');
        expect(documentClosure.files.has('src/core/translation/compiler.ts')).toBe(false);
        expect(documentClosure.files.has('src/core/language/detect.ts')).toBe(false);
        expect(documentClosure.files.has('src/core/language/identify.ts')).toBe(false);
        expect(documentClosure.files.has('src/services/translation/client.ts')).toBe(false);

        const offscreenClosure = collectStaticImportClosure('entrypoints/offscreen/main.ts');
        expect(offscreenClosure.files.has('src/core/language/detect.ts')).toBe(false);
        expect(offscreenClosure.files.has('src/features/image-translation/services/ocrRuntime.ts')).toBe(false);
        expect(offscreenClosure.files.has('src/features/image-translation/services/mangaOcr.ts')).toBe(false);
    });

    it('keeps Vue, site-adaptation catalogs, and Kokoro synthesis engines out of background and worker boot closures', () => {
        const backgroundClosure = collectStaticImportClosure('entrypoints/background.ts');
        expect(backgroundClosure.externalPackages.has('vue')).toBe(false);
        expect(backgroundClosure.files.has('src/core/site-adaptation/catalog/websites.json')).toBe(false);
        expect(backgroundClosure.files.has('src/features/document-translation/public.ts')).toBe(false);
        expect(backgroundClosure.files.has('src/features/document-translation/services/binary.ts')).toBe(false);

        const localTtsWorkerClosure = collectStaticImportClosure('entrypoints/localTtsWorker.ts');
        expect(localTtsWorkerClosure.externalPackages.has('@uzen/kokoro-js')).toBe(false);
        expect(localTtsWorkerClosure.externalPackages.has('@huggingface/transformers-kokoro')).toBe(false);
    });

    it('lazily loads offscreen imageTranslation runtime only on first action and guards pre-load disposal', async () => {
        const runtimeSpies = {
            fetchImageInOffscreen: vi.fn(async () => ({mimeType: 'image/png', bytes: new Uint8Array([1])})),
            downloadImageOcrLanguages: vi.fn(async () => undefined),
            removeImageOcrLanguages: vi.fn(async () => undefined),
            disposeImageOcrWorker: vi.fn(),
            cropAreaInOffscreen: vi.fn(async () => 'data:image/png;base64,AA=='),
            translateAreaInOffscreen: vi.fn(async () => ({text: 'hi', translated: '你好'})),
            translateImageInOffscreen: vi.fn(async () => ({imageUrl: 'data:image/png;base64,AA=='})),
            mangaOcrModelStatus: vi.fn(async () => ({downloaded: false, files: []})),
            mangaInferenceClient: {
                getDiagnostics: vi.fn(() => ({
                    preference: 'cpu' as const,
                    cpuFallback: true,
                    stage: 'completed' as const,
                    executionProviders: ['wasm' as const],
                })),
            },
            removeMangaModels: vi.fn(async () => undefined),
            disposeMangaModels: vi.fn(),
        };
        let loadedCount = 0;
        vi.doMock('@/src/app/offscreen/imageTranslationRuntime', () => {
            loadedCount += 1;
            return runtimeSpies;
        });

        const adapter = await import('@/src/app/offscreen/imageTranslation');
        expect(loadedCount).toBe(0);
        adapter.disposeImageOcrWorker();
        adapter.disposeMangaModels();
        expect(adapter.mangaInferenceClient.getDiagnostics()).toEqual({
            preference: 'auto',
            cpuFallback: false,
            stage: 'idle',
            executionProviders: [],
        });
        expect(loadedCount).toBe(0);

        await adapter.fetchImageInOffscreen('https://example.com/a.png', new AbortController().signal);
        expect(loadedCount).toBe(1);
        await adapter.downloadImageOcrLanguages(['eng']);
        await adapter.removeImageOcrLanguages(['eng']);
        await adapter.cropAreaInOffscreen({} as never, {} as never);
        await adapter.translateAreaInOffscreen({} as never, {} as never, {} as never, {} as never);
        await adapter.translateImageInOffscreen({} as never, {} as never, {} as never);
        await adapter.mangaOcrModelStatus();
        expect(adapter.mangaInferenceClient.getDiagnostics().stage).toBe('completed');
        await adapter.removeMangaModels();
        adapter.disposeImageOcrWorker();
        adapter.disposeMangaModels();

        expect(loadedCount).toBe(1);
        expect(runtimeSpies.disposeImageOcrWorker).toHaveBeenCalledOnce();
        expect(runtimeSpies.disposeMangaModels).toHaveBeenCalledOnce();
    });

    it('preserves pure helpers and lazy document public wrappers across all edge cases', async () => {
        expect(normalizeDocumentInlineMarkers('Hello &lt;g１&gt;world&lt;/g１&gt; （g2/）')).toBe('Hello <g1>world</g1> <g2/>');

        expect(summarizeSelectionContext('', 'word', 50)).toBe('');
        expect(summarizeSelectionContext('short text', 'short', 10)).toBe('');
        expect(summarizeSelectionContext('short text', 'short', 50)).toBe('short text');
        expect(summarizeSelectionContext('a'.repeat(40), 'missing', 20)).toBe(`${'a'.repeat(19)}…`);
        const repeated = 'alpha target middle words target omega tail words here';
        expect(summarizeSelectionContext(repeated, 'target', 24, 0).startsWith('alpha target')).toBe(true);
        expect(summarizeSelectionContext(repeated, 'target', 24, 28)).toContain('target');
        expect(summarizeSelectionContext(repeated, 'target', 24, 500)).toContain('target');
        expect(summarizeSelectionContext('prefix words target trailing words at end', 'target', 22, 2)).toContain('target');
        expect(summarizeSelectionContext('leading words before target', 'target', 20, 25).endsWith('target')).toBe(true);

        expect(normalizeSpeechLanguage(undefined, 'fr-FR')).toBe('fr-FR');
        expect(normalizeSpeechLanguage('auto')).toBe('en-US');
        expect(normalizeSpeechLanguage('eng_GB')).toBe('en-GB');
        expect(normalizeSpeechLanguage('zzz-Latn', 'de-DE')).toBe('zzz-Latn');
        expect(normalizeSpeechLanguage('zh-Hans')).toBe('zh-CN');
        expect(normalizeSpeechLanguage('zh-Hant')).toBe('zh-TW');
        expect(normalizeSpeechLanguage('cmn')).toBe('zh-CN');
        expect(normalizeSpeechLanguage('nl-NL')).toBe('nl-NL');
        expect(normalizeSpeechLanguage('***', 'ja-JP')).toBe('ja-JP');

        const previousTimeout = config.aiRequestTimeoutMs;
        try {
            config.aiRequestTimeoutMs = 30_000;
            expect(getTranslationTimeout('google', 12_345)).toBe(12_345);
            expect(getTranslationTimeout('chromeTranslator')).toBe(300_000);
            expect(getTranslationTimeout('chromeTranslator', undefined, true)).toBe(45_000);
            expect(getTranslationTimeout('openai')).toBe(30_000 + TRANSLATION_RESPONSE_GRACE_MS);
            expect(getTranslationTimeout('google')).toBe(45_000);
        } finally {
            config.aiRequestTimeoutMs = previousTimeout;
        }

        const docPublic = await import('@/src/features/document-translation/public');
        const parsed = await docPublic.parseDocumentFile({
            name: 'sample.txt',
            size: 5,
            text: async () => 'Hello',
            arrayBuffer: async () => new TextEncoder().encode('Hello').buffer,
        });
        expect(parsed.segments[0]?.source).toBe('Hello');

        const {default: JSZip} = await import('jszip');
        const zip = new JSZip();
        zip.file('hello.txt', 'world');
        const archiveBytes = await docPublic.generateDocumentArchive(zip);
        expect(archiveBytes.byteLength).toBeGreaterThan(0);
    });
});
