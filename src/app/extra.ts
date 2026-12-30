import { Lang } from './data';
export const X: Record<Lang, Record<'fav' | 'share' | 'copied' | 'nofav' | 'card' | 'guide' | 'close' | 'reset' | 'src', string>> = {
  ko: { src: '출처: 건강보험심사평가원', reset: '초기화', fav: '즐겨찾기', share: '공유', copied: '복사했어요', nofav: '별을 눌러 병원을 저장해 보세요.', card: '증상 카드', guide: '증상을 고르고 접수처에 화면을 보여주세요.', close: '닫기' },
  en: { src: 'Source: HIRA', reset: 'Reset', fav: 'Favorites', share: 'Share', copied: 'Copied', nofav: 'Tap the star to save a clinic.', card: 'Symptom card', guide: 'Choose symptoms, then show this screen at the desk.', close: 'Close' },
  ja: { src: '出典：健康保険審査評価院', reset: 'リセット', fav: 'お気に入り', share: '共有', copied: 'コピーしました', nofav: '星を押して病院を保存してください。', card: '症状カード', guide: '症状を選んで、受付で画面を見せてください。', close: '閉じる' },
  zh: { src: '来源：健康保险审查评价院', reset: '重置', fav: '收藏', share: '分享', copied: '已复制', nofav: '点星号即可收藏医院。', card: '症状卡', guide: '选择症状后，向挂号处出示屏幕。', close: '关闭' },
};
// [접수처에 보여줄 한국어, 영어, 일본어, 중국어]
export const SYMPTOMS = [
  ['열이 나요', 'Fever', '熱があります', '发烧'],
  ['머리가 아파요', 'Headache', '頭が痛いです', '头痛'],
  ['목이 아파요', 'Sore throat', 'のどが痛いです', '嗓子疼'],
  ['기침이 나요', 'Cough', '咳が出ます', '咳嗽'],
  ['콧물이 나요', 'Runny nose', '鼻水が出ます', '流鼻涕'],
  ['배가 아파요', 'Stomachache', 'お腹が痛いです', '肚子疼'],
  ['설사를 해요', 'Diarrhea', '下痢をしています', '拉肚子'],
  ['토했어요', 'Vomiting', '吐きました', '呕吐了'],
  ['이가 아파요', 'Toothache', '歯が痛いです', '牙疼'],
  ['귀가 아파요', 'Earache', '耳が痛いです', '耳朵疼'],
  ['눈이 아파요', 'Eye pain', '目が痛いです', '眼睛疼'],
  ['피부가 가려워요', 'Itchy skin', '皮膚がかゆいです', '皮肤痒'],
  ['허리가 아파요', 'Back pain', '腰が痛いです', '腰疼'],
  ['다쳤어요', 'Injury', 'けがをしました', '受伤了'],
];
export const SINCE = [
  ['오늘부터', 'Since today', '今日から', '从今天开始'],
  ['어제부터', 'Since yesterday', '昨日から', '从昨天开始'],
  ['며칠 전부터', 'For a few days', '数日前から', '几天了'],
  ['일주일 넘게', 'Over a week', '1週間以上', '一周以上'],
];
