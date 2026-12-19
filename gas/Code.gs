/**
 * 海斗tube / kaito-nico / IPTV — Google Apps Script Web App Backend
 * UI・表記・デザイン・機能構成はWeb版（同一ビルド）と完全一致します。
 * UrlFetchApp 呼び出し回数を最小化するため、多層キャッシュ・リダイレクト記憶・
 * v3_guest 共有キャッシュ・失敗キャッシュ・ローカル署名エンドポイントを備えています。
 */

var IPTV_REPO_CONTENTS_URL = 'https://api.github.com/repos/na8526130-cell/IPTV/contents/playlists';
var IPTV_RAW_BASE_URL = 'https://raw.githubusercontent.com/na8526130-cell/IPTV/master/playlists';
var NICO_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
var NICO_API_HEADERS = {
  'User-Agent': NICO_UA,
  'X-Frontend-Id': '6',
  'X-Frontend-Version': '0',
  'X-Niconico-Language': 'ja-jp',
  'Referer': 'https://www.nicovideo.jp/'
};

var IPTV_COUNTRY_META = {
  japan: { label: '日本 (Japan)', flag: '🇯🇵', priority: 1, group: 'アジア' },
  korea: { label: '韓国 (South Korea)', flag: '🇰🇷', priority: 2, group: 'アジア' },
  taiwan: { label: '台湾 (Taiwan)', flag: '🇹🇼', priority: 3, group: 'アジア' },
  hong_kong: { label: '香港 (Hong Kong)', flag: '🇭🇰', priority: 4, group: 'アジア' },
  hongkong: { label: '香港2 (Hong Kong)', flag: '🇭🇰', priority: 5, group: 'アジア' },
  china: { label: '中国 (China)', flag: '🇨🇳', priority: 6, group: 'アジア' },
  usa: { label: 'アメリカ (USA)', flag: '🇺🇸', priority: 7, group: '英語圏' },
  uk: { label: 'イギリス (UK)', flag: '🇬🇧', priority: 8, group: '英語圏' },
  canada: { label: 'カナダ (Canada)', flag: '🇨🇦', priority: 9, group: '英語圏' },
  australia: { label: 'オーストラリア (Australia)', flag: '🇦🇺', priority: 10, group: '英語圏' },
  france: { label: 'フランス (France)', flag: '🇫🇷', priority: 11, group: 'ヨーロッパ' },
  germany: { label: 'ドイツ (Germany)', flag: '🇩🇪', priority: 12, group: 'ヨーロッパ' },
  italy: { label: 'イタリア (Italy)', flag: '🇮🇹', priority: 13, group: 'ヨーロッパ' },
  spain: { label: 'スペイン (Spain)', flag: '🇪🇸', priority: 14, group: 'ヨーロッパ' },
  india: { label: 'インド (India)', flag: '🇮🇳', group: 'アジア' },
  indonesia: { label: 'インドネシア (Indonesia)', flag: '🇮🇩', group: 'アジア' },
  macau: { label: 'マカオ (Macau)', flag: '🇲🇴', group: 'アジア' },
  mongolia: { label: 'モンゴル (Mongolia)', flag: '🇲🇳', group: 'アジア' },
  north_korea: { label: '北朝鮮 (North Korea)', flag: '🇰🇵', group: 'アジア' },
  kazakhstan: { label: 'カザフスタン (Kazakhstan)', flag: '🇰🇿', group: 'アジア' },
  turkmenistan: { label: 'トルクメニスタン (Turkmenistan)', flag: '🇹🇲', group: 'アジア' },
  ireland: { label: 'アイルランド (Ireland)', flag: '🇮🇪', group: '英語圏' },
  brazil: { label: 'ブラジル (Brazil)', flag: '🇧🇷', group: '中南米' },
  mexico: { label: 'メキシコ (Mexico)', flag: '🇲🇽', group: '中南米' },
  argentina: { label: 'アルゼンチン (Argentina)', flag: '🇦🇷', group: '中南米' },
  chile: { label: 'チリ (Chile)', flag: '🇨🇱', group: '中南米' },
  peru: { label: 'ペルー (Peru)', flag: '🇵🇪', group: '中南米' },
  paraguay: { label: 'パラグアイ (Paraguay)', flag: '🇵🇾', group: '中南米' },
  venezuela: { label: 'ベネズエラ (Venezuela)', flag: '🇻🇪', group: '中南米' },
  costa_rica: { label: 'コスタリカ (Costa Rica)', flag: '🇨🇷', group: '中南米' },
  dominican_republic: { label: 'ドミニカ共和国', flag: '🇩🇴', group: '中南米' },
  trinidad: { label: 'トリニダード・トバゴ', flag: '🇹🇹', group: '中南米' },
  netherlands: { label: 'オランダ (Netherlands)', flag: '🇳🇱', group: 'ヨーロッパ' },
  belgium: { label: 'ベルギー (Belgium)', flag: '🇧🇪', group: 'ヨーロッパ' },
  luxembourg: { label: 'ルクセンブルク', flag: '🇱🇺', group: 'ヨーロッパ' },
  switzerland: { label: 'スイス (Switzerland)', flag: '🇨🇭', group: 'ヨーロッパ' },
  austria: { label: 'オーストリア (Austria)', flag: '🇦🇹', group: 'ヨーロッパ' },
  sweden: { label: 'スウェーデン (Sweden)', flag: '🇸🇪', group: 'ヨーロッパ' },
  norway: { label: 'ノルウェー (Norway)', flag: '🇳🇴', group: 'ヨーロッパ' },
  finland: { label: 'フィンランド (Finland)', flag: '🇫🇮', group: 'ヨーロッパ' },
  denmark: { label: 'デンマーク (Denmark)', flag: '🇩🇰', group: 'ヨーロッパ' },
  iceland: { label: 'アイスランド (Iceland)', flag: '🇮🇸', group: 'ヨーロッパ' },
  faroe_islands: { label: 'フェロー諸島', flag: '🇫🇴', group: 'ヨーロッパ' },
  greenland: { label: 'グリーンランド', flag: '🇬🇱', group: 'ヨーロッパ' },
  portugal: { label: 'ポルトガル (Portugal)', flag: '🇵🇹', group: 'ヨーロッパ' },
  poland: { label: 'ポーランド (Poland)', flag: '🇵🇱', group: 'ヨーロッパ' },
  czech_republic: { label: 'チェコ (Czech Republic)', flag: '🇨🇿', group: 'ヨーロッパ' },
  slovakia: { label: 'スロバキア (Slovakia)', flag: '🇸🇰', group: 'ヨーロッパ' },
  hungary: { label: 'ハンガリー (Hungary)', flag: '🇭🇺', group: 'ヨーロッパ' },
  romania: { label: 'ルーマニア (Romania)', flag: '🇷🇴', group: 'ヨーロッパ' },
  bulgaria: { label: 'ブルガリア (Bulgaria)', flag: '🇧🇬', group: 'ヨーロッパ' },
  greece: { label: 'ギリシャ (Greece)', flag: '🇬🇷', group: 'ヨーロッパ' },
  cyprus: { label: 'キプロス (Cyprus)', flag: '🇨🇾', group: 'ヨーロッパ' },
  russia: { label: 'ロシア (Russia)', flag: '🇷🇺', group: 'ヨーロッパ' },
  ukraine: { label: 'ウクライナ (Ukraine)', flag: '🇺🇦', group: 'ヨーロッパ' },
  belarus: { label: 'ベラルーシ (Belarus)', flag: '🇧🇾', group: 'ヨーロッパ' },
  estonia: { label: 'エストニア (Estonia)', flag: '🇪🇪', group: 'ヨーロッパ' },
  latvia: { label: 'ラトビア (Latvia)', flag: '🇱🇻', group: 'ヨーロッパ' },
  lithuania: { label: 'リトアニア (Lithuania)', flag: '🇱🇹', group: 'ヨーロッパ' },
  moldova: { label: 'モルドバ (Moldova)', flag: '🇲🇩', group: 'ヨーロッパ' },
  croatia: { label: 'クロアチア (Croatia)', flag: '🇭🇷', group: 'ヨーロッパ' },
  serbia: { label: 'セルビア (Serbia)', flag: '🇷🇸', group: 'ヨーロッパ' },
  slovenia: { label: 'スロベニア (Slovenia)', flag: '🇸🇮', group: 'ヨーロッパ' },
  bosnia_and_herzegovina: { label: 'ボスニア・ヘルツェゴビナ', flag: '🇧🇦', group: 'ヨーロッパ' },
  montenegro: { label: 'モンテネグロ', flag: '🇲🇪', group: 'ヨーロッパ' },
  north_macedonia: { label: '北マケドニア', flag: '🇲🇰', group: 'ヨーロッパ' },
  albania: { label: 'アルバニア (Albania)', flag: '🇦🇱', group: 'ヨーロッパ' },
  kosovo: { label: 'コソボ (Kosovo)', flag: '🇽🇰', group: 'ヨーロッパ' },
  armenia: { label: 'アルメニア (Armenia)', flag: '🇦🇲', group: 'ヨーロッパ' },
  azerbaijan: { label: 'アゼルバイジャン', flag: '🇦🇿', group: 'ヨーロッパ' },
  georgia: { label: 'ジョージア (Georgia)', flag: '🇬🇪', group: 'ヨーロッパ' },
  andorra: { label: 'アンドラ (Andorra)', flag: '🇦🇩', group: 'ヨーロッパ' },
  malta: { label: 'マルタ (Malta)', flag: '🇲🇹', group: 'ヨーロッパ' },
  monaco: { label: 'モナコ (Monaco)', flag: '🇲🇨', group: 'ヨーロッパ' },
  san_marino: { label: 'サンマリノ (San Marino)', flag: '🇸🇲', group: 'ヨーロッパ' },
  turkey: { label: 'トルコ (Turkey)', flag: '🇹🇷', group: '中東' },
  israel: { label: 'イスラエル (Israel)', flag: '🇮🇱', group: '中東' },
  egypt: { label: 'エジプト (Egypt)', flag: '🇪🇬', group: '中東' },
  iran: { label: 'イラン (Iran)', flag: '🇮🇷', group: '中東' },
  iraq: { label: 'イラク (Iraq)', flag: '🇮🇶', group: '中東' },
  lebanon: { label: 'レバノン (Lebanon)', flag: '🇱🇧', group: '中東' },
  qatar: { label: 'カタール (Qatar)', flag: '🇶🇦', group: '中東' },
  saudi_arabia: { label: 'サウジアラビア', flag: '🇸🇦', group: '中東' },
  united_arab_emirates: { label: 'アラブ首長国連邦', flag: '🇦🇪', group: '中東' },
  kenya: { label: 'ケニア (Kenya)', flag: '🇰🇪', group: 'アフリカ' },
  nigeria: { label: 'ナイジェリア (Nigeria)', flag: '🇳🇬', group: 'アフリカ' },
  somalia: { label: 'ソマリア (Somalia)', flag: '🇸🇴', group: 'アフリカ' },
  chad: { label: 'チャド (Chad)', flag: '🇹🇩', group: 'アフリカ' },
  usa_vod: { label: 'アメリカ VOD', flag: '🇺🇸', group: 'その他・ジャンル' },
  spain_vod: { label: 'スペイン VOD', flag: '🇪🇸', group: 'その他・ジャンル' },
  zz_news_en: { label: 'ニュース (英語)', flag: '📰', group: 'その他・ジャンル' },
  zz_news_es: { label: 'ニュース (スペイン語)', flag: '📰', group: 'その他・ジャンル' },
  zz_news_ar: { label: 'ニュース (アラビア語)', flag: '📰', group: 'その他・ジャンル' },
  zz_movies: { label: '映画 (Movies)', flag: '🎬', group: 'その他・ジャンル' },
  zz_music_en: { label: '音楽 (Music)', flag: '🎵', group: 'その他・ジャンル' },
  zz_documentaries_en: { label: 'ドキュメンタリー (英語)', flag: '🌍', group: 'その他・ジャンル' },
  zz_documentaries_ar: { label: 'ドキュメンタリー (アラビア語)', flag: '🌍', group: 'その他・ジャンル' },
  zz_vod_it: { label: 'VOD (イタリア語)', flag: '🇮🇹', group: 'その他・ジャンル' }
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('海斗tube')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, viewport-fit=cover')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ---------- Cache Helpers (chunked for large playlists/JSON) ---------- */

var CACHE_CHUNK_SIZE = 90000;
var CACHE_MAX_CHUNKS = 5;

function hashKey_(str) {
  return base64UrlEncode_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(str || ''))).slice(0, 40);
}

