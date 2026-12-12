# adv – reklam video şablonları

Remotion ile "HookSwap" şablonu: 5 sn hook + oyun kaydı (9:16, 1080x1920).

- Hook tipleri: `challenge` (IQ / %3 meydan okuması), `chat` (mesajlaşma), `calm` (sakin oyun)
- Diller: `tr`, `en` (metinler `src/copy.ts` içinde)
- Oyun kayıtları: `public/gameplay_tr.mp4`, `public/gameplay_en.mp4` (repoya eklenmez)

```bash
npm install
npx remotion studio src/index.ts            # önizleme
npx remotion render src/index.ts chat-tr out/chat_tr.mp4
```
