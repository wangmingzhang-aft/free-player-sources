// Free Player JS 源 · 公有领域影视（Internet Archive）
const SEARCH_API = 'https://archive.org/advancedsearch.php';
const META_API = 'https://archive.org/metadata/';
const COLLECTION = '(collection:feature_films OR collection:moviesandfilms OR collection:classic_tv OR collection:opensource_movies) AND mediatype:movies';

function stripTags(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function search(keyword, page = 1) {
  const q = encodeURIComponent(COLLECTION + ' AND (' + (keyword || '*') + ')');
  const url = SEARCH_API + '?q=' + q + '&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=year&fl%5B%5D=description&fl%5B%5D=downloads&rows=20&page=' + page + '&output=json';
  const res = await fetch(url);
  const json = await res.json();
  const docs = (json.response && json.response.docs) || [];
  return docs.map(function (d) {
    const desc = stripTags(Array.isArray(d.description) ? d.description.join(' ') : d.description);
    return {
      id: d.identifier,
      title: d.title || d.identifier,
      year: String(d.year || ''),
      cover: 'https://archive.org/services/img/' + d.identifier,
      desc: desc.slice(0, 180),
      extra: { hot: d.downloads || 0 }
    };
  });
}

async function getDetail(id) {
  const res = await fetch(META_API + encodeURIComponent(id));
  const meta = await res.json();
  const files = (meta.files || []).filter(function (f) { return /\.(mp4|m4v|webm|ogv)$/i.test(f.name); });
  files.sort(function (a, b) {
    const am = /\.mp4$/i.test(a.name) ? 1 : 0;
    const bm = /\.mp4$/i.test(b.name) ? 1 : 0;
    if (am !== bm) return bm - am;
    return Number(b.size || 0) - Number(a.size || 0);
  });
  const md = meta.metadata || {};
  return {
    id: id,
    title: md.title || id,
    year: md.year || '',
    cover: 'https://archive.org/services/img/' + id,
    desc: stripTags(Array.isArray(md.description) ? md.description.join(' ') : md.description).slice(0, 400),
    episodes: files.map(function (f, i) { return { name: 'Part ' + (i + 1), url: 'ep:' + f.name }; })
  };
}

async function getPlayUrl(id, episode) {
  const name = String(episode || '').replace(/^ep:/, '');
  return 'https://archive.org/download/' + encodeURIComponent(id) + '/' + encodeURIComponent(name);
}

module.exports = { name: 'PublicDomain', version: '1.0.0', search: search, getDetail: getDetail, getPlayUrl: getPlayUrl, getMediaSource: getPlayUrl, detail: getDetail };