function cacheGetChunked_(key) {
  var cache = CacheService.getScriptCache();
  var meta = cache.get(key + '_m');
  if (meta !== null) {
    var count = parseInt(meta, 10);
    if (!count || count < 1 || count > CACHE_MAX_CHUNKS) return null;
    var keys = [];
    for (var i = 0; i < count; i++) keys.push(key + '_' + i);
    var parts = cache.getAll(keys);
    var joined = '';
    for (var j = 0; j < count; j++) {
      var val = parts[key + '_' + j];
      if (val === undefined || val === null) return null;
      joined += val;
    }
    return joined;
  }
  return cache.get(key);
}

function cachePutChunked_(key, value, ttlSec) {
  var cache = CacheService.getScriptCache();
  var ttl = Math.min(21600, Math.max(1, ttlSec || 300));
  var str = String(value || '');
  if (str.length <= CACHE_CHUNK_SIZE) {
    try { cache.put(key, str, ttl); } catch (e) {}
    return;
  }
  var count = Math.ceil(str.length / CACHE_CHUNK_SIZE);
  if (count > CACHE_MAX_CHUNKS) return;
  var batch = {};
  for (var i = 0; i < count; i++) {
    batch[key + '_' + i] = str.slice(i * CACHE_CHUNK_SIZE, (i + 1) * CACHE_CHUNK_SIZE);
  }
  batch[key + '_m'] = String(count);
  try { cache.putAll(batch, ttl); } catch (e) {}
}

/* ---------- Utility & Security Helpers ---------- */

function getSigningSecret_() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('KAITO_HMAC_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('KAITO_HMAC_SECRET', secret);
  }
  return secret;
}

function base64UrlEncode_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function base64UrlDecodeStr_(str) {
  var padded = str.replace(/-/g, '+').replace(/_/g, '/');
  while (padded.length % 4 !== 0) padded += '=';
  return Utilities.newBlob(Utilities.base64Decode(padded)).getDataAsString('UTF-8');
}

function timingSafeEq_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function sealToken_(payload) {
  try {
    var obj = {};
    for (var k in payload) {
      if (payload.hasOwnProperty(k)) obj[k] = payload[k];
    }
    obj.exp = Date.now() + 6 * 60 * 60 * 1000;
    var bodyStr = JSON.stringify(obj);
    var bodyB64 = base64UrlEncode_(Utilities.newBlob(bodyStr, 'application/json').getBytes());
    var sigBytes = Utilities.computeHmacSha256Signature(bodyB64, getSigningSecret_());
    var sigB64 = base64UrlEncode_(sigBytes);
    return bodyB64 + '.' + sigB64;
  } catch (e) {
    return '';
  }
}

