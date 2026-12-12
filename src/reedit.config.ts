import {ReEditCfg} from './ReEdit';

const BRAIN = {
  tr: 'Beynin şimşek gibi\nçalışıyorsa bu\nkelimelerin hepsini\n30 saniyede bulursun!',
  en: 'Your brain works\nlightning fast if you\ncan find all these words\nin 30 seconds!',
};
const IQ = {tr: 'Bütün kelimeleri\nbulabiliyorsan\nIQ\'n 120\'nin üstünde.', en: 'If you can find\nevery word, your\nIQ is above 120.'};
const HEADER = {
  tr: ['Kaç ', 'kelime', ' bulabilirsin?', 'Düşündüğünden zor!'] as [string, string, string, string],
  en: ['How many ', 'words', ' can you find?', 'Harder than you think!'] as [string, string, string, string],
};
const R = (x: number, y: number, w: number, h: number) => ({x, y, w, h});

export const REEDITS: ReEditCfg[] = [
  // frozen lake + fish: original text is already Turkish, so TR keeps it
  {id: 'icefish', file: 'videoplayback.mp4', kind: 'hook', hookEnd: 5.5, masks: {en: [R(60, 210, 960, 340)]}, text: {en: 'If you can solve this\npuzzle, your brain\nis seriously sharp.'}, textY: 255},
  {id: 'crystal', file: 'tiles2.mp4', kind: 'hook', hookEnd: 6.6, masks: {tr: [R(120, 590, 840, 440)], en: [R(120, 590, 840, 440)]}, text: BRAIN, textY: 630},
  {id: 'fjord', file: 'tiles3.mp4', kind: 'hook', hookEnd: 6.1, masks: {tr: [R(120, 230, 840, 440)], en: [R(120, 230, 840, 440)]}, text: BRAIN, textY: 270},
  {id: 'icesphere', file: 'tiles4.mp4', kind: 'hook', hookEnd: 6.1, masks: {tr: [R(100, 320, 880, 360)], en: [R(100, 320, 880, 360)]}, text: IQ, textY: 345},
  {id: 'dam', file: 'tiles5.mp4', kind: 'hook', hookEnd: 6.1, masks: {tr: [R(120, 350, 840, 440)], en: [R(120, 350, 840, 440)]}, text: BRAIN, textY: 390},
  {id: 'thinker1', file: 'tiles1.mp4', kind: 'tiles', hookEnd: 7.7, masks: {tr: [R(60, 150, 960, 280), R(150, 910, 780, 780)], en: [R(60, 150, 960, 280), R(150, 910, 780, 780)]}, header: HEADER, grid: R(195, 950, 690, 690)},
  {id: 'thinker2', file: 'tiles8.mp4', kind: 'tiles', hookEnd: 7.7, masks: {tr: [R(60, 150, 960, 280), R(80, 1050, 920, 500)], en: [R(60, 150, 960, 280), R(80, 1050, 920, 500)]}, header: HEADER, grid: R(150, 930, 780, 780)},
  {id: 'comic', file: 'tiles7.mp4', kind: 'hook', hookEnd: 7.25, masks: {tr: [R(20, 1300, 1040, 300)], en: [R(20, 1300, 1040, 300)]}, capStyle: 'comic', capY: 1380,
    caps: {
      tr: [[1.5, 'Bu kelime oyunu'], [3.0, 'işimden bile zor.'], [4.0, ''], [5.0, 'Word Cat mi?'], [6.0, 'Evet, en zor\nkelime oyunu!']],
      en: [[1.5, 'This word game\nis harder'], [3.0, 'than my actual job.'], [4.0, ''], [5.0, 'Word Cat?'], [6.0, 'Yeah, it\'s the hardest\nword game there is.']],
    }},
  {id: 'streamer', file: 'tiles6.mp4', kind: 'facecam', hookEnd: 0, camH: 420,
    caps: {
      en: [[0, 'Here\'s my little trick…'], [1.5, 'start with the short words.'], [4.0, ''], [5.5, 'That one was easy.'], [7.5, ''], [8.0, 'Ooh, look at that…'], [9.5, 'so satisfying.'], [11, 'This one\'s sneaky…'], [13, 'Got it.']],
      tr: [[0, 'İşte küçük taktiğim…'], [1.5, 'önce kısa kelimelerden başla.'], [4.0, ''], [5.5, 'Bu kolaydı.'], [7.5, ''], [8.0, 'Şuna bak…'], [9.5, 'çok tatmin edici.'], [11, 'Bu biraz sinsi…'], [13, 'Buldum!']],
    }},
  {id: 'relaxwoman', file: 'tiles9.mp4', kind: 'facecam', hookEnd: 0, camH: 420,
    caps: {
      en: [[0, 'Okay…'], [1, 'time to relax.'], [3, 'Hmm… let\'s see…'], [5.5, 'Nice.'], [6.5, 'Oh, listen to that…'], [8, 'so soft.'], [10, 'Wait…'], [11, 'No, not quite.'], [13, 'There we go.']],
      tr: [[0, 'Tamam…'], [1, 'rahatlama zamanı.'], [3, 'Hmm… bakalım…'], [5.5, 'Güzel.'], [6.5, 'Şu sese bak…'], [8, 'çok yumuşak.'], [10, 'Bekle…'], [11, 'Yok, olmadı.'], [13, 'İşte oldu.']],
    }},
];
