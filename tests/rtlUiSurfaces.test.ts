/**
 * @file tests/rtlUiSurfaces.test.ts
 * 文件职责：验证阿拉伯语（ar-SA）RTL 在引导、设置、弹窗与原生侧边栏四大核心界面的端到端行为。
 * 主要内容：使用真实 ar-SA 语言包、createUiI18nPlugin 与真实 Vue 组件核对 html[lang/dir] 同步、阿英混排文案、链接/数字/快捷键与技术输入隔离、RTL 方向键焦点移动，以及语言保存失败时的状态与方向回滚。
 * 模块边界：通过受控浏览器与存储端口隔离网络和持久化，不访问外部服务或宿主网页。
 */
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {parseHTML} from 'linkedom';
import * as Vue from 'vue';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {Config} from '@/src/core/config/model';
import {
    registerUiLanguageBundle,
    resolveUiLanguageFromLocale,
    translate,
    type UiLanguage,
} from '@/src/core/i18n';
import {UI_LANGUAGE_BUNDLES} from '@/src/core/i18n/bundles';

function deferred<T = void>() {
    let resolvePromise!: (value: T | PromiseLike<T>) => void;
    let rejectPromise!: (reason?: unknown) => void;
    const promise = new Promise<T>((yes, no) => {
        resolvePromise = yes;
        rejectPromise = no;
    });
    return {promise, resolve: resolvePromise, reject: rejectPromise};
}

const ports = vi.hoisted(() => {
    const listeners = new Set<(next: Config) => void>();
    const tabListeners = {onUpdated: new Set<(...args: unknown[]) => void>(), onActivated: new Set<(...args: unknown[]) => void>(), onRemoved: new Set<(...args: unknown[]) => void>()};
    const runtimeListeners = new Set<(...args: unknown[]) => void>();
    const state = {
        config: null as unknown as Config,
        ready: Promise.resolve(),
        hydration: 'ready' as 'ready' | 'blocked',
        revision: 1,
        browserLocale: 'ar-EG',
        patches: [] as Array<{patch: Record<string, unknown>; gate: ReturnType<typeof deferred<void>>}>,
        tabsCreate: vi.fn(),
        tabsQuery: vi.fn(),
        tabsGet: vi.fn(),
        tabsSend: vi.fn(),
        tabsReload: vi.fn(),
        runtimeSend: vi.fn(),
        openOptions: vi.fn(),
        translateText: vi.fn(),
        ensureBundle: vi.fn<(language: UiLanguage) => Promise<boolean>>(),
    };
    const notify = () => {
        for (const listener of [...listeners]) listener(state.config);
    };
    return {state, listeners, tabListeners, runtimeListeners, notify};
});

vi.mock('vue', async importOriginal => {
    const actual = await importOriginal<typeof import('vue')>();
    return {
        ...actual,
        Transition: actual.defineComponent({
            inheritAttrs: false,
            setup: (_: unknown, {slots}) => () => slots.default?.(),
        }),
    };
});

vi.mock('webextension-polyfill', () => ({
    default: {
        i18n: {getUILanguage: () => ports.state.browserLocale},
        tabs: {
            create: (...args: unknown[]) => ports.state.tabsCreate(...args),
            query: (...args: unknown[]) => ports.state.tabsQuery(...args),
            get: (...args: unknown[]) => ports.state.tabsGet(...args),
            sendMessage: (...args: unknown[]) => ports.state.tabsSend(...args),
            reload: (...args: unknown[]) => ports.state.tabsReload(...args),
            onUpdated: {addListener: (fn: (...args: unknown[]) => void) => ports.tabListeners.onUpdated.add(fn), removeListener: (fn: (...args: unknown[]) => void) => ports.tabListeners.onUpdated.delete(fn)},
            onActivated: {addListener: (fn: (...args: unknown[]) => void) => ports.tabListeners.onActivated.add(fn), removeListener: (fn: (...args: unknown[]) => void) => ports.tabListeners.onActivated.delete(fn)},
            onRemoved: {addListener: (fn: (...args: unknown[]) => void) => ports.tabListeners.onRemoved.add(fn), removeListener: (fn: (...args: unknown[]) => void) => ports.tabListeners.onRemoved.delete(fn)},
        },
        runtime: {
            id: 'rtl-fixture',
            getManifest: () => ({version: '0.0.42'}),
            getURL: (path: string) => `chrome-extension://rtl-fixture/${path.replace(/^\//u, '')}`,
            sendMessage: (...args: unknown[]) => ports.state.runtimeSend(...args),
            openOptionsPage: (...args: unknown[]) => ports.state.openOptions(...args),
            onMessage: {addListener: (fn: (...args: unknown[]) => void) => ports.runtimeListeners.add(fn), removeListener: (fn: (...args: unknown[]) => void) => ports.runtimeListeners.delete(fn)},
        },
    },
}));

