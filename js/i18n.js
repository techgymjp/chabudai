// 表示言語（15 言語）。文言は js/lang/<言語>.js に分けてある。
// 端末の言語で自動選択し、タイトル画面のメニューでも切り替えられる（選んだ言語は保存）
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';

const dict = { ja, en, es, pt, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr, th, ar };

// メニューに出す言語名（各言語での自称）。並び順もこの順
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-TW', '繁體中文'], ['id', 'Bahasa Indonesia'],
  ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
];
const RTL = new Set(['ar']);

// 端末の言語（ja-JP, zh-Hant-HK, in-ID など）を対応言語に寄せる。対応外は英語
function pickLang(tags) {
  for (const raw of tags) {
    const tag = String(raw || '').toLowerCase();
    const base = tag.split(/[-_]/)[0];
    if (base === 'zh') return 'zh-TW'; // 中国語は繁体字のみ用意
    if (base === 'in') return 'id'; // 古い Android はインドネシア語を in と返す
    if (base === 'nb' || base === 'no') continue;
    if (dict[base]) return base;
  }
  return 'en';
}

const STORE_KEY = 'chabudai.lang';
let saved = null;
try { saved = localStorage.getItem(STORE_KEY); } catch { /* 保存不可 */ }
const deviceLangs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
let lang = dict[saved] ? saved : pickLang(deviceLangs);
const listeners = [];

// t('res.rank', { r: '頑固親父' }) → '称号「頑固親父」'
export function t(key, vars) {
  let s = dict[lang][key];
  if (s === undefined) s = dict.en[key];
  if (s === undefined) s = dict.ja[key];
  if (s === undefined) return key;
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m)) : s;
}

// 方位の名前（北=0 から 22.5° ごとの 16 方位）
export function dirLabel(index) {
  return dict[lang].dirs[index];
}

// data-i18n（文字）/ data-i18n-html（タグを含む）/ data-i18n-href（リンク先）の付いた要素を書き換える
export function applyI18n() {
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL.has(lang) ? 'rtl' : 'ltr';
  document.title = t('doc.title');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-href]').forEach((el) => { el.href = t(el.dataset.i18nHref); });
  // 長いロゴ（RENVERSE LA TABLE など）は字を小さくして 1 行に収める
  document.querySelectorAll('.logo-main').forEach((el) => el.classList.toggle('long', el.textContent.length > 10));
  document.querySelectorAll('select[data-lang-select]').forEach((el) => { el.value = lang; });
}

export function setLang(l) {
  if (!dict[l] || l === lang) return;
  lang = l;
  try { localStorage.setItem(STORE_KEY, l); } catch { /* 保存不可 */ }
  applyI18n();
  listeners.forEach((f) => f(l));
}

export function getLang() {
  return lang;
}

export function onLangChange(f) {
  listeners.push(f);
}
