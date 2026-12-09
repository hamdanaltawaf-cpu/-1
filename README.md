<div align="center">

<img src="./assets/brand/icon-512.png" alt="Nutqo" width="96" />

# Nutqo — نُطقُو

**لغة أقرب. عالم أوسع. · Closer languages. A bigger world.**

An open-source browser extension for bilingual translation, built for Arabic readers.

[الموقع](https://hamdanaltawaf-cpu.github.io/Nutqo/) · [دليل الاستخدام](https://hamdanaltawaf-cpu.github.io/Nutqo/docs/) · [سياسة الخصوصية](https://hamdanaltawaf-cpu.github.io/Nutqo/guide/privacy) · [Website (English)](https://hamdanaltawaf-cpu.github.io/Nutqo/en/) · [GPL-3.0](./LICENSE)

</div>

Nutqo displays translations alongside the original webpage and provides selection translation, AI reading assistance, image and document translation, and bilingual video subtitles. Its reading card provides contextual explanations and follow-up questions.

Nutqo is free to use and open source under GPL-3.0. Settings and learning records stay in your browser.

![Nutqo translating an English article into Arabic, paragraph by paragraph](./docs/public/screenshots/translation.webp)

## Features

| Feature | Description |
| --- | --- |
| Webpage translation | Bilingual page translation, hover and selection translation, original-text restoration, and automatic translation rules. |
| AI reading card | Meaning, sentence analysis, usage explanations, and practice, with paragraph context and follow-up questions. |
| Learning center | Save words, phrases, and sentences with their original context for study and review. |
| Image and area translation | Recognize text in webpage images or selected screen areas and display translations that can be copied. |
| Document translation | Read PDF, ePub, DOCX, and other supported formats in two languages, edit translations, and export files. |
| Video subtitles | Bilingual subtitles on YouTube and X; supported X videos can also use local AI transcription. |
| Services and settings | Free translation services, DeepL, AI providers, and local Ollama models, with glossaries, translation styles, shortcuts, and menu layout settings. |

See the [user guide](https://hamdanaltawaf-cpu.github.io/Nutqo/en/docs/) for instructions and supported formats. AI explanations require a configured AI service. Third-party pricing and availability depend on the provider.

## Installation

Nutqo 1.0.0 is distributed through GitHub Releases while store listings are being prepared:

1. Download the Chrome or Firefox package from the [latest release](https://github.com/hamdanaltawaf-cpu/Nutqo/releases/latest).
2. Unzip it, open `chrome://extensions` (Chrome) or `about:debugging` (Firefox), enable developer mode, and load the unpacked folder.
3. Open Nutqo, pick Arabic (or any target language), and choose “Translate page.”

Step-by-step help: [installation guide](https://hamdanaltawaf-cpu.github.io/Nutqo/guide/getting-started).

## Local development

Use the Node.js version in `.nvmrc` to match CI. Run pnpm through Corepack to use the version pinned in `package.json` even when your shell has an older global pnpm.

```sh
nvm install
corepack pnpm install --frozen-lockfile
```

- `corepack pnpm dev` starts local development.
- `corepack pnpm zip` builds and packages the Chrome extension.

[Firefox source review](./scripts/amo/README.md)

## Contributing

Report bugs and propose changes through [Issues](https://github.com/hamdanaltawaf-cpu/Nutqo/issues). Pull requests for code, documentation, and interface translations are welcome.

## Acknowledgments

Nutqo is a fork of [FluentRead](https://github.com/Bistutu/FluentRead), developed under the GPL-3.0 license. We are grateful to its author and community, and to the open-source projects whose work Nutqo builds on:

- [Read Frog](https://github.com/mengxi-ream/read-frog)
- [KISS Translator](https://github.com/fishjar/kiss-translator)
- [Duo Translator](https://github.com/linuxscreen/duo-translator)
- [InfoLens](https://github.com/dqy08/InfoLens) — Smart Highlighting is inspired by its surprisal heatmap idea (Apache-2.0)

## License and privacy

Nutqo is released under [GPL-3.0](./LICENSE). See [third-party notices](./public/third-party-notices/) for component attribution and licenses.

Settings and learning records stay local by default; cloud translation uses your selected provider. Optional cloud configuration backup supports Google Drive and WebDAV, including service credentials while excluding wordbooks, conversations, and usage statistics. See the [privacy policy](https://hamdanaltawaf-cpu.github.io/Nutqo/guide/privacy) for permissions, encryption, and deletion details.