vi.mock('@/src/services/config/store', () => ({
    get config() {
        return ports.state.config;
    },
    get configReady() {
        return ports.state.ready;
    },
    getConfigHydrationStatus: () => ports.state.hydration,
    getConfigRevision: () => ports.state.revision,
    subscribeConfig: (listener: (next: Config) => void) => {
        ports.listeners.add(listener);
        return () => {
            ports.listeners.delete(listener);
        };
    },
    requestConfigPatch: async (patch: Record<string, unknown>) => {
        const previous = {...ports.state.config};
        const gate = deferred<void>();
        ports.state.patches.push({patch, gate});
        Object.assign(ports.state.config, patch);
        ports.notify();
        try {
            await gate.promise;
            ports.state.revision += 1;
            ports.notify();
        } catch (error) {
            Object.assign(ports.state.config, previous);
            ports.notify();
            throw error;
        }
    },
    handoffPendingConfigPatches: async () => undefined,
}));

vi.mock('@/src/platform/i18n/uiLanguageBundles', () => ({
    ensureUiLanguageBundle: (language: UiLanguage) => ports.state.ensureBundle(language),
}));

vi.mock('@/src/ui/interfaceAppearance', () => ({
    applyInterfaceTheme: vi.fn(),
    applyInterfaceSkin: vi.fn(),
    applyInterfaceFont: vi.fn(),
    prepareInterfaceFont: vi.fn(async () => undefined),
    registerInterfaceAppearanceRoot: vi.fn(() => () => undefined),
}));

vi.mock('@/src/platform/browser/capabilities', () => ({
    browserCapabilities: {browser: 'chrome', areaTranslation: true, imageTranslation: true, sidepanel: true},
}));

vi.mock('@/src/platform/browser/translationSidepanel', () => ({
    canOpenTranslationSidepanel: () => true,
    openTranslationSidepanel: vi.fn(async () => undefined),
}));

vi.mock('@/src/platform/browser/freeProviderPermissions', () => ({
    readFreePoolAccess: vi.fn(async () => true),
    requestFreeProviderAccess: vi.fn(async () => true),
    subscribeFreeProviderAccessChanges: () => () => undefined,
}));

vi.mock('@/src/services/translation/client', () => ({
    translateText: (...args: unknown[]) => ports.state.translateText(...args),
}));

vi.mock('@/src/app/options/assets/wechat-contact.jpg', () => ({default: '/misc/wechat-contact.jpg'}));

vi.mock('element-plus', () => ({
    ElOption: Vue.defineComponent({
        props: {value: {type: [String, Number], default: ''}, label: {type: String, default: ''}},
        setup: (props, {slots}) => () => Vue.h('div', {'data-el-option': String(props.value), 'data-label': props.label}, slots.default?.() ?? props.label),
    }),
}));

vi.mock('element-plus/es/components/tooltip/index', () => ({
    ElTooltip: Vue.defineComponent({
        inheritAttrs: false,
        setup: (_: unknown, {slots, expose}) => {
            expose({onClose() {}, hide() {}});
            return () => Vue.h('div', {'data-tooltip-port': 'true'}, [slots.content?.(), slots.default?.()]);
        },
    }),
}));