function unsealToken_(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    var dot = token.indexOf('.');
    if (dot <= 0) return null;
    var bodyB64 = token.slice(0, dot);
    var sigB64 = token.slice(dot + 1);
    var expected = base64UrlEncode_(Utilities.computeHmacSha256Signature(bodyB64, getSigningSecret_()));
    if (!timingSafeEq_(sigB64, expected)) return null;
    var parsed = JSON.parse(base64UrlDecodeStr_(bodyB64));
    if (parsed && parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function parseUrlParts_(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  var m = rawUrl.trim().match(/^(https?):\/\/([^\/?#]+)(\/[^?#]*)?(\?[^#]*)?(?:#.*)?$/i);
  if (!m) return null;
  var protocol = m[1].toLowerCase() + ':';
  var authority = m[2];
  if (authority.indexOf('@') !== -1) return null;
  var host = authority;
  var port = '';
  if (authority.charAt(0) === '[') {
    var closeIdx = authority.indexOf(']');
    if (closeIdx < 0) return null;
    host = authority.slice(1, closeIdx).toLowerCase();
    port = authority.slice(closeIdx + 1).replace(/^:/, '');
  } else {
    var colonIdx = authority.lastIndexOf(':');
    if (colonIdx >= 0) {
      host = authority.slice(0, colonIdx).toLowerCase();
      port = authority.slice(colonIdx + 1);
    } else {
      host = authority.toLowerCase();
    }
  }
  if (!host) return null;
  if (port && !/^\d{1,5}$/.test(port)) return null;
  var path = m[3] || '/';
  var search = m[4] || '';
  var origin = protocol + '//' + (host.indexOf(':') !== -1 ? '[' + host + ']' : host) + (port ? ':' + port : '');
  return { protocol: protocol, host: host, port: port, origin: origin, path: path, search: search, href: origin + path + search };
}

function isPrivateOrReservedIp_(ip) {
  var clean = String(ip || '').trim().toLowerCase();
  if (!clean) return true;
  var v4m = clean.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (v4m) return isPrivateOrReservedIp_(v4m[1]);
  if (clean.indexOf(':') !== -1) {
    return (
      clean === '::' ||
      clean === '::1' ||
      clean.indexOf('fc') === 0 ||
      clean.indexOf('fd') === 0 ||
      clean.indexOf('fe80:') === 0 ||
      clean.indexOf('ff') === 0
    );
  }
  var parts = clean.split('.');
  if (parts.length !== 4) return true;
  var nums = [];
  for (var i = 0; i < 4; i++) {
    if (!/^\d+$/.test(parts[i])) return true;
    var n = Number(parts[i]);
    if (n < 0 || n > 255) return true;
    nums.push(n);
  }
  var a = nums[0], b = nums[1];
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function validatePublicUrl_(rawUrl) {
  var parsed = parseUrlParts_(rawUrl);
  if (!parsed) throw new Error('無効なURLです');
  var h = parsed.host;
  if (h === 'localhost' || h.slice(-6) === '.local' || h.slice(-9) === '.internal') {
    throw new Error('許可されていないホストです');
  }
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(h) || h.indexOf(':') !== -1) {
    if (isPrivateOrReservedIp_(h)) throw new Error('許可されていないIPアドレスです');
  }
  return parsed;
}

function resolveUrl_(baseUrl, relative) {
  if (!relative) return baseUrl;
  var rel = String(relative).trim();
  if (/^https?:\/\//i.test(rel)) return rel;
  var base = parseUrlParts_(baseUrl);
  if (!base) return rel;
  if (rel.indexOf('//') === 0) return base.protocol + rel;
  if (rel.charAt(0) === '/') return base.origin + rel;
  if (rel.charAt(0) === '?') return base.origin + base.path + rel;
  var dir = base.path.slice(0, base.path.lastIndexOf('/') + 1);
  var combined = (dir + rel).split('/');
  var out = [];
  for (var i = 0; i < combined.length; i++) {
    var seg = combined[i];
    if (seg === '.' || (seg === '' && i > 0 && i < combined.length - 1)) continue;
    if (seg === '..') {
      if (out.length > 1) out.pop();
      continue;
    }
    out.push(seg);
  }
  var resPath = out.join('/');
  if (resPath.charAt(0) !== '/') resPath = '/' + resPath;
  return base.origin + resPath;
}

function fetchWithRedirects_(rawUrl, options, maxHops) {
  var method = String(options.method || 'get').toLowerCase();
  var cache = CacheService.getScriptCache();
  var redirKey = method === 'get' ? 'redir_' + hashKey_(rawUrl) : '';
  var current = rawUrl;
  var usedCachedRedir = false;

  if (redirKey) {
    var cachedFinal = cache.get(redirKey);
    if (cachedFinal) {
      current = cachedFinal;
      usedCachedRedir = true;
    }
  }

  var limit = maxHops || 5;
  for (var hop = 0; hop < limit; hop++) {
    var parsed = validatePublicUrl_(current);
    var opts = {
      method: method,
      headers: options.headers || {},
      muteHttpExceptions: true,
      followRedirects: false
    };
    if (options.contentType) opts.contentType = options.contentType;
    if (options.payload !== undefined && options.payload !== null) opts.payload = options.payload;
    var resp = UrlFetchApp.fetch(parsed.href, opts);
    var code = resp.getResponseCode();

    if (code >= 300 && code < 400) {
      var hdrs = resp.getHeaders() || {};
      var loc = hdrs['Location'] || hdrs['location'] || '';
      if (!loc) return { resp: resp, finalUrl: parsed.href };
      current = resolveUrl_(parsed.href, loc);
      usedCachedRedir = false;
      continue;
    }

    // If a cached redirect target expired/failed, clear it and retry from original URL once
    if (usedCachedRedir && (code === 403 || code === 404 || code === 410)) {
      try { cache.remove(redirKey); } catch (e) {}
      current = rawUrl;
      usedCachedRedir = false;
      hop = -1;
      continue;
    }

    if (redirKey && parsed.href !== rawUrl && code >= 200 && code < 300) {
      try { cache.put(redirKey, parsed.href, 1800); } catch (e) {}
    }
    return { resp: resp, finalUrl: parsed.href };
  }
  throw new Error('リダイレクト回数が上限を超えました');
}

function getHeaderCaseInsensitive_(headers, target) {
  if (!headers) return '';
  var lower = target.toLowerCase();
  for (var k in headers) {
    if (headers.hasOwnProperty(k) && k.toLowerCase() === lower) {
      return String(headers[k]);
    }
  }
  return '';
}

function parseQuery_(qs) {
  var out = {};
  if (!qs) return out;
  var clean = qs.charAt(0) === '?' ? qs.slice(1) : qs;
  if (!clean) return out;
  var pairs = clean.split('&');
  for (var i = 0; i < pairs.length; i++) {
    var eq = pairs[i].indexOf('=');
    var k = eq >= 0 ? pairs[i].slice(0, eq) : pairs[i];
    var v = eq >= 0 ? pairs[i].slice(eq + 1) : '';
    try {
      k = decodeURIComponent(k.replace(/\+/g, ' '));
      v = decodeURIComponent(v.replace(/\+/g, ' '));
    } catch (e) {}
    if (k) out[k] = v;
  }
  return out;
}

function jsonRes_(status, obj) {
  return {
    status: status,
    contentType: 'application/json; charset=utf-8',
    body: JSON.stringify(obj),
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  };
}

function textRes_(status, text, contentType, extraHeaders) {
  var hdrs = extraHeaders || {};
  hdrs['Content-Type'] = contentType || 'text/plain; charset=utf-8';
  return { status: status, contentType: hdrs['Content-Type'], body: text, headers: hdrs };
}

function bytesRes_(status, bytes, contentType, extraHeaders) {
  var hdrs = extraHeaders || {};
  hdrs['Content-Type'] = contentType || 'application/octet-stream';
  return {
    status: status,
    contentType: hdrs['Content-Type'],
    bodyBase64: Utilities.base64Encode(bytes),
    headers: hdrs
  };
}

function formatSecToDuration_(sec) {
  var total = Math.max(0, Math.floor(Number(sec) || 0));
  var h = Math.floor(total / 3600);
  var m = Math.floor((total % 3600) / 60);
  var s = total % 60;
  var ss = s < 10 ? '0' + s : '' + s;
  if (h > 0) {
    var mm = m < 10 ? '0' + m : '' + m;
    return h + ':' + mm + ':' + ss;
  }
  return m + ':' + ss;
}

function stripHtmlTags_(html) {
  return String(html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function decodeXmlEntities_(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractXmlTag_(xml, tag) {
  var m = String(xml || '').match(new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + tag + '>', 'i'));
  return m ? decodeXmlEntities_(m[1].trim()) : '';
}

/* ---------- Thumbnail Base64 Handler (6h cache + 10m negative cache) ---------- */

function handleThumb_(rawUrl, asJson) {
  if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
    return jsonRes_(400, { ok: false, success: false, error: '有効な画像URLを指定してください' });
  }
  var parsed;
  try {
    parsed = validatePublicUrl_(rawUrl);
  } catch (e) {
    return jsonRes_(403, { ok: false, success: false, error: e.message || '許可されていないURLです' });
  }

  var cache = CacheService.getScriptCache();
  var cacheKey = 'thumb_' + hashKey_(rawUrl);
  if (asJson) {
    var cachedVal = cache.get(cacheKey);
    if (cachedVal) {
      if (cachedVal.indexOf('__NEG__:') === 0) {
        var negCode = parseInt(cachedVal.slice(8), 10) || 404;
        return jsonRes_(negCode, { ok: false, success: false, error: 'サムネイルの取得に失敗しました' });
      }
      return jsonRes_(200, { ok: true, success: true, cached: true, dataUrl: cachedVal });
    }
  }

  var h = parsed.host;
  var isNico =
    h === 'nicovideo.jp' || h.slice(-13) === '.nicovideo.jp' ||
    h === 'nimg.jp' || h.slice(-8) === '.nimg.jp' ||
    h === 'nicoseiga.jp' || h.slice(-13) === '.nicoseiga.jp';

  var reqHeaders = { 'User-Agent': NICO_UA };
  if (isNico) reqHeaders['Referer'] = 'https://www.nicovideo.jp/';

  var resInfo = fetchWithRedirects_(parsed.href, { method: 'get', headers: reqHeaders }, 4);
  var resp = resInfo.resp;
  var code = resp.getResponseCode();
  if (code < 200 || code >= 300) {
    if (code === 403 || code === 404 || code === 410) {
      try { cache.put(cacheKey, '__NEG__:' + code, 600); } catch (e) {}
    }
    return jsonRes_(code || 502, { ok: false, success: false, error: 'サムネイルの取得に失敗しました' });
  }
  var blob = resp.getBlob();
  var ct = String(blob.getContentType() || 'image/jpeg').split(';')[0].trim().toLowerCase();
  if (ct.indexOf('image/') !== 0) {
    try { cache.put(cacheKey, '__NEG__:415', 600); } catch (e) {}
    return jsonRes_(415, { ok: false, success: false, error: '画像以外のレスポンスです' });
  }
  var bytes = blob.getBytes();
  if (bytes.length > 2 * 1024 * 1024) {
    return jsonRes_(413, { ok: false, success: false, error: '画像サイズが大きすぎます' });
  }
  if (!asJson) {
    return bytesRes_(200, bytes, ct, { 'Cache-Control': 'public, max-age=21600' });
  }
  var dataUrl = 'data:' + ct + ';base64,' + Utilities.base64Encode(bytes);
  if (dataUrl.length < 95000) {
    try { cache.put(cacheKey, dataUrl, 21600); } catch (e) {}
  }
  return jsonRes_(200, { ok: true, success: true, cached: false, dataUrl: dataUrl });
}

/* ---------- IPTV Handlers ---------- */

function formatIptvCountryEntry_(id) {
  var meta = IPTV_COUNTRY_META[id];
  if (meta) {
    return {
      id: id,
      label: meta.label,
      flag: meta.flag,
      group: meta.group || 'その他',
      priority: meta.priority !== undefined ? meta.priority : 999
    };
  }
  var pretty = id.replace(/^zz_/, '').split('_').map(function(w) {
    return w ? w.charAt(0).toUpperCase() + w.slice(1) : '';
  }).join(' ');
  return { id: id, label: pretty || id, flag: '📺', group: 'その他', priority: 999 };
}

function buildCountryListFromIds_(ids) {
  var seen = {};
  var uniq = [];
  for (var j = 0; j < ids.length; j++) {
    if (!seen[ids[j]]) {
      seen[ids[j]] = true;
      uniq.push(formatIptvCountryEntry_(ids[j]));
    }
  }
  uniq.sort(function(a, b) {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.label < b.label ? -1 : a.label > b.label ? 1 : 0;
  });
  return uniq;
}

// 0 UrlFetchApp calls in steady state: 6h CacheService + 24h PropertiesService + built-in fallback
function handleIptvCountries_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('iptv_countries_v2');
  if (cached) {
    try {
      return jsonRes_(200, { ok: true, defaultCountry: 'japan', countries: JSON.parse(cached) });
    } catch (e) {}
  }

  var props = PropertiesService.getScriptProperties();
  var propRaw = props.getProperty('IPTV_COUNTRIES_CACHE');
  var propTs = Number(props.getProperty('IPTV_COUNTRIES_TS') || '0');
  if (propRaw && Date.now() - propTs < 24 * 60 * 60 * 1000) {
    try {
      cache.put('iptv_countries_v2', propRaw, 21600);
      return jsonRes_(200, { ok: true, defaultCountry: 'japan', countries: JSON.parse(propRaw) });
    } catch (e) {}
  }

  // Serve complete built-in 98-country metadata directly with 0 UrlFetchApp calls.
  var uniq = buildCountryListFromIds_(Object.keys(IPTV_COUNTRY_META));
  var serialized = JSON.stringify(uniq);
  try {
    cache.put('iptv_countries_v2', serialized, 21600);
    if (serialized.length < 8500) {
      props.setProperty('IPTV_COUNTRIES_CACHE', serialized);
      props.setProperty('IPTV_COUNTRIES_TS', String(Date.now()));
    }
  } catch (e) {}
  return jsonRes_(200, { ok: true, defaultCountry: 'japan', countries: uniq });
}

// Local HMAC signing endpoint: 0 UrlFetchApp calls!
function handleIptvSign_(body) {
  try {
    var parsed = JSON.parse(String(body || '{}'));
    var items = Array.isArray(parsed && parsed.items) ? parsed.items : [];
    var limited = items.slice(0, 500);
    var urls = [];
    for (var i = 0; i < limited.length; i++) {
      var item = limited[i];
      var u = item && typeof item.u === 'string' ? item.u : '';
      var r = item && typeof item.r === 'string' ? item.r : '';
      try {
        var valid = validatePublicUrl_(u);
        var tk = sealToken_(r ? { u: valid.href, r: r } : { u: valid.href });
        urls.push(tk ? '/api/iptv/hls?tk=' + encodeURIComponent(tk) : '');
      } catch (e) {
        urls.push('');
      }
    }
    return jsonRes_(200, { ok: true, urls: urls });
  } catch (e) {
    return jsonRes_(400, { ok: false, error: '署名リクエストが不正です' });
  }
}

function getM3uAttr_(line, attr) {
  var m = line.match(new RegExp(attr + '="([^"]*)"', 'i'));
  return m ? m[1].trim() : '';
}

function parseIptvM3u_(content) {
  var lines = String(content || '').replace(/\r/g, '').split('\n');
  var channels = [];
  var unavailableCount = 0;
  var pendingMeta = null;

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i].trim();
    if (!line) continue;
    if (line.indexOf('#EXTINF') === 0) {
      var commaIdx = line.lastIndexOf(',');
      var rawTitle = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : '';
      var geoBlocked = rawTitle.indexOf('Ⓖ') !== -1;
      var cleanedTitle = rawTitle.replace(/\s*Ⓖ\s*/g, ' ').replace(/\s+/g, ' ').trim();
      var tvgName = getM3uAttr_(line, 'tvg-name').replace(/\s*Ⓖ\s*/g, ' ').trim();
      pendingMeta = {
        name: cleanedTitle || tvgName || '無名チャンネル',
        logo: getM3uAttr_(line, 'tvg-logo'),
        tvgId: getM3uAttr_(line, 'tvg-id'),
        chno: getM3uAttr_(line, 'tvg-chno'),
        country: getM3uAttr_(line, 'tvg-country'),
        groupTitle: getM3uAttr_(line, 'group-title'),
        geoBlocked: geoBlocked
      };
      continue;
    }
    if (line.charAt(0) === '#') continue;
    if (!pendingMeta) continue;

    if (line.indexOf('NO PUBLIC STREAM') !== -1 || !/^https?:\/\//i.test(line)) {
      unavailableCount++;
      pendingMeta = null;
      continue;
    }

    var origParsed = parseUrlParts_(line);
    if (!origParsed) {
      pendingMeta = null;
      continue;
    }
    var origHost = origParsed.host;
    var resolvedUrl = line;
    if (origHost === 'cdn-live1.qvc.jp' || pendingMeta.tvgId.toLowerCase() === 'qvc.jp') {
      resolvedUrl = 'https://d1flvb4iqlercm.cloudfront.net/live/live_1080p_2nd.m3u8';
    } else if (
      origHost === 'gstv-tnz-gsmediastreaming.preview-jpea.channel.media.azure.net' ||
      pendingMeta.tvgId.toLowerCase() === 'gstv.jp'
    ) {
      resolvedUrl = 'https://japaneast.av.mk.io/mediakindcdn-mediakind/ca01a143-f823-4432-b670-c22ff9643ce4/index.qfm/manifest(format=m3u8-aapl)';
    }

    var parsed = parseUrlParts_(resolvedUrl);
    if (!parsed) {
      pendingMeta = null;
      continue;
    }
    var host = parsed.host;
    var isMov3 = host === 'mov3.co' || host.slice(-8) === '.mov3.co';
    var preferProxy =
      isMov3 ||
      host === 'd1flvb4iqlercm.cloudfront.net' ||
      host === 'stream3.shopch.jp' ||
      host === 'media-osa.hls.nhkworld.jp';
    var referer = isMov3 ? 'https://mov3.co/' : '';
    var safeLogo = /^https?:\/\//i.test(pendingMeta.logo) ? pendingMeta.logo : '';
    var lower = resolvedUrl.toLowerCase();
    var isDash = lower.indexOf('format=m3u8') === -1 &&
      (lower.indexOf('format=mpd') !== -1 || lower.indexOf('.mpd') !== -1 || lower.indexOf('.ism/manifest') !== -1);
    var isHls = !isDash && (lower.indexOf('.m3u8') !== -1 || lower.indexOf('format=m3u8') !== -1 || lower.indexOf('/hls/') !== -1);
    var tk = sealToken_(referer ? { u: parsed.href, r: referer } : { u: parsed.href });

    channels.push({
      id: (pendingMeta.tvgId || pendingMeta.chno || channels.length) + '-' + channels.length,
      name: pendingMeta.name,
      logo: safeLogo,
      tvgId: pendingMeta.tvgId,
      chno: pendingMeta.chno,
      country: pendingMeta.country,
      groupTitle: pendingMeta.groupTitle,
      geoBlocked: pendingMeta.geoBlocked,
      url: parsed.href,
      proxyUrl: tk ? '/api/iptv/hls?tk=' + encodeURIComponent(tk) : '',
      preferProxy: preferProxy,
      format: isDash ? 'dash' : isHls ? 'hls' : 'stream'
    });
    pendingMeta = null;
  }

  return { channels: channels, unavailableCount: unavailableCount };
}

function handleIptvChannels_(query) {
  var rawCountry = String(query.country || 'japan').trim().toLowerCase();
  if (!/^[a-z0-9_]{2,40}$/.test(rawCountry)) {
    return jsonRes_(400, { ok: false, error: '有効な国コードを指定してください' });
  }
  var force = query.refresh === '1';
  var cacheKey = 'iptv_pl_' + rawCountry;
  if (!force) {
    var cached = cacheGetChunked_(cacheKey);
    if (cached) {
      try {
        var parsedCache = JSON.parse(cached);
        return jsonRes_(200, {
          ok: true,
          country: rawCountry,
          meta: formatIptvCountryEntry_(rawCountry),
          channels: parsedCache.channels,
          unavailableCount: parsedCache.unavailableCount,
          cached: true
        });
      } catch (e) {}
    }
  }

  var playlistUrl = IPTV_RAW_BASE_URL + '/playlist_' + rawCountry + '.m3u8';
  var resp = UrlFetchApp.fetch(playlistUrl, {
    method: 'get',
    headers: { 'User-Agent': 'kaito-iptv-viewer/1.0' },
    muteHttpExceptions: true
  });
  var code = resp.getResponseCode();
  if (code !== 200) {
    return jsonRes_(code === 404 ? 404 : 502, {
      ok: false,
      error: code === 404 ? '指定された国のプレイリストが見つかりません' : 'プレイリストの取得に失敗しました (HTTP ' + code + ')'
    });
  }
  var parsed = parseIptvM3u_(resp.getContentText('UTF-8'));
  cachePutChunked_(cacheKey, JSON.stringify(parsed), 3600);
  return jsonRes_(200, {
    ok: true,
    country: rawCountry,
    meta: formatIptvCountryEntry_(rawCountry),
    channels: parsed.channels,
    unavailableCount: parsed.unavailableCount,
    cached: false
  });
}

function handleIptvHls_(query, reqHeaders) {
  var rawTk = String(query.tk || '').trim();
  var payload = unsealToken_(rawTk);
  if (!payload || typeof payload.u !== 'string') {
    return jsonRes_(400, { error: 'Invalid stream token' });
  }
  var targetUrl = payload.u;
  var derivedReferer = typeof payload.r === 'string' ? payload.r : '';
  if (!derivedReferer) {
    var tp = parseUrlParts_(targetUrl);
    if (tp && (tp.host === 'mov3.co' || tp.host.slice(-8) === '.mov3.co')) {
      derivedReferer = 'https://mov3.co/';
    }
  }

  var cache = CacheService.getScriptCache();
  var urlLower = targetUrl.toLowerCase().split('?')[0];
  var maybePlaylist =
    urlLower.slice(-5) === '.m3u8' ||
    urlLower.indexOf('.m3u8(') !== -1 ||
    (urlLower.indexOf('manifest(') !== -1 && urlLower.indexOf('m3u8') !== -1);
  var m3uCacheKey = maybePlaylist ? 'hls_m3u_' + hashKey_(targetUrl + '|' + derivedReferer) : '';
  if (m3uCacheKey) {
    var cachedM3u = cache.get(m3uCacheKey);
    if (cachedM3u) {
      return textRes_(200, cachedM3u, 'application/vnd.apple.mpegurl', { 'Cache-Control': 'no-cache' });
    }
  }

  var headers = { 'User-Agent': NICO_UA };
  if (derivedReferer) {
    headers['Referer'] = derivedReferer;
    var rp = parseUrlParts_(derivedReferer);
    if (rp) headers['Origin'] = rp.origin;
  }
  var rangeHdr = getHeaderCaseInsensitive_(reqHeaders, 'range');
  if (rangeHdr) headers['Range'] = rangeHdr;

  var resInfo = fetchWithRedirects_(targetUrl, { method: 'get', headers: headers }, 5);
  var resp = resInfo.resp;
  var finalUrl = resInfo.finalUrl;
  var status = resp.getResponseCode();

  if (status === 403 && !headers['Referer']) {
    var fp = parseUrlParts_(finalUrl);
    if (fp) {
      var retryHdrs = { 'User-Agent': NICO_UA, 'Referer': fp.origin + '/', 'Origin': fp.origin };
      var retryInfo = fetchWithRedirects_(finalUrl, { method: 'get', headers: retryHdrs }, 5);
      if (retryInfo.resp.getResponseCode() >= 200 && retryInfo.resp.getResponseCode() < 300) {
        resp = retryInfo.resp;
        finalUrl = retryInfo.finalUrl;
        status = resp.getResponseCode();
        derivedReferer = fp.origin + '/';
      }
    }
  }

  var respHdrs = resp.getHeaders() || {};
  var ct = String(getHeaderCaseInsensitive_(respHdrs, 'content-type') || '').toLowerCase();
  var urlPath = finalUrl.toLowerCase().split('?')[0];
  var looksLikeM3u8 =
    ct.indexOf('mpegurl') !== -1 ||
    ct.indexOf('m3u8') !== -1 ||
    urlPath.slice(-5) === '.m3u8' ||
    urlPath.indexOf('.m3u8(') !== -1 ||
    (urlPath.indexOf('manifest(') !== -1 && urlPath.indexOf('m3u8') !== -1);

  if (status >= 200 && status < 300 && looksLikeM3u8) {
    var text = resp.getContentText('UTF-8');
    if (text.trim().indexOf('#EXTM3U') === 0) {
      var isMaster = text.indexOf('#EXT-X-STREAM-INF') !== -1;
      var wrapUri = function(uri) {
        var abs = resolveUrl_(finalUrl, uri);
        if (!/^https?:\/\//i.test(abs)) return uri;
        var tk = sealToken_(derivedReferer ? { u: abs, r: derivedReferer } : { u: abs });
        return tk ? '/api/iptv/hls?tk=' + encodeURIComponent(tk) : uri;
      };
      var rewritten = text.replace(/(URI=")([^"]+)(")/g, function(_m, p1, uri, p3) {
        return p1 + wrapUri(uri) + p3;
      });
      var outLines = rewritten.split(/\r?\n/);
      for (var i = 0; i < outLines.length; i++) {
        var trimmed = outLines[i].trim();
        if (trimmed && trimmed.charAt(0) !== '#') {
          outLines[i] = wrapUri(trimmed);
        }
      }
      var finalPlaylist = outLines.join('\n');
      if (m3uCacheKey && finalPlaylist.length < 95000) {
        // Master playlists rarely change (cache 60s); live media playlists change frequently (cache 3s)
        try { cache.put(m3uCacheKey, finalPlaylist, isMaster ? 60 : 3); } catch (e) {}
      }
      return textRes_(200, finalPlaylist, 'application/vnd.apple.mpegurl', { 'Cache-Control': 'no-cache' });
    }
    return textRes_(status, text, getHeaderCaseInsensitive_(respHdrs, 'content-type') || 'text/plain');
  }

  var outCt = getHeaderCaseInsensitive_(respHdrs, 'content-type') || '';
  if (!outCt || outCt.indexOf('octet-stream') !== -1) {
    if (/\.ts(\(|$)/i.test(urlPath)) outCt = 'video/mp2t';
    else if (/\.m4s(\(|$)/i.test(urlPath)) outCt = 'video/iso.segment';
    else if (/\.aac(\(|$)/i.test(urlPath)) outCt = 'audio/aac';
  }
  return bytesRes_(status, resp.getContent(), outCt || 'application/octet-stream', { 'Cache-Control': 'no-store' });
}

/* ---------- Niconico Handlers (shared v3_guest + aggressive CacheService) ---------- */

function mapSnapshotItemToVideo_(item) {
  var id = String(item.contentId || '');
  var thumb = item.thumbnailUrl || ('https://nicovideo.cdn.nimg.jp/thumbnails/' + id.replace(/\D/g, '') + '/' + id.replace(/\D/g, ''));
  return {
    id: id,
    nicoId: id,
    title: String(item.title || id),
    channel: 'ニコニコ動画',
    channelAvatar: 'https://img.nicoprofile.nimg.jp/usericon/defaults/blank.jpg',
    thumbnail: thumb,
    duration: formatSecToDuration_(Number(item.lengthSeconds || 0)),
    views: Number(item.viewCounter || 0),
    commentCount: Number(item.commentCounter || 0),
    mylistCount: Number(item.mylistCounter || 0),
    likeCount: Number(item.likeCounter || 0),
    url: 'https://www.nicovideo.jp/watch/' + id,
    platform: 'niconico',
    category: String(item.genre || item.categoryTags || '総合'),
    description: stripHtmlTags_(item.description || ''),
    uploadedAt: item.startTime ? String(item.startTime).slice(0, 10).replace(/-/g, '/') : ''
  };
}

function mapNvapiEssentialToVideo_(item) {
  var id = String(item.id || '');
  var owner = item.owner || {};
  var thumbObj = item.thumbnail || {};
  var thumb = thumbObj.listingUrl || thumbObj.largeUrl || thumbObj.middleUrl || thumbObj.url ||
    ('https://nicovideo.cdn.nimg.jp/thumbnails/' + id.replace(/\D/g, '') + '/' + id.replace(/\D/g, ''));
  var count = item.count || {};
  return {
    id: id,
    nicoId: id,
    title: String(item.title || id),
    channel: String(owner.name || 'ニコニコ動画'),
    userId: owner.ownerType === 'user' && owner.id ? String(owner.id) : undefined,
    channelId: owner.ownerType === 'channel' && owner.id ? String(owner.id) : undefined,
    channelAvatar: owner.iconUrl || 'https://img.nicoprofile.nimg.jp/usericon/defaults/blank.jpg',
    thumbnail: thumb,
    duration: formatSecToDuration_(Number(item.duration || 0)),
    views: Number(count.view || 0),
    commentCount: Number(count.comment || 0),
    mylistCount: Number(count.mylist || 0),
    likeCount: Number(count.like || 0),
    url: 'https://www.nicovideo.jp/watch/' + id,
    platform: 'niconico',
    category: '総合',
    description: stripHtmlTags_(item.shortDescription || ''),
    uploadedAt: item.registeredAt ? String(item.registeredAt).slice(0, 10).replace(/-/g, '/') : ''
  };
}

function searchNicoSnapshot_(q, sort, order, page, limit, genre) {
  var offset = (page - 1) * limit;
  var sortPrefix = order === 'a' ? '+' : '-';
  var sortFieldMap = { v: 'viewCounter', f: 'startTime', r: 'commentCounter', m: 'mylistCounter', l: 'likeCounter' };
  var sortField = sortFieldMap[sort] || 'viewCounter';
  var url = 'https://snapshot.search.nicovideo.jp/api/v2/snapshot/video/contents/search' +
    '?q=' + encodeURIComponent(q || '') +
    '&targets=title,description,tags' +
    '&fields=contentId,title,description,viewCounter,mylistCounter,likeCounter,lengthSeconds,thumbnailUrl,startTime,commentCounter,genre,categoryTags' +
    '&_sort=' + encodeURIComponent(sortPrefix + sortField) +
    '&_offset=' + offset +
    '&_limit=' + limit +
    '&_context=kaito-tube';
  if (genre && genre !== 'all') {
    url += '&' + encodeURIComponent('filters[genre][0]') + '=' + encodeURIComponent(genre);
  }
  var resp = UrlFetchApp.fetch(url, { method: 'get', headers: { 'User-Agent': NICO_UA }, muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return { items: [], total: 0, hasNext: false };
  var json = JSON.parse(resp.getContentText('UTF-8'));
  var raw = Array.isArray(json.data) ? json.data : [];
  var total = Number((json.meta && json.meta.totalCount) || raw.length);
  return {
    items: raw.map(mapSnapshotItemToVideo_),
    total: total,
    hasNext: offset + raw.length < total
  };
}

// Shared cache between handleNicoVideo_ and handleNicoComments_ (halves watch/v3_guest calls)
function fetchNicoWatchV3_(id) {
  var safeId = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) return null;
  var cache = CacheService.getScriptCache();
  var cacheKey = 'nico_v3_' + safeId;
  var cached = cache.get(cacheKey);
  if (cached) {
    try { return JSON.parse(cached); } catch (e) {}
  }
  var url = 'https://www.nicovideo.jp/api/watch/v3_guest/' + encodeURIComponent(safeId) +
    '?actionTrackId=kaito_' + Date.now();
  var resp = UrlFetchApp.fetch(url, { method: 'get', headers: NICO_API_HEADERS, muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return null;
  var json = JSON.parse(resp.getContentText('UTF-8'));
  var d = (json && json.data) ? json.data : null;
  if (!d) return null;

  var trimmed = {
    video: d.video ? {
      title: d.video.title,
      description: d.video.description,
      duration: d.video.duration,
      registeredAt: d.video.registeredAt,
      thumbnail: d.video.thumbnail,
      count: d.video.count
    } : null,
    owner: d.owner || null,
    channel: d.channel || null,
    genre: d.genre || null,
    tag: d.tag || null,
    series: d.series || null,
    comment: (d.comment && d.comment.nvComment) ? { nvComment: d.comment.nvComment } : null
  };
  var s = JSON.stringify(trimmed);
  if (s.length < 95000) {
    try { cache.put(cacheKey, s, 300); } catch (e) {}
  }
  return trimmed;
}

function handleNicoSearch_(query) {
  var q = String(query.q || '').trim();
  var sort = String(query.sort || 'v').trim();
  var order = String(query.order || 'd').trim();
  var page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  var cacheKey = 'nico_s_' + hashKey_(q + '|' + sort + '|' + order + '|' + page);
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  try {
    var snap = searchNicoSnapshot_(q, sort, order, page, 20, '');
    if (snap.items.length > 0) {
      var outSnap = { success: true, items: snap.items, total: snap.total, hasNext: snap.hasNext };
      cachePutChunked_(cacheKey, JSON.stringify(outSnap), 300);
      return jsonRes_(200, outSnap);
    }
  } catch (e) {}

  if (q) {
    try {
      var sortKeyMap = { v: 'viewCount', f: 'registeredAt', r: 'commentCount', m: 'mylistCount', l: 'likeCount' };
      var nvUrl = 'https://nvapi.nicovideo.jp/v2/search/video?keyword=' + encodeURIComponent(q) +
        '&sortKey=' + (sortKeyMap[sort] || 'viewCount') +
        '&sortOrder=' + (order === 'a' ? 'asc' : 'desc') +
        '&pageSize=20&page=' + page;
      var nvResp = UrlFetchApp.fetch(nvUrl, { method: 'get', headers: NICO_API_HEADERS, muteHttpExceptions: true });
      if (nvResp.getResponseCode() === 200) {
        var nvJson = JSON.parse(nvResp.getContentText('UTF-8'));
        var items = ((nvJson.data && nvJson.data.items) || []).map(mapNvapiEssentialToVideo_);
        var outNv = {
          success: true,
          items: items,
          total: Number((nvJson.data && nvJson.data.totalCount) || items.length),
          hasNext: Boolean(nvJson.data && nvJson.data.hasNext)
        };
        cachePutChunked_(cacheKey, JSON.stringify(outNv), 300);
        return jsonRes_(200, outNv);
      }
    } catch (e) {}
  }
  return jsonRes_(200, { success: true, items: [], total: 0, hasNext: false });
}

function handleNicoRanking_(query) {
  var genre = String(query.genre || 'all').trim();
  var term = String(query.term || '24h').trim();
  var validTerms = { hour: 1, '24h': 1, week: 1, month: 1, total: 1 };
  if (!validTerms[term]) term = '24h';
  var page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  var limit = Math.min(100, Math.max(12, parseInt(query.limit || '60', 10) || 60));

  var cacheKey = 'nico_rk_' + hashKey_(genre + '|' + term + '|' + page + '|' + limit);
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  var nvGenreMap = { all: 'all', game: 'game', anime: 'anime', music_sound: 'music_sound', entertainment: 'entertainment', dance: 'dance' };
  if (nvGenreMap[genre]) {
    try {
      var resp = UrlFetchApp.fetch(
        'https://nvapi.nicovideo.jp/v1/ranking/genre/' + encodeURIComponent(nvGenreMap[genre]) + '?term=' + encodeURIComponent(term),
        { method: 'get', headers: NICO_API_HEADERS, muteHttpExceptions: true }
      );
      if (resp.getResponseCode() === 200) {
        var json = JSON.parse(resp.getContentText('UTF-8'));
        var allRaw = (json.data && Array.isArray(json.data.items)) ? json.data.items : [];
        var offset = (page - 1) * limit;
        var items = allRaw.slice(offset, offset + limit).map(mapNvapiEssentialToVideo_);
        if (items.length > 0 || page > 1) {
          var outNv = {
            success: true, items: items, total: allRaw.length,
            hasMore: offset + items.length < allRaw.length,
            source: 'nvapi', term: term, page: page
          };
          cachePutChunked_(cacheKey, JSON.stringify(outNv), 900);
          return jsonRes_(200, outNv);
        }
      }
    } catch (e) {}
  }

  try {
    var snap = searchNicoSnapshot_('', 'v', 'd', page, Math.min(50, limit), genre);
    var outSnap = {
      success: true, items: snap.items, total: snap.total,
      hasMore: snap.hasNext, source: 'snapshot', term: term, page: page
    };
    cachePutChunked_(cacheKey, JSON.stringify(outSnap), 900);
    return jsonRes_(200, outSnap);
  } catch (e) {
    return jsonRes_(200, { success: true, items: [], total: 0, hasMore: false });
  }
}

function handleNicoVideo_(rawId) {
  var id = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!id) return jsonRes_(400, { success: false, error: '動画IDが不正です' });

  var cacheKey = 'nico_vid_' + id;
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  try {
    var d = fetchNicoWatchV3_(id);
    if (d && d.video) {
      var v = d.video;
      var owner = d.owner;
      var ch = d.channel;
      var isChannel = Boolean(ch && !owner);
      var ownerId = (owner && owner.id) ? String(owner.id) : (ch && ch.id) ? String(ch.id) : '';
      var tn = v.thumbnail || {};
      var thumb = tn.ogp || tn.player || tn.largeUrl || tn.url ||
        ('https://nicovideo.cdn.nimg.jp/thumbnails/' + id.replace(/\D/g, '') + '/' + id.replace(/\D/g, ''));
      var tags = (d.tag && Array.isArray(d.tag.items))
        ? d.tag.items.map(function(t) { return { name: String(t.name), isLocked: Boolean(t.isLocked) }; })
        : [];
      var outObj = {
        success: true,
        source: 'v3_guest',
        video: {
          id: id,
          nicoId: id,
          title: String(v.title || ('動画 ' + id)),
          channel: String((owner && owner.nickname) || (ch && ch.name) || 'ニコニコ動画'),
          userId: !isChannel && ownerId ? ownerId : undefined,
          channelId: isChannel && ownerId ? ownerId : undefined,
          channel_url: ownerId ? (isChannel ? 'https://ch.nicovideo.jp/' + ownerId : 'https://www.nicovideo.jp/user/' + ownerId) : '',
          channelAvatar: (owner && owner.iconUrl) || (ch && ch.thumbnail && ch.thumbnail.url) || 'https://img.nicoprofile.nimg.jp/usericon/defaults/blank.jpg',
          thumbnail: thumb,
          duration: formatSecToDuration_(Number(v.duration || 0)),
          views: Number((v.count && v.count.view) || 0),
          commentCount: Number((v.count && v.count.comment) || 0),
          mylistCount: Number((v.count && v.count.mylist) || 0),
          likeCount: Number((v.count && v.count.like) || 0),
          url: 'https://www.nicovideo.jp/watch/' + id,
          platform: 'niconico',
          category: String((d.genre && d.genre.label) || '総合'),
          description: stripHtmlTags_(v.description || ''),
          uploadedAt: v.registeredAt ? String(v.registeredAt).slice(0, 10).replace(/-/g, '/') : '2026/01/01',
          tags: tags,
          series: d.series ? { id: Number(d.series.id), title: String(d.series.title) } : null,
          subscribers: 0
        }
      };
      cachePutChunked_(cacheKey, JSON.stringify(outObj), 600);
      return jsonRes_(200, outObj);
    }
  } catch (e) {}

  try {
    var xmlResp = UrlFetchApp.fetch('https://ext.nicovideo.jp/api/getthumbinfo/' + encodeURIComponent(id), {
      method: 'get', muteHttpExceptions: true
    });
    if (xmlResp.getResponseCode() === 200) {
      var xml = xmlResp.getContentText('UTF-8');
      if (xml.indexOf('<nicovideo_thumb_response status="ok">') !== -1) {
        var userId = extractXmlTag_(xml, 'user_id');
        var outXml = {
          success: true,
          source: 'getthumbinfo',
          video: {
            id: id,
            nicoId: id,
            title: extractXmlTag_(xml, 'title') || ('動画 ' + id),
            channel: extractXmlTag_(xml, 'user_nickname') || extractXmlTag_(xml, 'ch_name') || 'ニコニコ動画',
            userId: userId || undefined,
            channel_url: userId ? 'https://www.nicovideo.jp/user/' + userId : '',
            channelAvatar: extractXmlTag_(xml, 'user_icon_url') || 'https://img.nicoprofile.nimg.jp/usericon/defaults/blank.jpg',
            thumbnail: extractXmlTag_(xml, 'thumbnail_url'),
            duration: extractXmlTag_(xml, 'length') || '04:00',
            views: parseInt(extractXmlTag_(xml, 'view_counter') || '0', 10),
            commentCount: parseInt(extractXmlTag_(xml, 'comment_num') || '0', 10),
            mylistCount: parseInt(extractXmlTag_(xml, 'mylist_counter') || '0', 10),
            likeCount: 0,
            url: 'https://www.nicovideo.jp/watch/' + id,
            platform: 'niconico',
            category: '総合',
            description: extractXmlTag_(xml, 'description'),
            uploadedAt: extractXmlTag_(xml, 'first_retrieve').slice(0, 10).replace(/-/g, '/') || '2026/01/01',
            tags: [],
            subscribers: 0
          }
        };
        cachePutChunked_(cacheKey, JSON.stringify(outXml), 600);
        return jsonRes_(200, outXml);
      }
    }
  } catch (e) {}
  return jsonRes_(404, { success: false, error: '動画情報を取得できませんでした' });
}

function handleNicoComments_(rawId) {
  var id = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!id) return jsonRes_(200, { success: true, source: 'nvcomment', count: 0, comments: [] });

  var cacheKey = 'nico_cmt_' + id;
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  try {
    var d = fetchNicoWatchV3_(id);
    var nvc = d && d.comment && d.comment.nvComment;
    if (nvc && nvc.server && nvc.threadKey && nvc.params) {
      var resp = UrlFetchApp.fetch(nvc.server + '/v1/threads', {
        method: 'post',
        headers: NICO_API_HEADERS,
        contentType: 'application/json',
        payload: JSON.stringify({ params: nvc.params, threadKey: nvc.threadKey, additionals: {} }),
        muteHttpExceptions: true
      });
      if (resp.getResponseCode() === 200) {
        var json = JSON.parse(resp.getContentText('UTF-8'));
        var threads = (json.data && Array.isArray(json.data.threads)) ? json.data.threads : [];
        var comments = [];
        for (var i = 0; i < threads.length; i++) {
          var th = threads[i];
          var fork = String((th && th.fork) || 'main');
          var arr = Array.isArray(th && th.comments) ? th.comments : [];
          for (var j = 0; j < arr.length; j++) {
            var c = arr[j];
            if (!c || !c.body) continue;
            if (typeof c.score === 'number' && c.score <= -10000) continue;
            comments.push({
              id: String(c.id || (c.vposMs + '-' + c.body)),
              text: String(c.body),
              timeMs: Number(c.vposMs || 0),
              commands: Array.isArray(c.commands) ? c.commands : [],
              color: '#ffffff',
              position: 'naka',
              size: 'medium',
              postedAt: c.postedAt || '',
              score: Number(c.score || 0),
              nicoruCount: Number(c.nicoruCount || 0),
              fork: fork
            });
          }
        }
        comments.sort(function(a, b) { return a.timeMs - b.timeMs; });
        var outObj = { success: true, source: 'nvcomment', count: comments.length, comments: comments.slice(0, 800) };
        cachePutChunked_(cacheKey, JSON.stringify(outObj), 300);
        return jsonRes_(200, outObj);
      }
    }
  } catch (e) {}
  return jsonRes_(200, { success: true, source: 'nvcomment', count: 0, comments: [] });
}

function handleNicoRelated_(rawId) {
  var id = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  var cacheKey = 'nico_rel_' + id;
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  try {
    var resp = UrlFetchApp.fetch(
      'https://nvapi.nicovideo.jp/v1/recommend?recipeId=video_watch_recommendation&v=' + encodeURIComponent(id) + '&site=nicovideo',
      { method: 'get', headers: NICO_API_HEADERS, muteHttpExceptions: true }
    );
    if (resp.getResponseCode() === 200) {
      var json = JSON.parse(resp.getContentText('UTF-8'));
      var raw = (json.data && Array.isArray(json.data.items)) ? json.data.items : [];
      var items = [];
      for (var i = 0; i < raw.length; i++) {
        if (raw[i] && raw[i].content) items.push(mapNvapiEssentialToVideo_(raw[i].content));
      }
      var outObj = { success: true, items: items };
      cachePutChunked_(cacheKey, JSON.stringify(outObj), 600);
      return jsonRes_(200, outObj);
    }
  } catch (e) {}
  return jsonRes_(200, { success: true, items: [] });
}

function handleNicoLiveSearch_(query) {
  var q = String(query.q || '').trim();
  var cacheKey = 'nico_live_' + hashKey_(q);
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  try {
    var url = 'https://snapshot.search.nicovideo.jp/api/v2/snapshot/live/contents/search' +
      '?q=' + encodeURIComponent(q) +
      '&targets=title,description,tags' +
      '&fields=contentId,title,description,viewCounter,commentCounter,startTime,liveStatus,thumbnailUrl' +
      '&_sort=-viewCounter&_offset=0&_limit=20&_context=kaito-tube';
    var resp = UrlFetchApp.fetch(url, { method: 'get', headers: { 'User-Agent': NICO_UA }, muteHttpExceptions: true });
    if (resp.getResponseCode() === 200) {
      var json = JSON.parse(resp.getContentText('UTF-8'));
      var outObj = { success: true, items: Array.isArray(json.data) ? json.data : [] };
      cachePutChunked_(cacheKey, JSON.stringify(outObj), 60);
      return jsonRes_(200, outObj);
    }
  } catch (e) {}
  return jsonRes_(200, { success: true, items: [] });
}

function handleNicoDic_(word) {
  try {
    var decoded = decodeURIComponent(word || '');
    var cacheKey = 'nico_dic_' + hashKey_(decoded);
    var cached = cacheGetChunked_(cacheKey);
    if (cached) return jsonRes_(200, JSON.parse(cached));

    var url = 'https://dic.nicovideo.jp/a/' + encodeURIComponent(decoded);
    var resp = UrlFetchApp.fetch(url, { method: 'get', headers: { 'User-Agent': NICO_UA }, muteHttpExceptions: true });
    if (resp.getResponseCode() !== 200) {
      return jsonRes_(404, { success: false, error: '記事が見つかりません' });
    }
    var html = resp.getContentText('UTF-8');
    var m = html.match(/<div[^>]+class="[^"]*article[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    var summary = stripHtmlTags_(m ? m[1] : '').slice(0, 600);
    var outObj = { success: true, word: decoded, url: url, summary: summary };
    cachePutChunked_(cacheKey, JSON.stringify(outObj), 21600);
    return jsonRes_(200, outObj);
  } catch (e) {
    return jsonRes_(502, { success: false, error: e.message });
  }
}

/* ---------- Kaito Music (YouTube Music REST + Charts + LRCLIB) ---------- */

function gmusicText_(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (typeof node.simpleText === 'string') return node.simpleText;
  if (Array.isArray(node.runs)) {
    var out = '';
    for (var i = 0; i < node.runs.length; i++) out += (node.runs[i] && node.runs[i].text) ? node.runs[i].text : '';
    return out;
  }
  return '';
}

function gmusicUpgradeThumb_(rawUrl) {
  var url = String(rawUrl || '').trim();
  if (!url) return '';
  if (/https?:\/\/(?:i\d*|img)\.ytimg\.com\/vi(?:_webp)?\/([A-Za-z0-9_-]{11})\//i.test(url)) {
    return url.replace(/\/vi(?:_webp)?\/([A-Za-z0-9_-]{11})\/[^/?#]+/i, '/vi/$1/hqdefault.jpg');
  }
  if (/(?:googleusercontent\.com|ggpht\.com)\//i.test(url)) {
    if (/=w\d+-h\d+[^/?&]*/i.test(url)) return url.replace(/=w\d+-h\d+[^/?&]*/i, '=w544-h544-l90-rj');
    if (/=s\d+[^/?&]*/i.test(url)) return url.replace(/=s\d+([^/?&]*)/i, '=s544$1');
  }
  return url;
}

function gmusicPickThumb_(thumbObj) {
  var list = (thumbObj && thumbObj.musicThumbnailRenderer && thumbObj.musicThumbnailRenderer.thumbnail && thumbObj.musicThumbnailRenderer.thumbnail.thumbnails) ||
    (thumbObj && thumbObj.thumbnails) ||
    (Array.isArray(thumbObj) ? thumbObj : []);
  if (!Array.isArray(list) || !list.length) return '';
  var best = list[list.length - 1];
  var maxW = Number((best && best.width) || 0);
  for (var i = 0; i < list.length; i++) {
    var w = Number((list[i] && list[i].width) || 0);
    if (w > maxW) { maxW = w; best = list[i]; }
  }
  return gmusicUpgradeThumb_((best && best.url) || (list[0] && list[0].url) || '');
}

function gmusicParseDurSec_(txt) {
  if (!txt) return 0;
  var p = String(txt).trim().split(':');
  if (p.length === 2) return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
  if (p.length === 3) return (parseInt(p[0], 10) || 0) * 3600 + (parseInt(p[1], 10) || 0) * 60 + (parseInt(p[2], 10) || 0);
  return 0;
}

function handleGmusicSearch_(query) {
  var q = String(query.q || '').trim();
  var type = String(query.type || 'song').toLowerCase() === 'video' ? 'video' : 'song';
  var gl = String(query.gl || 'JP').toUpperCase() === 'US' ? 'US' : 'JP';
  if (!q) return jsonRes_(200, { ok: true, items: [] });

  var cacheKey = 'gm_s_' + hashKey_(type + '|' + gl + '|' + q.toLowerCase());
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  var params = type === 'video' ? 'EgWKAQIQAWoKEAMQBBAJEAoQBQ==' : 'EgWKAQIIAWoKEAMQBBAJEAoQBQ==';
  var resp = UrlFetchApp.fetch('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', {
    method: 'post',
    contentType: 'application/json',
    headers: { 'User-Agent': NICO_UA, 'Origin': 'https://music.youtube.com', 'Referer': 'https://music.youtube.com/' },
    payload: JSON.stringify({
      context: { client: { clientName: 'WEB_REMIX', clientVersion: '1.20250101.01.00', hl: gl === 'JP' ? 'ja' : 'en', gl: gl } },
      query: q,
      params: params
    }),
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) return jsonRes_(502, { ok: false, error: '音楽検索に失敗しました' });
  var data = JSON.parse(resp.getContentText('UTF-8'));
  var tabs = (data && data.contents && data.contents.tabbedSearchResultsRenderer && data.contents.tabbedSearchResultsRenderer.tabs) || [];
  var sections = (tabs[0] && tabs[0].tabRenderer && tabs[0].tabRenderer.content && tabs[0].tabRenderer.content.sectionListRenderer && tabs[0].tabRenderer.content.sectionListRenderer.contents) || [];
  var items = [];
  var seen = {};
  for (var i = 0; i < sections.length; i++) {
    var sec = sections[i];
    var list = (sec && sec.musicShelfRenderer && sec.musicShelfRenderer.contents) || (sec && sec.musicCardShelfRenderer && sec.musicCardShelfRenderer.contents) || [];
    for (var j = 0; j < list.length; j++) {
      var r = list[j] && list[j].musicResponsiveListItemRenderer;
      if (!r) continue;
      var vid = (r.playlistItemData && r.playlistItemData.videoId) || (r.navigationEndpoint && r.navigationEndpoint.watchEndpoint && r.navigationEndpoint.watchEndpoint.videoId) || '';
      if (!vid || seen[vid] || !/^[A-Za-z0-9_-]{6,20}$/.test(vid)) continue;
      seen[vid] = true;
      var flex = Array.isArray(r.flexColumns) ? r.flexColumns : [];
      var title = gmusicText_(flex[0] && flex[0].musicResponsiveListItemFlexColumnRenderer && flex[0].musicResponsiveListItemFlexColumnRenderer.text) || vid;
      var runs = (flex[1] && flex[1].musicResponsiveListItemFlexColumnRenderer && flex[1].musicResponsiveListItemFlexColumnRenderer.text && flex[1].musicResponsiveListItemFlexColumnRenderer.text.runs) || [];
      var tokens = [];
      for (var k = 0; k < runs.length; k++) {
        var tk = String((runs[k] && runs[k].text) || '').trim();
        if (!tk || tk === '•' || tk === '·' || /^(曲|ビデオ|動画|song|songs|video|videos|ライブ|live)$/i.test(tk)) continue;
        tokens.push(tk);
      }
      var dur = gmusicText_(r.fixedColumns && r.fixedColumns[0] && r.fixedColumns[0].musicResponsiveListItemFixedColumnRenderer && r.fixedColumns[0].musicResponsiveListItemFixedColumnRenderer.text);
      if (!/^\d{1,2}:\d{2}(:\d{2})?$/.test(dur)) {
        dur = (tokens.length > 0 && /^\d{1,2}:\d{2}(:\d{2})?$/.test(tokens[tokens.length - 1])) ? tokens.pop() : '';
      }
      items.push({
        id: vid,
        title: title,
        artist: tokens[0] || 'Unknown Artist',
        album: (tokens.length >= 2 && !/^\d/.test(tokens[1])) ? tokens[1] : '',
        duration: dur,
        durationSec: gmusicParseDurSec_(dur),
        thumbnail: gmusicPickThumb_(r.thumbnail) || ('https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg')
      });
    }
  }
  var outObj = { ok: true, items: items };
  cachePutChunked_(cacheKey, JSON.stringify(outObj), 600);
  return jsonRes_(200, outObj);
}

function handleGmusicSuggestions_(query) {
  var q = String(query.q || '').trim();
  if (!q) return jsonRes_(200, { ok: true, suggestions: [] });
  var cacheKey = 'gm_sg_' + hashKey_(q.toLowerCase());
  var cached = CacheService.getScriptCache().get(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));
  var resp = UrlFetchApp.fetch('https://music.youtube.com/youtubei/v1/music/get_search_suggestions?prettyPrint=false', {
    method: 'post',
    contentType: 'application/json',
    headers: { 'User-Agent': NICO_UA, 'Origin': 'https://music.youtube.com' },
    payload: JSON.stringify({
      context: { client: { clientName: 'WEB_REMIX', clientVersion: '1.20250101.01.00', hl: 'ja', gl: 'JP' } },
      input: q
    }),
    muteHttpExceptions: true
  });
  var suggestions = [];
  if (resp.getResponseCode() === 200) {
    var data = JSON.parse(resp.getContentText('UTF-8'));
    var contents = (data && data.contents) || [];
    for (var i = 0; i < contents.length; i++) {
      var list = (contents[i] && contents[i].searchSuggestionsSectionRenderer && contents[i].searchSuggestionsSectionRenderer.contents) || [];
      for (var j = 0; j < list.length; j++) {
        var txt = gmusicText_(list[j] && list[j].searchSuggestionRenderer && list[j].searchSuggestionRenderer.suggestion);
        if (txt && suggestions.indexOf(txt) === -1) suggestions.push(txt);
      }
    }
  }
  var outObj = { ok: true, suggestions: suggestions.slice(0, 8) };
  try { CacheService.getScriptCache().put(cacheKey, JSON.stringify(outObj), 600); } catch (e) {}
  return jsonRes_(200, outObj);
}

function handleGmusicRelated_(query) {
  var id = String(query.id || '').trim();
  if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return jsonRes_(200, { ok: true, items: [] });
  var cacheKey = 'gm_rel_' + id;
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  var resp = UrlFetchApp.fetch('https://music.youtube.com/youtubei/v1/next?prettyPrint=false', {
    method: 'post',
    contentType: 'application/json',
    headers: { 'User-Agent': NICO_UA, 'Origin': 'https://music.youtube.com' },
    payload: JSON.stringify({
      context: { client: { clientName: 'WEB_REMIX', clientVersion: '1.20250101.01.00', hl: 'ja', gl: 'JP' } },
      videoId: id,
      playlistId: 'RDAMVM' + id,
      isAudioOnly: true
    }),
    muteHttpExceptions: true
  });
  var items = [];
  if (resp.getResponseCode() === 200) {
    var data = JSON.parse(resp.getContentText('UTF-8'));
    var contents = (data && data.contents && data.contents.singleColumnMusicWatchNextResultsRenderer &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs[0] &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs[0].tabRenderer &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs[0].tabRenderer.content &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs[0].tabRenderer.content.musicQueueRenderer &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs[0].tabRenderer.content.musicQueueRenderer.content &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs[0].tabRenderer.content.musicQueueRenderer.content.playlistPanelRenderer &&
      data.contents.singleColumnMusicWatchNextResultsRenderer.tabbedRenderer.watchNextTabbedResultsRenderer.tabs[0].tabRenderer.content.musicQueueRenderer.content.playlistPanelRenderer.contents) || [];
    var seen = {};
    seen[id] = true;
    for (var i = 0; i < contents.length; i++) {
      var pr = contents[i] && contents[i].playlistPanelVideoRenderer;
      var vid = pr && pr.videoId;
      if (!vid || seen[vid]) continue;
      seen[vid] = true;
      var dur = gmusicText_(pr.lengthText);
      var byRuns = (pr.shortBylineText && pr.shortBylineText.runs) || [];
      items.push({
        id: vid,
        title: gmusicText_(pr.title) || vid,
        artist: (byRuns[0] && byRuns[0].text) || 'Unknown Artist',
        album: '',
        duration: dur,
        durationSec: gmusicParseDurSec_(dur),
        thumbnail: gmusicPickThumb_(pr.thumbnail) || ('https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg')
      });
      if (items.length >= 20) break;
    }
  }
  var outObj = { ok: true, items: items };
  cachePutChunked_(cacheKey, JSON.stringify(outObj), 900);
  return jsonRes_(200, outObj);
}

function handleGmusicCharts_(query) {
  var country = String(query.country || 'jp').toLowerCase() === 'us' ? 'us' : 'jp';
  var cacheKey = 'gm_ch_' + country;
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  var resp = UrlFetchApp.fetch('https://itunes.apple.com/' + country + '/rss/topsongs/limit=30/json', {
    method: 'get',
    headers: { 'User-Agent': NICO_UA },
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) return jsonRes_(502, { ok: false, error: 'チャート取得に失敗しました' });
  var data = JSON.parse(resp.getContentText('UTF-8'));
  var entries = (data && data.feed && Array.isArray(data.feed.entry)) ? data.feed.entry : [];
  var items = [];
  for (var i = 0; i < entries.length; i++) {
    var e = entries[i];
    var imgs = Array.isArray(e && e['im:image']) ? e['im:image'] : [];
    var rawArt = String((imgs.length ? imgs[imgs.length - 1].label : '') || '');
    items.push({
      rank: i + 1,
      chartId: String((e && e.id && e.id.attributes && e.id.attributes['im:id']) || i),
      title: String((e && e['im:name'] && e['im:name'].label) || ''),
      artist: String((e && e['im:artist'] && e['im:artist'].label) || ''),
      album: String((e && e['im:collection'] && e['im:collection']['im:name'] && e['im:collection']['im:name'].label) || ''),
      genre: String((e && e.category && e.category.attributes && e.category.attributes.label) || ''),
      thumbnail: rawArt.replace(/\/\d+x\d+bb\./, '/400x400bb.')
    });
  }
  var outObj = { ok: true, items: items };
  cachePutChunked_(cacheKey, JSON.stringify(outObj), 3600);
  return jsonRes_(200, outObj);
}

function handleGmusicLyrics_(query) {
  var title = String(query.title || '').trim();
  var artist = String(query.artist || '').trim();
  var duration = Number(query.duration || 0);
  if (!title) return jsonRes_(200, { ok: true, syncedLyrics: '', plainLyrics: '' });

  var cleanTitle = title.replace(/\s*[\(\[【（](?:official|mv|music video|lyric|audio|feat\.?|ft\.?|cover|live|ver\.?)[^)\]}】）]*[\)\]】）]/gi, '').trim();
  var cacheKey = 'gm_ly_' + hashKey_(cleanTitle.toLowerCase() + '|' + artist.toLowerCase());
  var cached = cacheGetChunked_(cacheKey);
  if (cached) return jsonRes_(200, JSON.parse(cached));

  var url = 'https://lrclib.net/api/get?track_name=' + encodeURIComponent(cleanTitle || title);
  if (artist) url += '&artist_name=' + encodeURIComponent(artist);
  if (duration > 0) url += '&duration=' + encodeURIComponent(String(Math.round(duration)));
  var best = null;
  var r1 = UrlFetchApp.fetch(url, { method: 'get', headers: { 'User-Agent': 'kaito-music/1.0' }, muteHttpExceptions: true });
  if (r1.getResponseCode() === 200) best = JSON.parse(r1.getContentText('UTF-8'));
  if (!best || (!best.syncedLyrics && !best.plainLyrics)) {
    var sq = (cleanTitle || title) + (artist ? ' ' + artist : '');
    var r2 = UrlFetchApp.fetch('https://lrclib.net/api/search?q=' + encodeURIComponent(sq), {
      method: 'get', headers: { 'User-Agent': 'kaito-music/1.0' }, muteHttpExceptions: true
    });
    if (r2.getResponseCode() === 200) {
      var list = JSON.parse(r2.getContentText('UTF-8'));
      if (Array.isArray(list) && list.length > 0) {
        for (var i = 0; i < list.length; i++) {
          if (list[i] && list[i].syncedLyrics) { best = list[i]; break; }
        }
        if (!best) {
          for (var j = 0; j < list.length; j++) {
            if (list[j] && list[j].plainLyrics) { best = list[j]; break; }
          }
        }
        if (!best) best = list[0];
      }
    }
  }
  var outObj = {
    ok: true,
    syncedLyrics: String((best && best.syncedLyrics) || ''),
    plainLyrics: String((best && best.plainLyrics) || ''),
    trackName: String((best && best.trackName) || title),
    artistName: String((best && best.artistName) || artist)
  };
  cachePutChunked_(cacheKey, JSON.stringify(outObj), 21600);
  return jsonRes_(200, outObj);
}

/* ---------- Main Router (called by google.script.run) ---------- */

function apiRequest(reqUrl, method, headers, body) {
  try {
    var raw = String(reqUrl || '');
    var qIdx = raw.indexOf('?');
    var pathname = qIdx >= 0 ? raw.slice(0, qIdx) : raw;
    var query = qIdx >= 0 ? parseQuery_(raw.slice(qIdx + 1)) : {};

    if (pathname === '/api/health') {
      return jsonRes_(200, { ok: true, status: 'ok', runtime: 'gas' });
    }
    if (pathname === '/api/thumb-base64' || pathname === '/api/nico-base64') {
      return handleThumb_(query.url || '', true);
    }
    if (pathname === '/api/thumb') {
      return handleThumb_(query.url || '', false);
    }
    if (pathname === '/api/iptv/countries') {
      return handleIptvCountries_();
    }
    if (pathname === '/api/iptv/sign' && String(method || '').toUpperCase() === 'POST') {
      return handleIptvSign_(body);
    }
    if (pathname === '/api/iptv/channels') {
      return handleIptvChannels_(query);
    }
    if (pathname === '/api/iptv/hls') {
      return handleIptvHls_(query, headers || {});
    }
    if (pathname === '/api/gmusic/search') {
      return handleGmusicSearch_(query);
    }
    if (pathname === '/api/gmusic/suggestions') {
      return handleGmusicSuggestions_(query);
    }
    if (pathname === '/api/gmusic/related') {
      return handleGmusicRelated_(query);
    }
    if (pathname === '/api/gmusic/charts') {
      return handleGmusicCharts_(query);
    }
    if (pathname === '/api/gmusic/lyrics') {
      return handleGmusicLyrics_(query);
    }
    if (pathname === '/api/nico/search' || pathname === '/api/search' || pathname === '/api/recommend') {
      return handleNicoSearch_(query);
    }
    if (pathname === '/api/nico/ranking') {
      return handleNicoRanking_(query);
    }
    var mVideo = pathname.match(/^\/api\/nico\/video\/([^\/]+)$/);
    if (mVideo) return handleNicoVideo_(mVideo[1]);

    var mComments = pathname.match(/^\/api\/nico\/comments\/([^\/]+)$/);
    if (mComments) return handleNicoComments_(mComments[1]);

    var mRelated = pathname.match(/^\/api\/nico\/related\/([^\/]+)$/);
    if (mRelated) return handleNicoRelated_(mRelated[1]);

    if (pathname === '/api/nico/live' || pathname === '/api/nico/live/search') {
      return handleNicoLiveSearch_(query);
    }
    var mDic = pathname.match(/^\/api\/nico\/dic\/(.+)$/);
    if (mDic) return handleNicoDic_(mDic[1]);

    if (pathname === '/api/nico/hls/proxy' || pathname === '/api/nico/hls/segment') {
      return jsonRes_(501, { ok: false, success: false, error: 'この機能はGAS版では非対応です' });
    }

    return jsonRes_(501, { ok: false, success: false, error: 'この機能はGAS版では非対応です' });
  } catch (err) {
    return jsonRes_(502, {
      ok: false,
      success: false,
      error: (err && err.message) ? String(err.message) : 'GASバックエンドエラー'
    });
  }
}
