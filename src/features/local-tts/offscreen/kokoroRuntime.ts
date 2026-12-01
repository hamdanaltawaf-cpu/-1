/**
 * @file src/features/local-tts/offscreen/kokoroRuntime.ts
 * 文件职责：为本地 TTS Worker 提供只暴露具名符号的 Kokoro 与 Transformers.js 懒加载桥接出口。
 * 主要内容：精确重导出 KokoroTTS 实例构造器及两个底层运行时的环境配置对象，使打包器在按需分块时仍能消除未用模型导出。
 * 模块边界：纯具名重导出桶，不执行网络拦截、WASM 配置或模型推理，所有初始化顺序均由 tts.worker.ts 控制。
 */
export {KokoroTTS, env as kokoroEnv} from '@uzen/kokoro-js';
export {env as kokoroTransformersEnv} from '@huggingface/transformers-kokoro';