vi.mock('@/src/ui/components/UiSelect.vue', () => ({
    __esModule: true,
    default: Vue.defineComponent({
        inheritAttrs: false,
        props: {modelValue: {type: [String, Number], default: ''}, disabled: {type: Boolean, default: false}},
        emits: ['update:modelValue', 'change', 'visible-change'],
        setup: (props, {attrs, slots, emit, expose}) => {
            expose({blur() {}});
            return () => Vue.h('div', {
                ...attrs,
                'data-ui-select': 'true',
                'data-model-value': String(props.modelValue ?? ''),
                disabled: props.disabled || undefined,
                onFocus: () => emit('visible-change', true),
                onChange: (value: unknown) => {
                    emit('update:modelValue', value);
                    emit('change', value);
                },
            }, [slots.label?.(), slots.default?.(), slots.footer?.()]);
        },
    }),
}));

vi.mock('@/src/app/popup/PopupDrawer', () => ({
    __esModule: true,
    default: Vue.defineComponent({
        inheritAttrs: false,
        setup: (_: unknown, {attrs, slots}) => () => (attrs.modelValue || attrs['model-value'])
            ? Vue.h('div', {...attrs, class: ['drawer-port', attrs.class]}, slots.default?.())
            : null,
    }),
}));

vi.mock('@/src/features/settings/ui/SettingsSections.vue', () => ({default: {render: () => null}}));
vi.mock('@/src/features/settings/ui/LearningCenter.vue', () => ({default: {render: () => null}}));
vi.mock('@/src/features/settings/ui/components/SettingsSectionNavigation.vue', () => ({
    default: Vue.defineComponent({
        inheritAttrs: false,
        setup(_, {expose}) {
            expose({cancelPendingAnchor() {}});
            return () => null;
        },
    }),
}));
vi.mock('@/src/features/settings/ui/SettingsNavigationIcon.vue', () => ({default: {render: () => null}}));
vi.mock('@/src/app/options/assets/wechat-contact.jpg', () => ({default: 'synthetic-contact-image'}));

let activeApps: Vue.App[] = [];
let doc: Document;
let win: Window & typeof globalThis;
let focused: Element | null;
let events: Map<Element, Record<string, (...args: any[]) => any>>;
let rafQueue: Map<number, FrameRequestCallback>;

async function settle(cycles = 4): Promise<void> {
    for (let index = 0; index < cycles; index++) {
        await Vue.nextTick();
        await Promise.resolve();
    }
}

function flushRaf(): void {
    const callbacks = [...rafQueue.values()];
    rafQueue.clear();
    for (const callback of callbacks) callback(0);
}

