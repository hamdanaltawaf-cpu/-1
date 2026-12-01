/**
 * Measure first-load JavaScript/CSS closures and V8 parse/compile latency
 * across FluentRead's built browser extension entrypoints (`.output/chrome-mv3`).
 *
 * Usage:
 *   node --experimental-vm-modules scripts/testing/measure-extension-first-load.mjs [.output/chrome-mv3]
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';

export function collectStaticJsClosure(outDir, entryFiles) {
    const visited = new Set();
    const queue = [...entryFiles];
    const staticImportRe = /(?:from\s*["'](\.[^"']+\.js)["']|import\s*["'](\.[^"']+\.js)["'])/gu;
    while (queue.length > 0) {
        const rel = queue.shift();
        if (!rel || visited.has(rel)) continue;
        const full = path.join(outDir, rel);
        if (!fs.existsSync(full)) continue;
        visited.add(rel);
        const code = fs.readFileSync(full, 'utf8');
        for (const match of code.matchAll(staticImportRe)) {
            const target = match[1] || match[2];
            const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(rel), target));
            if (!visited.has(resolved)) queue.push(resolved);
        }
    }
    return [...visited];
}

function findChunkByPrefix(outDir, prefix) {
    const files = fs.readdirSync(path.join(outDir, 'chunks'));
    const hit = files.find(file => file.startsWith(`${prefix}-`) && file.endsWith('.js'));
    if (!hit) throw new Error(`Missing built chunk for prefix: ${prefix}`);
    return `chunks/${hit}`;
}

function parseHtmlEntry(outDir, htmlRel) {
    const htmlPath = path.join(outDir, htmlRel);
    const html = fs.readFileSync(htmlPath, 'utf8');
    const htmlBytes = fs.statSync(htmlPath).size;
    const jsRefs = [...new Set([...html.matchAll(/(?:src|href)="\/?([^"]+\.js)"/gu)].map(match => match[1]))];
    const cssRefs = [...new Set([...html.matchAll(/href="\/?([^"]+\.css)"/gu)].map(match => match[1]))];
    return {htmlBytes, jsFiles: collectStaticJsClosure(outDir, jsRefs), cssFiles: cssRefs};
}

function measureV8CompileMs(outDir, relFiles, rounds = 20) {
    if (typeof vm.SourceTextModule !== 'function') return {medianMs: null, p90Ms: null};
    const context = vm.createContext({});
    const sources = relFiles.map(rel => ({rel, code: fs.readFileSync(path.join(outDir, rel), 'utf8')}));
    for (let warmup = 0; warmup < 2; warmup += 1) {
        for (const item of sources) {
            new vm.SourceTextModule(item.code, {context, identifier: `file:///warmup-${warmup}/${item.rel}`});
        }
    }
    const samples = [];
    for (let round = 0; round < rounds; round += 1) {
        const start = performance.now();
        for (const item of sources) {
            new vm.SourceTextModule(item.code, {
                context,
                identifier: `file:///bench-${round}-${Math.random()}/${item.rel}`,
            });
        }
        samples.push(performance.now() - start);
    }
    samples.sort((left, right) => left - right);
    return {
        medianMs: Number(samples[Math.floor(samples.length / 2)].toFixed(2)),
        p90Ms: Number(samples[Math.floor(samples.length * 0.9)].toFixed(2)),
    };
}

export function measureExtensionFirstLoad(outDir, {rounds = 20} = {}) {
    const resolvedOut = path.resolve(outDir);
    const summarize = (name, jsFiles, cssFiles = [], htmlBytes = 0) => {
        const uniqJs = [...new Set(jsFiles)];
        const uniqCss = [...new Set(cssFiles)];
        const jsBytes = uniqJs.reduce((sum, file) => sum + fs.statSync(path.join(resolvedOut, file)).size, 0);
        const cssBytes = uniqCss.reduce((sum, file) => sum + fs.statSync(path.join(resolvedOut, file)).size, 0);
        const totalBytes = htmlBytes + jsBytes + cssBytes;
        const v8 = measureV8CompileMs(resolvedOut, uniqJs, rounds);
        return {
            name,
            jsChunks: uniqJs.length,
            jsBytes,
            jsKiB: Number((jsBytes / 1024).toFixed(2)),
            cssBytes,
            cssKiB: Number((cssBytes / 1024).toFixed(2)),
            totalBytes,
            totalKiB: Number((totalBytes / 1024).toFixed(2)),
            v8CompileMedianMs: v8.medianMs,
            v8CompileP90Ms: v8.p90Ms,
        };
    };

    const popupShell = parseHtmlEntry(resolvedOut, 'popup.html');
    const popupMount = collectStaticJsClosure(resolvedOut, [...popupShell.jsFiles, findChunkByPrefix(resolvedOut, 'mount')]);
    const popupOnboarding = collectStaticJsClosure(resolvedOut, [...popupMount, findChunkByPrefix(resolvedOut, 'PopupOnboarding')]);
    const popupNormal = collectStaticJsClosure(resolvedOut, [...popupMount, findChunkByPrefix(resolvedOut, 'PopupApp')]);
    const sidepanel = parseHtmlEntry(resolvedOut, 'sidepanel.html');
    const optionsShell = parseHtmlEntry(resolvedOut, 'options.html');
    const optionsSettings = collectStaticJsClosure(resolvedOut, [...optionsShell.jsFiles, findChunkByPrefix(resolvedOut, 'SettingsSections')]);
    const optionsLearning = collectStaticJsClosure(resolvedOut, [...optionsShell.jsFiles, findChunkByPrefix(resolvedOut, 'LearningCenter')]);
    const selection = parseHtmlEntry(resolvedOut, 'selection.html');
    const documentPage = parseHtmlEntry(resolvedOut, 'document.html');
    const offscreen = parseHtmlEntry(resolvedOut, 'offscreen.html');

    return [
        summarize('background.js (MV3 Service Worker)', ['background.js']),
        summarize('popup.html (Bootstrap Shell)', popupShell.jsFiles, popupShell.cssFiles, popupShell.htmlBytes),
        summarize('popup.html -> Onboarding Open', popupOnboarding, popupShell.cssFiles, popupShell.htmlBytes),
        summarize('popup.html -> Normal PopupApp Open', popupNormal, popupShell.cssFiles, popupShell.htmlBytes),
        summarize('sidepanel.html (Initial Open)', sidepanel.jsFiles, sidepanel.cssFiles, sidepanel.htmlBytes),
        summarize('options.html (Initial Shell)', optionsShell.jsFiles, optionsShell.cssFiles, optionsShell.htmlBytes),
        summarize('options.html -> SettingsSections Open', optionsSettings, optionsShell.cssFiles, optionsShell.htmlBytes),
        summarize('options.html -> LearningCenter Open', optionsLearning, optionsShell.cssFiles, optionsLearning.htmlBytes),
        summarize('selection.html (Initial Open)', selection.jsFiles, selection.cssFiles, selection.htmlBytes),
        summarize('document.html (Initial Landing Open)', documentPage.jsFiles, documentPage.cssFiles, documentPage.htmlBytes),
        summarize('offscreen.html (Initial Runtime Open)', offscreen.jsFiles, offscreen.cssFiles, offscreen.htmlBytes),
        summarize('localTtsWorker.js (Initial Worker Spawn)', collectStaticJsClosure(resolvedOut, ['localTtsWorker.js'])),
    ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
    const targetDir = process.argv[2] || '.output/chrome-mv3';
    console.log(JSON.stringify({directory: path.resolve(targetDir), surfaces: measureExtensionFirstLoad(targetDir)}, null, 2));
}
