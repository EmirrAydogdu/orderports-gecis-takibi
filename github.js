"use strict";
window.githubStore = (() => {
  let config;
  const identity = page => JSON.stringify([page.category, page.origin || '', page.name]);
  const decode = content => new TextDecoder('utf-8', {fatal:true}).decode(Uint8Array.from(atob(content.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const encode = content => btoa(Array.from(new TextEncoder().encode(content), byte => String.fromCharCode(byte)).join(''));
  function parse(content) {
    const match = content.match(/^\s*(?:\/\/[^\n]*\n\s*)*window\.orderPortsData\s*=\s*([\s\S]*?);?\s*$/);
    if (!match) throw new Error('Veri dosyasının biçimi desteklenmiyor.');
    const data = JSON.parse(match[1]);
    if (!Array.isArray(data.pages) || data.pages.some(page => typeof page.name !== 'string' || typeof page.migrated !== 'boolean' || ![true,false,null].includes(page.erpConnected)) || new Set(data.pages.map(identity)).size !== data.pages.length) throw new Error('Veri dosyasındaki sayfalar geçersiz veya tekrarlı.');
    return data;
  }
  async function request(settings, method = 'GET', body) {
    const path = settings.path.split('/').map(encodeURIComponent).join('/');
    const url = `https://api.github.com/repos/${settings.repository}/contents/${path}`;
    const response = await fetch(method === 'GET' ? `${url}?ref=${encodeURIComponent(settings.branch)}` : url, {
      method, cache:'no-store', signal:AbortSignal.timeout(30000),
      headers:{Accept:'application/vnd.github+json', Authorization:`Bearer ${settings.token}`, ...(body ? {'Content-Type':'application/json'} : {})},
      ...(body ? {body:JSON.stringify(body)} : {})
    });
    if (!response.ok) {
      const error = new Error(response.status === 409 ? 'Dosya başka biri tarafından değiştirildi. Tekrar deneyin.' : `GitHub kaydı başarısız (${response.status}). Depo, dal, dosya yolu ve token yetkisini kontrol edin.`);
      error.status = response.status; throw error;
    }
    return response.json();
  }
  return {
    connected: () => Boolean(config),
    async connect(settings) {
      if (!/^[\w.-]+\/[\w.-]+$/.test(settings.repository) || !settings.branch || !settings.path || !settings.token) throw new Error('Bağlantı alanlarını doldurun.');
      const file = await request(settings);
      const data = parse(decode(file.content));
      config = {...settings};
      return data;
    },
    async update(page, field, value, date) {
      if (!config) throw new Error('Önce GitHub bağlantısını kurun.');
      if (!['migrated','erpConnected'].includes(field) || typeof value !== 'boolean') throw new Error('Geçersiz durum.');
      for (let attempt = 0; attempt < 3; attempt++) {
        const file = await request(config);
        const data = parse(decode(file.content));
        const target = data.pages.find(item => identity(item) === identity(page));
        if (!target) throw new Error('Sayfa GitHub’da bulunamadı. Bağlantıyı yenileyin.');
        if (target[field] === value) return data;
        target[field] = value;
        data.updatedAt = date;
        try {
          await request(config, 'PUT', {message:`Geçiş takibi: ${page.name} / ${field}`, branch:config.branch, sha:file.sha, content:encode(`window.orderPortsData = ${JSON.stringify(data, null, 2)};\n`)});
          return data;
        } catch (error) { if (error.status !== 409 || attempt === 2) throw error; }
      }
    }
  };
})();
