// Free Player JS 源 · 维基共享资源（Wikimedia Commons）
const API = 'https://commons.wikimedia.org/w/api.php';

function pick(em, key) {
  return em[key] ? String(em[key].value || '').replace(/<[^>]+>/g, '').trim() : '';
}

async function search(keyword, page = 1) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', origin: '*',
    generator: 'search',
    gsrsearch: 'filetype:video ' + (keyword || 'documentary'),
    gsrnamespace: '6', gsrlimit: '20', gsroffset: String((page - 1) * 20),
    prop: 'imageinfo', iiprop: 'url|size|extmetadata'
  });
  const res = await fetch(API + '?' + params.toString());
  const json = await res.json();
  const pages = (json.query && json.query.pages) || {};
  return Object.keys(pages).map(function (k) {
    const p = pages[k];
    const info = (p.imageinfo && p.imageinfo[0]) || {};
    const em = info.extmetadata || {};
    return {
      id: p.title,
      title: String(p.title || '').replace(/^File:/, ''),
      year: pick(em, 'DateTimeOriginal').slice(0, 4),
      cover: info.thumburl || '',
      desc: pick(em, 'ImageDescription').slice(0, 180)
    };
  }).filter(function (x) { return x.id; });
}

async function getDetail(id) {
  const params = new URLSearchParams({ action: 'query', format: 'json', origin: '*', titles: id, prop: 'imageinfo', iiprop: 'url|size|extmetadata' });
  const res = await fetch(API + '?' + params.toString());
  const json = await res.json();
  const pages = (json.query && json.query.pages) || {};
  const p = pages[Object.keys(pages)[0]] || {};
  const info = (p.imageinfo && p.imageinfo[0]) || {};
  const em = info.extmetadata || {};
  return {
    id: id,
    title: String(p.title || '').replace(/^File:/, ''),
    year: pick(em, 'DateTimeOriginal').slice(0, 4),
    cover: info.thumburl || '',
    desc: pick(em, 'ImageDescription').slice(0, 300) + ' | ' + pick(em, 'LicenseShortName'),
    episodes: [{ name: 'Main', url: info.url || '' }]
  };
}

async function getPlayUrl(id, episode) {
  return String(episode || '');
}

module.exports = { name: 'CommonsVideo', version: '1.0.0', search: search, getDetail: getDetail, getPlayUrl: getPlayUrl, getMediaSource: getPlayUrl, detail: getDetail };
