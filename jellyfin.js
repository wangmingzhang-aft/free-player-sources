// Free Player JS 源 · 自建媒体库（Jellyfin / Emby）
// 改下两行 CONFIG 就能用
const CONFIG = {
  host: 'http://192.168.1.10:8096',
  apiKey: 'YOUR_API_KEY'
};

function coverUrl(id) {
  return CONFIG.host + '/Items/' + id + '/Images/Primary?maxHeight=400&api_key=' + CONFIG.apiKey;
}

async function search(keyword, page = 1) {
  const params = new URLSearchParams({
    searchTerm: keyword || '',
    IncludeItemTypes: 'Movie,Series',
    Recursive: 'true', Limit: '20', StartIndex: String((page - 1) * 20),
    api_key: CONFIG.apiKey
  });
  const res = await fetch(CONFIG.host + '/Items?' + params.toString());
  const json = await res.json();
  return (json.Items || []).map(function (it) {
    return { id: it.Id, title: it.Name, year: String(it.ProductionYear || ''), cover: coverUrl(it.Id), desc: (it.Overview || '').slice(0, 180) };
  });
}

async function getDetail(id) {
  const infoRes = await fetch(CONFIG.host + '/Items/' + id + '?api_key=' + CONFIG.apiKey);
  const info = await infoRes.json();
  const epRes = await fetch(CONFIG.host + '/Items?ParentId=' + id + '&IncludeItemTypes=Episode&Recursive=true&SortBy=ParentIndexNumber,IndexNumber&api_key=' + CONFIG.apiKey);
  const epJson = await epRes.json();
  const eps = epJson.Items || [];
  const episodes = eps.length
    ? eps.map(function (e) { return { name: 'S' + (e.ParentIndexNumber || 1) + 'E' + (e.IndexNumber || 0) + ' ' + e.Name, url: e.Id }; })
    : [{ name: 'Main', url: id }];
  return { id: id, title: info.Name || id, year: String(info.ProductionYear || ''), cover: coverUrl(id), desc: (info.Overview || '').slice(0, 300), episodes: episodes };
}

async function getPlayUrl(id, episode) {
  const itemId = episode || id;
  return CONFIG.host + '/Videos/' + itemId + '/stream?static=true&MediaSourceId=' + itemId + '&api_key=' + CONFIG.apiKey;
}

module.exports = { name: 'MyLibrary', version: '1.0.0', search: search, getDetail: getDetail, getPlayUrl: getPlayUrl, getMediaSource: getPlayUrl, detail: getDetail };
