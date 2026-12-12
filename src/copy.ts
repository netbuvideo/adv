export type Lang = 'tr' | 'en';
export type HookType = 'challenge' | 'chat' | 'calm';

export const COPY = {
  challenge: {
    tr: {title: 'Sadece %3\'ü', big: 'bütün kelimeleri\nbulabiliyor', sub: 'Sen bulabilir misin?', during: 'Kaç tane buldun? 👀'},
    en: {title: 'Only 3% of people', big: 'can find\nevery word', sub: 'Can you?', during: 'How many did you find? 👀'},
  },
  chat: {
    tr: {name: 'Annem ❤️', msgs: [
      {me: false, t: 'Yemek soğuyor 🍝'},
      {me: true, t: '5 dk geliyorum'},
      {me: false, t: '1 saattir 5 dk diyorsun 😅'},
      {me: true, t: 'Bu kedi oyunu bırakmıyor beni 🐱'},
    ], during: 'Bu oyun 👇'},
    en: {name: 'Mom ❤️', msgs: [
      {me: false, t: 'Dinner is getting cold 🍝'},
      {me: true, t: '5 more minutes'},
      {me: false, t: 'You said that an hour ago 😅'},
      {me: true, t: 'This cat game won\'t let me go 🐱'},
    ], during: 'This one 👇'},
  },
  calm: {
    tr: {lines: ['Süre yok.', 'Acele yok.', 'Sadece sen,', 'bir kedi ve\nkelimeler ☕'], during: 'Günün en huzurlu 5 dakikası 🌿'},
    en: {lines: ['No timer.', 'No rush.', 'Just you,', 'a cat and\nsome words ☕'], during: 'The calmest 5 minutes of your day 🌿'},
  },
} as const;
