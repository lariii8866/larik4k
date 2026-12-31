/* Larik 4K 0.2.0 — LG webOS / Lampa online catalog and compatibility tests.
 * Test videos: synthetic FFmpeg test patterns, hosted with this plugin.
 * No third-party scraping, credentials, DRM changes or root access.
 */
(function () {
    'use strict';
    if (window.larik4k_boot) return;
    if (!window.Lampa) return;
    window.larik4k_boot = true;
    var Lampa = window.Lampa, $ = window.jQuery || window.$;
    var initialized = false, watchTimer = null;
    var BASE = 'https://lariii8866.github.io/larik4k/';
    var DEMOS = [
        {title: 'Тест 4K — HEVC (H.265)', url: BASE + 'larik-test-2160-hevc.mp4', subtitle: '3840×2160 · 24 FPS · MP4 · 8 сек.', action: 'demo'},
        {title: 'Контроль Full HD — AVC (H.264)', url: BASE + 'larik-test-1080-avc.mp4', subtitle: '1920×1080 · 24 FPS · MP4 · 8 сек.', action: 'demo'},
        {title: 'Тест 4K — AVC (H.264)', url: BASE + 'larik-test-2160-avc.mp4', subtitle: '3840×2160 · 24 FPS · MP4 · 8 сек.', action: 'demo'}
    ];
    function notify(s) {
        if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(s);
        else console.log('[Larik4K] ' + s);
    }
    function validUrl(s) {
        if (typeof s !== 'string') return false;
        try {
            var u = new URL(s.trim());
            return (u.protocol === 'https:' || u.protocol === 'http:') &&
                !!u.hostname && !u.username && !u.password;
        } catch (e) { return false; }
    }
    function setting(key) {
        return Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(key, '') : '';
    }
    function restore(name) {
        if (Lampa.Controller && Lampa.Controller.toggle) Lampa.Controller.toggle(name || 'content');
    }
    function picker(title, items, back, select) {
        Lampa.Select.show({
            title: title, items: items,
            onSelect: function (item) { Lampa.Select.close(); select(item); },
            onBack: function () { restore(back); }
        });
    }
    function stopMonitor() {
        if (watchTimer) clearInterval(watchTimer);
        watchTimer = null;
    }
    // Only inspect a video element whose URL matches the stream launched by us.
    // Native players and blob/redirect-based playback may not expose dimensions.
    function monitor(url) {
        stopMonitor();
        var elapsed = 0, last = '';
        watchTimer = setInterval(function () {
            elapsed += 1;
            var videos = document.querySelectorAll('video'), i, v, label;
            for (i = 0; i < videos.length; ++i) {
                v = videos[i];
                if (v.currentSrc !== url && v.src !== url) continue;
                if (v.error) {
                    notify('Larik 4K: ошибка видео ' + v.error.code + '. Проверьте адрес и кодек.');
                    stopMonitor(); return;
                }
                if (!v.videoWidth || !v.videoHeight || v.paused) continue;
                label = v.videoWidth + '×' + v.videoHeight;
                if (last !== label) {
                    last = label;
                    notify('Larik 4K: фактическое видео ' + label);
                }
            }
            if (elapsed >= 30) {
                if (!last) notify('Larik 4K: плеер не предоставил разрешение видео');
                stopMonitor();
            }
        }, 1000);
    }
    function play(item, back) {
        if (!validUrl(item.url)) {
            notify('Нужен прямой HTTP(S)-адрес видео.');
            restore(back); return;
        }
        try {
            var url = item.url.trim();
            Lampa.Player.play({ url: url, title: item.title || 'Larik 4K' });
            monitor(url);
        } catch (e) {
            notify('Larik 4K: не удалось открыть плеер.');
            restore(back);
        }
    }
    function diagnostics(back) {
        var video = document.createElement('video');
        var h265 = video.canPlayType('video/mp4; codecs="hvc1.1.6.L120.B0"');
        var h264 = video.canPlayType('video/mp4; codecs="avc1.640033"');
        picker('Диагностика — Larik 4K', [
            {title: 'HEVC / H.265: ' + (h265 || 'не объявлен браузером')},
            {title: 'AVC / H.264: ' + (h264 || 'не объявлен браузером')},
            {title: 'Это проверка браузера, не гарантия декодирования'},
            {title: 'Назад'}
        ], back, function () { menu(back); });
    }
    // The open catalog uses metadata only; media is played from its original host.
    var OPEN = [
        {title: 'Big Buck Bunny', year: 2008, aliases: ['Большой Бак Банни', 'Большой кролик Бак'], file: 'Big Buck Bunny 4K.webm'},
        {title: 'Sintel', year: 2010, aliases: ['Синтел'], file: 'Sintel movie 4K.webm'},
        {title: 'Tears of Steel', year: 2012, aliases: ['Слёзы стали', 'Слезы стали'], file: 'Tears of Steel in 4k - Official Blender Foundation release.webm'}
    ];
    var requestId = 0;
    function safeText(s) {
        return String(s == null ? '' : s).slice(0, 180).replace(/[&<>"']/g, function (c) {
            return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
        });
    }
    function norm(s) {
        return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
    }
    function codec(s) {
        s = String(s || '').toLowerCase();
        if (/hevc|h[. ]?265|hvc1|hev1/.test(s)) return 'HEVC';
        if (/avc|h[. ]?264|avc1/.test(s)) return 'AVC';
        if (/vp0?9/.test(s)) return 'VP9';
        if (/av01|av1/.test(s)) return 'AV1';
        return '';
    }
    function number(s) {
        var n = Number(s);
        return isFinite(n) && n > 0 ? n : 0;
    }
    function secureUrl(s) { return validUrl(s) && /^https:/i.test(s.trim()); }
    function quality(w, h) {
        if (w >= 3840 || h >= 2160) return 4;
        if (w >= 2560 || h >= 1440) return 3;
        if (w >= 1920 || h >= 1080) return 2;
        if (w >= 1280 || h >= 720) return 1;
        return 0;
    }
    function stream(s) {
        if (!s || !secureUrl(s.url)) return null;
        var w = number(s.width), h = number(s.height), c = codec(s.codec || s.type);
        if (w > 4096 || h > 2160) return null;
        var rate = number(s.bitrate), fps = number(s.fps);
        if (rate > (c === 'HEVC' ? 60000000 : 50000000)) return null;
        if (fps > (c === 'AVC' && quality(w,h) === 4 ? 30 : 60)) return null;
        return {url: s.url.trim(), width: w, height: h, codec: c, bitrate: rate, fps: fps,
            hdr: s.hdr === true, language: typeof s.language === 'string' ? s.language : '',
            tier: quality(w,h)};
    }
    function sortStreams(list) {
        var rank = {HEVC: 4, AVC: 3, VP9: 2, AV1: 1}, used = {};
        return list.filter(function (s) {
            if (!s || used[s.url]) return false;
            used[s.url] = true; return true;
        }).sort(function (a,b) {
            return b.tier-a.tier || (rank[b.codec] || 0)-(rank[a.codec] || 0) ||
                b.width*b.height-a.width*a.height || b.bitrate-a.bitrate;
        });
    }
    function loadJSON(url, done) {
        var id = ++requestId, xhr = new XMLHttpRequest(), finished = false;
        function finish(err, data) {
            if (finished) return;
            finished = true;
            if (id === requestId) done(err, data);
        }
        try {
            xhr.open('GET', url, true);
            xhr.timeout = 12000;
            xhr.onload = function () {
                if (xhr.status < 200 || xhr.status >= 300) return finish('HTTP ' + xhr.status);
                if (xhr.responseText.length > 2000000) return finish('Каталог слишком большой');
                try { finish(null, JSON.parse(xhr.responseText)); }
                catch (e) { finish('Некорректный JSON'); }
            };
            xhr.onerror = function () { finish('Сеть / CORS'); };
            xhr.ontimeout = function () { finish('Время ожидания истекло'); };
            xhr.send();
        } catch (e) { finish('Не удалось отправить запрос'); }
    }
    function match(entry, card) {
        if (!card) return true;
        var year = String(card.release_date || card.first_air_date || '').slice(0,4);
        var tv = !!(card.name && !card.title) || !!card.first_air_date || card.media_type === 'tv';
        if ((entry.type === 'tv') !== tv) return false;
        if (entry.tmdb_id && card.id) return String(entry.tmdb_id) === String(card.id);
        if (year && entry.year && String(entry.year) !== year) return false;
        var names = [entry.title].concat(entry.aliases || []).map(norm);
        return [card.title, card.original_title, card.name, card.original_name].some(function (n) {
            return !!norm(n) && names.indexOf(norm(n)) !== -1;
        });
    }
    function customEntries(data) {
        if (!data || !Array.isArray(data.entries)) return null;
        return data.entries.slice(0, 300).filter(function (e) {
            return e && typeof e.title === 'string' && e.title.trim() && Array.isArray(e.streams);
        }).map(function (e) {
            return {title:e.title, aliases:Array.isArray(e.aliases) ? e.aliases.slice(0,12) : [],
                year:number(e.year), type:e.type === 'tv' ? 'tv' : 'movie', tmdb_id:number(e.tmdb_id),
                season:number(e.season), episode:number(e.episode),
                streams:sortStreams(e.streams.slice(0,30).map(stream))};
        }).filter(function (e) { return e.streams.length; });
    }
    function displayTitle(e) {
        return safeText(e.title) + (e.year ? ' (' + e.year + ')' : '') +
            (e.season && e.episode ? ' · Сезон ' + e.season + ', серия ' + e.episode : '');
    }
    function showStreams(entry, streams, back, again) {
        streams = sortStreams(streams);
        if (!streams.length) { notify('Нет совместимых видеопотоков'); again(); return; }
        var items = streams.map(function (s) {
            return {title: ['Видео','HD','Full HD','QHD','4K'][s.tier] + ' · ' + (s.codec || 'кодек не указан') +
                (s.width && s.height ? ' · ' + s.width + '×' + s.height : '') + (s.hdr ? ' · HDR (заявлено)' : ''),
                subtitle: (s.bitrate ? (s.bitrate/1000000).toFixed(1) + ' Мбит/с · ' : '') +
                    (s.language ? safeText(s.language) + ' · ' : '') + 'Выберите другой поток при ошибке', data:s};
        });
        items.push({title:'Назад к списку', back:true});
        picker(displayTitle(entry), items, back, function (item) {
            if (item.back) again();
            else play({url:item.data.url, title:displayTitle(entry)}, back);
        });
    }
    function commonsStreams(data) {
        var pages = data && data.query && data.query.pages, result = [];
        if (!pages) return result;
        Object.keys(pages).forEach(function (key) {
            var info = pages[key].videoinfo && pages[key].videoinfo[0];
            var derivatives = info && info.derivatives;
            if (!derivatives) return;
            Object.keys(derivatives).forEach(function (k) {
                var d = derivatives[k];
                if (!d || typeof d.src !== 'string' || typeof d.type !== 'string' ||
                    !/^https:\/\/upload\.wikimedia\.org\//i.test(d.src) ||
                    !/^video\/(webm|mp4)(;|$)/i.test(d.type) || !codec(d.type)) return;
                // Avoid oversized originals and unsupported 8K streams.
                var s = stream({url:d.src, width:d.width, height:d.height, type:d.type,
                    bitrate:d.bandwidth, fps:d.framerate});
                if (s && s.width && s.height) result.push(s);
            });
        });
        return sortStreams(result);
    }
    function chooseEntry(entry, back, again) {
        if (!entry.file) return showStreams(entry, entry.streams, back, again);
        notify('Загрузка вариантов качества…');
        loadJSON('https://commons.wikimedia.org/w/api.php?action=query&prop=videoinfo&viprop=derivatives&format=json&origin=*&titles=' +
            encodeURIComponent('File:' + entry.file), function (err, data) {
            if (err) { notify('Wikimedia: ' + err); again(); return; }
            showStreams(entry, commonsStreams(data), back, again);
        });
    }
    function showEntries(entries, back, card, again) {
        var matched = entries.filter(function (e) { return match(e,card); });
        if (!matched.length) {
            notify('В подключённом каталоге нет совпадения с карточкой.');
            again(); return;
        }
        picker(card ? 'Larik 4K — найдено' : 'Larik 4K — каталог', matched.map(function (e) {
            return {title:displayTitle(e), subtitle:e.file ? 'Blender Foundation · Wikimedia Commons · открытый фильм' :
                'Подключённый каталог · ' + e.streams.length + ' поток(а)', entry:e};
        }), back, function (item) { chooseEntry(item.entry,back,function () { showEntries(entries,back,card,again); }); });
    }
    function externalCatalog(back, card, again) {
        var url = setting('larik4k_catalog_url');
        if (!secureUrl(url)) { notify('Укажите HTTPS-адрес JSON-каталога в настройках Larik 4K.'); again(); return; }
        notify('Загрузка каталога…');
        loadJSON(url.trim(), function (err,data) {
            if (err) { notify('Каталог: ' + err); again(); return; }
            var entries = customEntries(data);
            if (!entries) { notify('Неверный формат каталога'); again(); return; }
            showEntries(entries,back,card,again);
        });
    }
    function menu(back, card) {
        back = back || 'menu';
        var items = [
            {title: card ? 'Найти фильм в открытом каталоге' : 'Открытые фильмы — онлайн', action:'open'},
            {title: card ? 'Найти в подключённом каталоге' : 'Подключённый каталог', action:'catalog'},
            {title: 'Смотреть по своему адресу', subtitle: 'MP4 / HLS из настроек Larik 4K', action:'direct'},
            {title: 'Диагностика кодеков', action:'diag'}
        ].concat(DEMOS);
        var again = function () { menu(back,card); };
        picker('Larik 4K · 0.2.0', items, back, function (item) {
            if (item.action === 'demo') play(item, back);
            else if (item.action === 'direct') play({title: 'Larik 4K — онлайн', url: setting('larik4k_stream_url')}, back);
            else if (item.action === 'diag') diagnostics(back);
            else if (item.action === 'open') showEntries(OPEN,back,card,again);
            else if (item.action === 'catalog') externalCatalog(back,card,again);
            else restore(back);
        });
    }
    function init() {
        if (initialized) return;
        if (!$ || !Lampa.Select || !Lampa.Player || !Lampa.Controller) {
            notify('Larik 4K: эта версия Lampa не поддержана.');
            return;
        }
        initialized = true;
        if (Lampa.SettingsApi && Lampa.SettingsApi.addComponent && Lampa.SettingsApi.addParam) {
            Lampa.SettingsApi.addComponent({
                component: 'larik4k', name: 'Larik 4K',
                icon: '<svg width="44" height="44" viewBox="0 0 44 44"><rect x="3" y="9" width="38" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M11 17v8h8m-2-8v13m8-13v13m0-7 7-6m-7 6 7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
            });
            Lampa.SettingsApi.addParam({
                component: 'larik4k',
                param: {name: 'larik4k_stream_url', type: 'input', values: '', default: '', placeholder: 'https://…'},
                field: {name: 'Адрес вашего видеопотока', description: 'Прямая разрешённая ссылка MP4 или HLS (.m3u8)'}
            });
            Lampa.SettingsApi.addParam({
                component: 'larik4k',
                param: {name: 'larik4k_catalog_url', type: 'input', values: '', default: '', placeholder: 'https://…/catalog.json'},
                field: {name: 'Адрес JSON-каталога', description: 'Ваш разрешённый каталог видео (HTTPS, CORS)'}
            });
        }
        var target = $('.menu .menu__list').eq(0);
        if (target.length && !target.find('.larik4k-menu').length) {
            var btn = $('<li class="menu__item selector larik4k-menu"><div class="menu__icon"><svg width="24" height="24" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 9v4h5m-1-4v7m4-7v7m0-3 4-4m-4 4 4 3" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></div><div class="menu__text">Larik 4K</div></li>');
            btn.on('hover:enter', function () { menu('menu'); });
            target.append(btn);
        }
        if (Lampa.Listener && Lampa.Listener.follow) Lampa.Listener.follow('full', function (e) {
            if (!e || e.type !== 'complite' || !e.object || !e.object.activity || !e.object.activity.render) return;
            var holder = e.object.activity.render();
            if (!holder || !holder.find || holder.find('.larik4k-card').length) return;
            var buttons = holder.find('.full-start-new__buttons, .full-start__buttons').first();
            if (!buttons.length) return;
            var button = $('<div class="full-start__button selector larik4k-card"><span>Larik 4K</span></div>');
            var card = (e.data && e.data.movie) || (e.object && e.object.movie) ||
                (e.object.activity && e.object.activity.movie);
            button.on('hover:enter', function () {
                if (!card || !(card.title || card.name)) {
                    notify('Карточка недоступна: открываю общий каталог.');
                    menu('content'); return;
                }
                menu('content',card);
            });
            buttons.append(button);
        });
    }
    if (window.appready) init();
    else if (Lampa.Listener && Lampa.Listener.follow) Lampa.Listener.follow('app', function (e) {
        if (e && e.type === 'ready') init();
    });
})();