function createDomRenderer() {
    return Vue.createRenderer<Node, Element>({
        patchProp(element: any, key: string, previous: any, next: any) {
            if (/^on[A-Z]/u.test(key)) {
                const handlers = events.get(element) || {};
                handlers[key] = next;
                events.set(element, handlers);
                const eventName = key.slice(2).toLowerCase();
                if (previous) element.removeEventListener(eventName, previous);
                if (typeof next === 'function') element.addEventListener(eventName, next);
                return;
            }
            if (key === 'class') {
                element.className = next ?? '';
                return;
            }
            if (key === 'value' && (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA' || element.tagName === 'SELECT')) {
                try {
                    element.value = next ?? '';
                } catch {
                    // linkedom <input type="file"> exposes a getter-only value property.
                }
            }
            if (next === undefined || next === null || (next === false && !/^(?:aria-|data-)/u.test(key))) {
                element.removeAttribute(key);
            } else {
                element.setAttribute(key, String(next));
            }
        },
        insert: (child, parent, anchor = null) => parent.insertBefore(child, anchor),
        remove: child => {
            if (child === focused || (child instanceof doc.defaultView!.HTMLElement && child.contains(focused))) {
                focused = doc.body;
            }
            child.parentNode?.removeChild(child);
        },
        createElement: tag => {
            const element = Vue.markRaw(doc.createElement(tag)) as HTMLElement;
            element.focus = () => {
                focused = element;
            };
            return element;
        },
        createText: text => doc.createTextNode(text),
        createComment: text => doc.createComment(text),
        setText: (node, text) => {
            node.nodeValue = text;
        },
        setElementText: (element, text) => {
            element.textContent = text;
        },
        parentNode: node => node.parentNode as Element | null,
        nextSibling: node => node.nextSibling,
        querySelector: selector => doc.querySelector(selector),
        setScopeId: () => {},
        cloneNode: node => node.cloneNode(true) as Element,
    });
}

function handler(element: Element | null, name = 'onClick'): (...args: any[]) => any {
    expect(element).not.toBeNull();
    const fn = events.get(element!)?.[name];
    expect(fn, `Missing ${name} handler`).toBeTypeOf('function');
    return fn!;
}

beforeEach(() => {
    vi.clearAllMocks();
    registerUiLanguageBundle('en-US', UI_LANGUAGE_BUNDLES['en-US']);
    registerUiLanguageBundle('ar-SA', UI_LANGUAGE_BUNDLES['ar-SA']);

    const config = new Config();
    config.uiLanguage = 'ar-SA';
    config.uiLanguageSetupCompleted = true;
    config.on = true;
    config.service = 'microsoft';
    config.translationCenterServices = ['microsoft'];
    config.floatingBallHotkey = 'Alt+T';
    config.sectionTranslationHotkey = 'Alt+E';
    config.selectionAreaHotkey = 'custom';
    config.customSelectionAreaHotkey = 'Alt+S';
    config.hotkey = 'Control';
    ports.state.config = config;
    ports.state.ready = Promise.resolve();
    ports.state.hydration = 'ready';
    ports.state.revision = 1;
    ports.state.browserLocale = 'ar-EG';
    ports.state.patches = [];
    ports.listeners.clear();
    ports.runtimeListeners.clear();
    ports.tabListeners.onUpdated.clear();
    ports.tabListeners.onActivated.clear();
    ports.tabListeners.onRemoved.clear();

    ports.state.ensureBundle.mockImplementation(async language => {
        if (language !== 'zh-CN' && UI_LANGUAGE_BUNDLES[language]) {
            registerUiLanguageBundle(language, UI_LANGUAGE_BUNDLES[language]);
        }
        return true;
    });
    ports.state.tabsCreate.mockResolvedValue({id: 12});
    ports.state.tabsQuery.mockResolvedValue([{id: 7, windowId: 3, url: 'https://read.thinkstu.com/docs'}]);
    ports.state.tabsGet.mockResolvedValue({id: 7, windowId: 3, url: 'https://read.thinkstu.com/docs'});
    ports.state.tabsSend.mockImplementation(async (_id: unknown, message: {type?: string; action?: string}) =>
        message.type === 'getFullPageTranslationState'
            ? {isTranslated: false, documentToken: 'rtl-doc'}
            : {status: 'success', isTranslated: message.action === 'fullPage', documentToken: 'rtl-doc'});
    ports.state.runtimeSend.mockResolvedValue({success: true});
    ports.state.openOptions.mockResolvedValue(undefined);
    ports.state.translateText.mockResolvedValue('مرحبا بك في FluentRead v0.0.42 عبر https://read.thinkstu.com — 128 MB');

    const parsed = parseHTML('<!doctype html><html><head><title></title></head><body><div id="app"></div></body></html>');
    win = parsed.window as unknown as Window & typeof globalThis;
    doc = win.document;
    focused = doc.body;
    events = new Map();
    rafQueue = new Map();
    activeApps = [];
    let frameId = 0;

    Object.defineProperty(doc, 'activeElement', {configurable: true, get: () => focused});
    (win.HTMLElement.prototype as any).scrollTo = vi.fn();
    (win.HTMLElement.prototype as any).scrollIntoView = vi.fn();
    const historyState = {state: null as unknown, replaceState: vi.fn((state: unknown, _title: string, url: string) => {
        historyState.state = state;
        if (url.includes('#')) (win as any).location.hash = '#' + url.split('#')[1];
    })};
    const locationState = {
        hash: '#settings-about',
        search: '',
        href: 'chrome-extension://rtl-fixture/options.html#settings-about',
        protocol: 'chrome-extension:',
        reload: vi.fn(),
    };
    Object.assign(win, {
        location: locationState,
        history: historyState,
        matchMedia: () => Object.assign(new EventTarget(), {matches: false}),
        scrollTo: vi.fn(),
        close: vi.fn(),
        visualViewport: Object.assign(doc.createElement('div'), {width: 360, height: 640, offsetLeft: 0, offsetTop: 0}),
        innerWidth: 360,
        innerHeight: 640,
        requestAnimationFrame: (cb: FrameRequestCallback) => {
            rafQueue.set(++frameId, cb);
            return frameId;
        },
        cancelAnimationFrame: (id: number) => {
            rafQueue.delete(id);
        },
    });
    for (const [key, value] of Object.entries({
        document: doc,
        window: win,
        location: locationState,
        history: historyState,
        HTMLElement: win.HTMLElement,
        Element: win.Element,
        Node: win.Node,
        CharacterData: (win as any).CharacterData,
        Text: win.Text,
        Comment: win.Comment,
        DocumentFragment: win.DocumentFragment,
        MutationObserver: win.MutationObserver,
        Event: win.Event,
        KeyboardEvent: win.KeyboardEvent,
        browser: {runtime: {getManifest: () => ({version: '0.0.42'})}},
        navigator: {languages: ['ar-SA', 'en-US'], language: 'ar-SA', onLine: true, clipboard: {writeText: vi.fn(async () => undefined)}},
        requestAnimationFrame: win.requestAnimationFrame,
        cancelAnimationFrame: win.cancelAnimationFrame,
        matchMedia: win.matchMedia,
    })) {
        vi.stubGlobal(key, value);
    }
});

afterEach(async () => {
    for (const app of activeApps.splice(0)) {
        app.unmount();
    }
    await settle(2);
    vi.unstubAllGlobals();
});

describe('ar-SA RTL across onboarding, settings, popup, and sidepanel', () => {
    it('isolates technical LTR inputs, shortcuts, numbers, and Sidepanel clear button in rtl.css without touching host selectors', () => {
        const css = readFileSync(resolve(process.cwd(), 'src/ui/styles/rtl.css'), 'utf8');
        expect(css).toContain('html[dir="rtl"] .settings-app');
        expect(css).toContain('html[dir="rtl"] .popup-shell');
        expect(css).toContain('html[dir="rtl"] .sidepanel-shell');
        expect(css).toContain('input[type="url"], input[type="email"], input[type="number"], [dir="ltr"], kbd, .hotkey-text, .area-hotkey, .brand-version');
        expect(css).toContain('direction: ltr;');
        expect(css).toContain('unicode-bidi: isolate;');
        expect(css).toContain('html[dir="rtl"] .sidepanel-shell .translation-center.is-sidebar .sidebar-clear-button');
        expect(css).toContain('left: 5px;');
        expect(css).not.toMatch(/(?:^|\n)\s*(?:body|input|textarea|button)\s*\{/u);
    });

    it('onboarding: maps Arabic locales, reverses horizontal focus direction in RTL, and rolls back direction on save failure', async () => {
        expect(resolveUiLanguageFromLocale('ar-EG')).toBe('ar-SA');
        ports.state.config.uiLanguage = 'en-US';
        ports.state.config.uiLanguageSetupCompleted = false;

        const {createUiI18nPlugin} = await import('@/src/ui/i18n');
        const UiLanguageOnboarding = (await import('@/src/ui/components/UiLanguageOnboarding.vue')).default;
        const saved = vi.fn();
        const confirmed = vi.fn();
        const renderer = createDomRenderer();
        const app = renderer.createApp({
            setup: () => () => Vue.h('main', {class: 'popup-shell language-onboarding-shell'}, [
                Vue.h(UiLanguageOnboarding, {initialLanguage: 'ar-SA', onSaved: saved, onConfirmed: confirmed}),
            ]),
        });
        app.use(createUiI18nPlugin({documentRoot: doc.body, uiRoot: null, documentTitleKey: 'metadata.popupTitle'}));
        activeApps.push(app);
        app.mount(doc.getElementById('app')!);
        await settle();

        expect(doc.documentElement.lang).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');
        expect(doc.querySelector('.onboarding-brand strong')?.textContent).toBe('FluentRead');
        const arRadio = doc.querySelector('[data-language="ar-SA"]')!;
        expect(arRadio.textContent).toContain('العربية');
        expect(arRadio.getAttribute('aria-checked')).toBe('true');
        expect(arRadio.getAttribute('tabindex')).toBe('0');

        // In RTL, ArrowLeft advances (+1 -> zh-CN) and ArrowRight retreats (-1 -> es-ES from ar-SA).
        const pressKey = (lang: string, key: string) => {
            const radio = doc.querySelector(`[data-language="${lang}"]`)!;
            const preventDefault = vi.fn();
            handler(radio, 'onKeydown')({key, preventDefault});
            expect(preventDefault).toHaveBeenCalledOnce();
        };
        pressKey('ar-SA', 'ArrowRight');
        await settle();
        expect(focused?.getAttribute('data-language')).toBe('es-ES');
        expect(doc.documentElement.dir).toBe('ltr');

        pressKey('es-ES', 'End');
        await settle();
        expect(focused?.getAttribute('data-language')).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');

        pressKey('ar-SA', 'ArrowLeft');
        await settle();
        expect(focused?.getAttribute('data-language')).toBe('zh-CN');
        expect(doc.documentElement.dir).toBe('ltr');

        // Re-select ar-SA and verify save failure rolls html[lang/dir] back to en-US/ltr while keeping Arabic alert dir="rtl".
        handler(doc.querySelector('[data-language="ar-SA"]'))();
        await settle();
        expect(doc.documentElement.dir).toBe('rtl');

        const failingSave = handler(doc.querySelector('.onboarding-confirm'))();
        await settle();
        expect(ports.state.patches).toHaveLength(1);
        expect(ports.state.patches[0].patch).toEqual({uiLanguage: 'ar-SA', uiLanguageSetupCompleted: true});
        ports.state.patches[0].gate.reject(new Error('persistence failed'));
        await failingSave;
        await settle();

        expect(ports.state.config.uiLanguage).toBe('en-US');
        expect(doc.documentElement.lang).toBe('en-US');
        expect(doc.documentElement.dir).toBe('ltr');
        const alert = doc.querySelector('.onboarding-error[role="alert"]')!;
        expect(alert.getAttribute('lang')).toBe('ar-SA');
        expect(alert.getAttribute('dir')).toBe('rtl');
        expect(alert.textContent).toContain('تعذر التأكد من حفظ اللغة');
        expect(saved).not.toHaveBeenCalled();

        // Retry succeeds and persists ar-SA with html[dir="rtl"].
        const retrySave = handler(doc.querySelector('.onboarding-confirm'))();
        await settle();
        ports.state.patches[1].gate.resolve();
        await retrySave;
        await settle();
        expect(ports.state.config.uiLanguage).toBe('ar-SA');
        expect(doc.documentElement.lang).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');
        expect(saved).toHaveBeenCalledWith('ar-SA');
        expect(confirmed).toHaveBeenCalledWith('ar-SA');
    });

    it('settings: renders mixed Arabic/English about & search copy, RTL SegmentedControl focus, and language rollback', async () => {
        process.env.VUE_APP_VERSION = '0.0.42';
        const {createUiI18nPlugin} = await import('@/src/ui/i18n');
        const OptionsApp = (await import('@/src/app/options/OptionsApp.vue')).default;
        const UiLanguageSelector = (await import('@/src/ui/components/UiLanguageSelector.vue')).default;
        const SegmentedControl = (await import('@/src/features/settings/ui/components/SegmentedControl.vue')).default;
        const mode = Vue.ref<string | number>('bilingual');

        const renderer = createDomRenderer();
        const app = renderer.createApp({
            setup: () => () => Vue.h('div', [
                Vue.h(OptionsApp),
                Vue.h(UiLanguageSelector),
                Vue.h(SegmentedControl, {
                    modelValue: mode.value,
                    'onUpdate:modelValue': (next: string | number) => {
                        mode.value = next;
                    },
                    label: 'وضع العرض',
                    options: [
                        {label: 'ثنائي اللغة (Bilingual)', value: 'bilingual'},
                        {label: 'الترجمة فقط (Translation)', value: 'translated'},
                        {label: 'مقارنة 100%', value: 'compare'},
                    ],
                }),
            ]),
        });
        app.component('el-dialog', {
            inheritAttrs: false,
            emits: ['update:modelValue', 'closed'],
            setup: (_: unknown, {slots}: any) => () => Vue.h('div', slots.default?.()),
        });
        app.use(createUiI18nPlugin({documentRoot: doc.body, documentTitleKey: 'metadata.optionsTitle'}));
        activeApps.push(app);
        app.mount(doc.getElementById('app')!);
        await settle();

        expect(doc.documentElement.lang).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');
        expect(doc.title).toBe(translate('metadata.optionsTitle', 'ar-SA'));
        expect(doc.querySelector('[data-testid="brand-tagline"]')?.textContent).toBe('لغة أقرب. عالم أوسع.');
        expect(doc.querySelector('.about-version')?.textContent).toContain('V0.0.42');
        const links = [...doc.querySelectorAll<HTMLAnchorElement>('.about-links a')].map(a => a.getAttribute('href'));
        expect(links).toContain('https://read.thinkstu.com');
        expect(links.some(href => href?.includes('github.com'))).toBe(true);

        // RTL SegmentedControl focus direction: ArrowLeft advances (+1), ArrowRight retreats (-1).
        const segmentRadios = () => [...doc.querySelectorAll<HTMLButtonElement>('.segmented-control [role="radio"]')];
        segmentRadios()[0].focus();
        const advanceEvent = {key: 'ArrowLeft', currentTarget: segmentRadios()[0], preventDefault: vi.fn()};
        handler(segmentRadios()[0], 'onKeydown')(advanceEvent);
        await settle();
        flushRaf();
        expect(advanceEvent.preventDefault).toHaveBeenCalledOnce();
        expect(mode.value).toBe('translated');
        expect(focused).toBe(segmentRadios()[1]);

        const retreatEvent = {key: 'ArrowRight', currentTarget: segmentRadios()[1], preventDefault: vi.fn()};
        handler(segmentRadios()[1], 'onKeydown')(retreatEvent);
        await settle();
        flushRaf();
        expect(mode.value).toBe('bilingual');
        expect(focused).toBe(segmentRadios()[0]);

        // Settings UiLanguageSelector: switching ar-SA -> en-US previews LTR, then rolls back to ar-SA/rtl when storage fails.
        const selector = doc.querySelector('[data-testid="ui-language-select"]')!;
        handler(selector, 'onFocus')();
        await settle();
        const pendingSwitch = handler(selector, 'onChange')('en-US');
        await settle();
        expect(doc.documentElement.lang).toBe('en-US');
        expect(doc.documentElement.dir).toBe('ltr');

        ports.state.patches.at(-1)!.gate.reject(new Error('write rejected'));
        await pendingSwitch;
        await settle();

        expect(ports.state.config.uiLanguage).toBe('ar-SA');
        expect(doc.documentElement.lang).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');
        expect(doc.querySelector('.ui-language-error[role="status"]')?.textContent).toBe(translate('language.saveFailed', 'ar-SA'));
    });

    it('popup: renders Arabic/English controls, website link, v0.0.42 version, shortcuts, and rolls back direction on failed language change', async () => {
        const {createUiI18nPlugin, UI_I18N_KEY} = await import('@/src/ui/i18n');
        const PopupApp = (await import('@/src/app/popup/PopupApp.vue')).default;
        let i18nContext!: ReturnType<typeof import('@/src/ui/i18n')['createUiI18nContext']>;

        const Probe = Vue.defineComponent({
            setup() {
                i18nContext = Vue.inject(UI_I18N_KEY)!;
                return () => Vue.h(PopupApp);
            },
        });
        const renderer = createDomRenderer();
        const app = renderer.createApp(Probe);
        app.component('Coffee', {render: () => null});
        app.use(createUiI18nPlugin({documentRoot: doc.body, documentTitleKey: 'metadata.popupTitle'}));
        activeApps.push(app);
        app.mount(doc.getElementById('app')!);
        await settle(8);

        expect(doc.documentElement.lang).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');
        expect(doc.title).toBe(translate('metadata.popupTitle', 'ar-SA'));

        const brandLink = doc.querySelector<HTMLAnchorElement>('.brand-icon-link')!;
        expect(brandLink.getAttribute('href')).toBe('https://read.thinkstu.com');
        expect(brandLink.getAttribute('aria-label')).toBe(translate('options.aboutWebsite', 'ar-SA'));
        expect(doc.querySelector('[data-testid="popup-version"]')?.textContent).toBe('v0.0.42');
        expect(doc.querySelector('.brand-tooltip-copy')?.textContent).toContain('FluentRead');
        expect(doc.querySelector('.brand-tooltip-copy')?.textContent).toContain('read.thinkstu.com');

        // Primary translate button embeds shortcut (Alt+T) with Arabic action label, and target language shows Arabic label.
        const translateButton = doc.querySelector('.translate-button')!;
        expect(translateButton.textContent).toContain('Alt+T');
        const languageLabels = [...doc.querySelectorAll('.popup-language-select')].map(el => el.textContent);
        expect(languageLabels.join(' ')).toContain(' الصينية المبسطة'.trim());

        // Open area quick drawer to verify multi-keycap shortcut (<kbd>Alt</kbd><kbd>S</kbd>) rendering in RTL popup.
        const areaTrigger = doc.querySelector('[data-popup-quick-feature="area"]');
        if (areaTrigger) {
            handler(areaTrigger)();
            await settle(6);
            const keycaps = [...doc.querySelectorAll('.area-hotkey kbd')].map(el => el.textContent);
            expect(keycaps).toEqual(['Alt', 'S']);
        }

        // Failed programmatic/shared language switch rolls Popup document back to ar-SA / rtl.
        const failedChange = i18nContext.setLanguage('en-US');
        await settle();
        expect(doc.documentElement.dir).toBe('ltr');
        ports.state.patches.at(-1)!.gate.reject(new Error('storage offline'));
        await expect(failedChange).rejects.toThrow('storage offline');
        await settle();
        expect(doc.documentElement.lang).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');
    });

    it('sidepanel: localizes title to مركز الترجمة, handles mixed BiDi text/links/numbers/shortcuts, and preserves service URLs', async () => {
        await import('@/src/services/translation/textClient');
        const {createUiI18nPlugin} = await import('@/src/ui/i18n');
        const SidepanelApp = (await import('@/src/app/sidepanel/SidepanelApp.vue')).default;

        const renderer = createDomRenderer();
        const app = renderer.createApp(SidepanelApp);
        app.use(createUiI18nPlugin({documentRoot: doc.body, documentTitleKey: '翻译中心'}));
        activeApps.push(app);
        app.mount(doc.getElementById('app')!);
        await settle(8);

        expect(doc.documentElement.lang).toBe('ar-SA');
        expect(doc.documentElement.dir).toBe('rtl');
        expect(doc.title).toBe('مركز الترجمة');
        expect(doc.querySelector('.sidepanel-header h1')?.textContent).toBe('مركز الترجمة');

        const openCenterButton = doc.querySelector('.sidepanel-header button')!;
        expect(openCenterButton.getAttribute('aria-label')).toBe(translate('sidepanel.openCenter', 'ar-SA'));
        handler(openCenterButton)();
        await settle();
        expect(ports.state.tabsCreate).toHaveBeenCalledWith({
            url: 'chrome-extension://rtl-fixture/options.html#settings-translation-center',
        });

        // Keyboard shortcut hint in Arabic preserves Shift + Enter technical chord.
        const keyboardHint = doc.querySelector('#sidebar-input-help')?.textContent ?? '';
        expect(keyboardHint).toContain('Shift + Enter');

        // Enter mixed Arabic/English text with URL and numbers, verify clear button appears and translation renders intact.
        const editor = doc.querySelector<HTMLTextAreaElement>('.translation-editor textarea')!;
        expect(editor.getAttribute('title')).toContain('Shift + Enter');
        const mixedInput = 'اختبار FluentRead v0.0.42 على https://read.thinkstu.com بسرعة 128 MB';
        editor.value = mixedInput;
        editor.dispatchEvent(new win.Event('input', {bubbles: true}));
        await settle(4);

        const clearButton = doc.querySelector('.sidebar-clear-button');
        expect(clearButton).not.toBeNull();
        expect(clearButton?.getAttribute('aria-label')).toBe(translate('translationCenter.clear', 'ar-SA'));

        const runButton = doc.querySelector<HTMLButtonElement>('.translate-primary-button')!;
        expect(runButton.hasAttribute('disabled')).toBe(false);
        handler(runButton)();
        await settle(8);

        expect(ports.state.translateText).toHaveBeenCalled();
        const resultText = doc.querySelector('.translation-result-content p')?.textContent ?? '';
        expect(resultText).toContain('FluentRead v0.0.42');
        expect(resultText).toContain('https://read.thinkstu.com');
        expect(resultText).toContain('128 MB');
    });
});
