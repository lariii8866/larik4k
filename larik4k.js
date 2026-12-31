/* Larik 4K 0.5.1 — LG webOS / Lampa online catalog and compatibility tests.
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
            var playback = { url: url, title: item.title || 'Larik 4K' };
            if (item.subtitles && item.subtitles.length) playback.subtitles = item.subtitles;
            Lampa.Player.play(playback);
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
    // The published Wikimedia transcode status lists these ready VP9 presets.
    // URLs use the documented Wikimedia hash-directory and transcode naming scheme.
    // No API request is needed to display the built-in quality list.
    var OPEN = [
        {"title":"Big Buck Bunny","year":2008,"aliases":["Большой Бак Банни","Большой кролик Бак"],"file":"Big_Buck_Bunny_4K.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c0/Big_Buck_Bunny_4K.webm/Big_Buck_Bunny_4K.webm","profiles":[[2160,16.45],[1440,7.94],[1080,3.79],[720,2.12]],"credit":"Blender Foundation"},
        {"title":"Sintel","language":"en","captionLanguages":["ru","en"],"year":2010,"aliases":["Синтел"],"file":"Sintel_movie_4K.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f1/Sintel_movie_4K.webm/Sintel_movie_4K.webm","profiles":[[2160,10.28],[1440,5.09],[1080,2.28],[720,1.13]],"credit":"Blender Foundation"},
        {"title":"Tears of Steel","language":"en","year":2012,"aliases":["Слёзы стали","Слезы стали"],"file":"Tears_of_Steel_in_4k_-_Official_Blender_Foundation_release.webm","category":"films","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/1/10/Tears_of_Steel_in_4k_-_Official_Blender_Foundation_release.webm/Tears_of_Steel_in_4k_-_Official_Blender_Foundation_release.webm","profiles":[[2160,12.76],[1440,6.93],[1080,3.38],[720,1.73]],"credit":"Blender Foundation"},
        {"title":"Charge","year":2022,"aliases":["Заряд"],"file":"Charge_-_Blender_Open_Movie-full_movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/7/7a/Charge_-_Blender_Open_Movie-full_movie.webm/Charge_-_Blender_Open_Movie-full_movie.webm","profiles":[[2160,5.57],[1440,3.18],[1080,1.71],[720,0.934]],"credit":"Blender Foundation"},
        {"title":"The Daily Dweebs","year":2017,"aliases":[],"file":"The_Daily_Dweebs_-_Blender_Open_Movie-full_movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/b/b2/The_Daily_Dweebs_-_Blender_Open_Movie-full_movie.webm/The_Daily_Dweebs_-_Blender_Open_Movie-full_movie.webm","profiles":[[2160,4.18],[1440,2.32],[1080,1.26],[720,0.736]],"credit":"Blender Foundation"},
        {"title":"Glass Half","year":2015,"aliases":[],"file":"Glass_Half_-_Blender_Open_Movie-full_movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/0/02/Glass_Half_-_Blender_Open_Movie-full_movie.webm/Glass_Half_-_Blender_Open_Movie-full_movie.webm","profiles":[[1080,2.12],[480,0.701]],"credit":"Blender Foundation","original":[3840,2160],"originalUrl":"https://upload.wikimedia.org/wikipedia/commons/0/02/Glass_Half_-_Blender_Open_Movie-full_movie.webm"},
        {"title":"WING IT!","year":2023,"aliases":[],"file":"WING_IT!_-_Blender_Open_Movie-full_movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/3/38/WING_IT%21_-_Blender_Open_Movie-full_movie.webm/WING_IT%21_-_Blender_Open_Movie-full_movie.webm","profiles":[[1080,1.8],[720,1.09],[480,0.661]],"credit":"Blender Foundation"},
        {"title":"Sprite Fright","year":2021,"aliases":[],"file":"Sprite_Fright_-_Open_Movie_by_Blender_Studio.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/7/74/Sprite_Fright_-_Open_Movie_by_Blender_Studio.webm/Sprite_Fright_-_Open_Movie_by_Blender_Studio.webm","profiles":[[1080,1.56],[720,0.944],[480,0.596]],"credit":"Blender Foundation"},
        {"title":"Spring","year":2019,"aliases":["Весна"],"file":"Spring_-_Blender_Open_Movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a5/Spring_-_Blender_Open_Movie.webm/Spring_-_Blender_Open_Movie.webm","profiles":[[1080,1.65],[720,0.928],[480,0.571]],"credit":"Blender Foundation"},
        {"title":"Caminandes: Llama Drama","year":2013,"aliases":["Caminandes","Каминандес"],"file":"Caminandes-_Llama_Drama_-_Short_Movie.ogv","category":"series","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d0/Caminandes-_Llama_Drama_-_Short_Movie.ogv/Caminandes-_Llama_Drama_-_Short_Movie.ogv","profiles":[[1080,1.44],[720,0.724],[480,0.423]],"credit":"Blender Foundation","seriesTitle":"Caminandes","season":1,"episode":1},
        {"title":"Caminandes: Gran Dillama","year":2013,"aliases":["Caminandes","Каминандес"],"file":"Caminandes,_Gran_Dillama_-_Blender_Foundation.webm","category":"series","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/8/8b/Caminandes%2C_Gran_Dillama_-_Blender_Foundation.webm/Caminandes%2C_Gran_Dillama_-_Blender_Foundation.webm","profiles":[[1080,2.84],[720,1.52],[480,0.868]],"credit":"Blender Foundation","seriesTitle":"Caminandes","season":1,"episode":2},
        {"title":"Caminandes: Llamigos","year":2016,"aliases":["Caminandes","Каминандес"],"file":"Caminandes_3_-_Llamigos_-_Blender_Animated_Short.webm","category":"series","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/a/ab/Caminandes_3_-_Llamigos_-_Blender_Animated_Short.webm/Caminandes_3_-_Llamigos_-_Blender_Animated_Short.webm","profiles":[[1080,2.92],[720,1.55],[480,0.888]],"credit":"Blender Foundation","seriesTitle":"Caminandes","season":1,"episode":3},
        {"title":"Nosferatu","year":1922,"aliases":["Носферату","Носферату. Симфония ужаса"],"file":"Nosferatu_(1922).webm","category":"films","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/7/78/Nosferatu_%281922%29.webm/Nosferatu_%281922%29.webm","profiles":[[1080,3.17],[720,1.44],[480,0.635]],"credit":"F. W. Murnau · Public Domain Mark"},
        {"title":"Namakura Gatana","year":1917,"aliases":["Тупой меч","Намакура Гатана"],"file":"Kouichi_Jun'ichi_-_Namakura_Gatana_(1917)_-_4-minute_restored_version.webm","category":"anime","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/b/bf/Kouichi_Jun%27ichi_-_Namakura_Gatana_%281917%29_-_4-minute_restored_version.webm/Kouichi_Jun%27ichi_-_Namakura_Gatana_%281917%29_-_4-minute_restored_version.webm","profiles":[[720,1.55],[480,0.857],[360,0.483]],"credit":"Jun’ichi Kōuchi · архивное аниме"},
        {"title":"Coffee Run","year":2020,"aliases":["За кофе"],"file":"Coffee_Run_-_Blender_Open_Movie-full_movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/3/3f/Coffee_Run_-_Blender_Open_Movie-full_movie.webm/Coffee_Run_-_Blender_Open_Movie-full_movie.webm","profiles":[[1080,1.64],[720,1.01],[480,0.643]],"credit":"Blender Foundation"},
        {"title":"HERO","year":2018,"aliases":["Герой"],"file":"HERO_-_Blender_Open_Movie-full_movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a9/HERO_-_Blender_Open_Movie-full_movie.webm/HERO_-_Blender_Open_Movie-full_movie.webm","profiles":[[1080,1.79],[480,0.607]],"credit":"Blender Foundation"},
        {"title":"Cosmos Laundromat","year":2015,"aliases":["Космическая прачечная"],"file":"Cosmos_Laundromat_-_First_Cycle_-_Official_Blender_Foundation_release.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/3/36/Cosmos_Laundromat_-_First_Cycle_-_Official_Blender_Foundation_release.webm/Cosmos_Laundromat_-_First_Cycle_-_Official_Blender_Foundation_release.webm","profiles":[[1080,3.85],[720,1.85],[480,0.904]],"credit":"Blender Foundation","language":"en"},
        {"title":"Elephants Dream","year":2006,"aliases":["Мечта слонов","Сон слонов"],"file":"Elephants_Dream_(2006).webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a2/Elephants_Dream_%282006%29.webm/Elephants_Dream_%282006%29.webm","profiles":[[1080,2.65],[720,1.33],[480,0.706]],"credit":"Blender Foundation / Netherlands Media Art Institute","language":"en"},
        {"title":"SINGULARITY","year":2026,"aliases":["Сингулярность"],"file":"SINGULARITY_-_Blender_Open_Movie-full_movie.webm","category":"animation","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f2/SINGULARITY_-_Blender_Open_Movie-full_movie.webm/SINGULARITY_-_Blender_Open_Movie-full_movie.webm","profiles":[[1080,2.71],[480,0.743]],"credit":"Blender Foundation"},
        {"title":"From Morn to Midnight","year":1920,"aliases":["С утра до полуночи","Von morgens bis mitternachts"],"file":"Von_morgens_bis_mitternachts_(1920).webm","category":"films","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/3/3f/Von_morgens_bis_mitternachts_%281920%29.webm/Von_morgens_bis_mitternachts_%281920%29.webm","profiles":[[1080,2.43],[720,1.3],[480,0.66]],"credit":"Karlheinz Martin · Public Domain Mark"},
        {"title":"Man with a Movie Camera","year":1929,"aliases":["Человек с киноаппаратом"],"file":"Man_with_a_Movie_Camera_(1929)_by_Dziga_Vertov.webm","category":"films","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e6/Man_with_a_Movie_Camera_%281929%29_by_Dziga_Vertov.webm/Man_with_a_Movie_Camera_%281929%29_by_Dziga_Vertov.webm","profiles":[[1080,3.16],[720,1.58],[480,0.796]],"credit":"Dziga Vertov · Public Domain"},
        {"title":"The Cabinet of Dr. Caligari","year":1920,"aliases":["Кабинет доктора Калигари","Das Cabinet des Dr. Caligari"],"file":"The_Cabinet_of_Dr._Caligari_(1920).webm","category":"films","base":"https://upload.wikimedia.org/wikipedia/commons/transcoded/8/88/The_Cabinet_of_Dr._Caligari_%281920%29.webm/The_Cabinet_of_Dr._Caligari_%281920%29.webm","profiles":[[1080,2.61],[720,1.27],[480,0.598]],"credit":"Robert Wiene · Public Domain Mark"}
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
    function languageCode(value) {
        var v = String(value || '').trim().toLowerCase();
        if (/^(ru|rus|ru-ru|russian|русский|русская|рус)$/i.test(v)) return 'ru';
        if (/^(en|eng|en-us|en-gb|english|английский|английская|англ)$/i.test(v)) return 'en';
        return '';
    }
    function languageRank(s) {
        return s.language === 'ru' ? 3 : (s.language === 'en' ? (s.original ? 2 : 1) : 0);
    }
    function subtitles(list) {
        var seen = {};
        if (!Array.isArray(list)) return [];
        return list.slice(0,20).map(function (sub) {
            if (!sub || !secureUrl(sub.url)) return null;
            var lang = languageCode(sub.language || sub.lang);
            if (!lang || seen[lang + sub.url]) return null;
            seen[lang + sub.url] = true;
            var title = lang === 'ru' ? 'Русские' : 'English';
            return {url:sub.url.trim(), title:title, label:title, language:lang, lang:lang};
        }).filter(function (x) { return !!x; }).sort(function (a,b) { return a.language === b.language ? 0 : (a.language === 'ru' ? -1 : 1); });
    }
    function audioLabel(s) {
        if (s.language === 'ru') return 'Русский';
        if (s.language === 'en') return s.original ? 'Английский оригинал' : 'Английский';
        return 'Язык не указан';
    }
    function stream(s) {
        if (!s || !secureUrl(s.url)) return null;
        var w = number(s.width), h = number(s.height), c = codec(s.codec || s.type);
        if (w > 4096 || h > 2160) return null;
        var rate = number(s.bitrate), fps = number(s.fps);
        if (rate > (c === 'HEVC' ? 60000000 : 50000000)) return null;
        if (fps > (c === 'AVC' && quality(w,h) === 4 ? 30 : 60)) return null;
        return {url: s.url.trim(), width: w, height: h, codec: c, bitrate: rate, fps: fps,
            hdr: s.hdr === true, language: languageCode(s.language), original:s.original === true, subtitles:subtitles(s.subtitles),
            tier: quality(w,h)};
    }
    function sortStreams(list) {
        var rank = {HEVC: 4, AVC: 3, VP9: 2, AV1: 1}, used = {};
        return list.filter(function (s) {
            if (!s || used[s.url]) return false;
            used[s.url] = true; return true;
        }).sort(function (a,b) {
            return b.tier-a.tier || languageRank(b)-languageRank(a) || (rank[b.codec] || 0)-(rank[a.codec] || 0) ||
                b.width*b.height-a.width*a.height || b.bitrate-a.bitrate;
        });
    }
    function loadJSON(url, id, done) {
        var xhr = new XMLHttpRequest(), finished = false;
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
        if ((entry.type === 'tv') !== tv && !(tv && entry.seriesTitle)) return false;
        if (entry.tmdb_id && card.id) return String(entry.tmdb_id) === String(card.id);
        if (year && entry.year && String(entry.year) !== year && !(tv && entry.seriesTitle)) return false;
        var names = [entry.title, entry.seriesTitle].concat(entry.aliases || []).map(norm);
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
        var manual = streams.map(function (s) {
            return {title: ['Видео','HD','Full HD','QHD','4K'][s.tier] + ' · ' + (s.codec || 'кодек не указан') +
                (s.width && s.height ? ' · ' + s.width + '×' + s.height : (s.nominal ? ' · профиль ' + s.nominal + 'p' : '')) + (s.hdr ? ' · HDR (заявлено)' : ''),
                subtitle: (s.bitrate ? (s.bitrate/1000000).toFixed(1) + ' Мбит/с · ' : '') +
                    audioLabel(s) + ' · ' + (s.subtitles && s.subtitles.length ? 'Субтитры: ' + s.subtitles.map(function(t) { return t.language.toUpperCase(); }).join('/') + ' · ' : '') + 'Выберите другой поток при ошибке', data:s};
        });
        // Below 720p is never auto-selected; retain it as an explicit manual fallback.
        var best = streams.filter(function(s) { return s.tier >= 1; })[0];
        var ru = streams.filter(function(s) { return s.tier >= 1 && s.language === 'ru'; })[0];
        var en = streams.filter(function(s) { return s.tier >= 1 && s.language === 'en'; }).sort(function(a,b) {
            return Number(b.original)-Number(a.original) || b.tier-a.tier;
        })[0];
        var items = [];
        function automatic(title,s) {
            if (s) items.push({title:title + ' · ' + ['Видео','HD','Full HD','QHD','4K'][s.tier],
                subtitle:audioLabel(s) + ' · ' + (s.codec || 'кодек не указан'),data:s});
        }
        automatic('Смотреть — лучшее качество',best);
        if (ru && ru !== best) automatic('Лучшее с русской озвучкой',ru);
        if (en && en !== best) automatic('Английская дорожка',en);
        if (!best) notify('Автовыбор: нет подтверждённого качества 720p или выше.');
        items = items.concat(manual);
        items.push({title:'Назад к списку', back:true});
        picker(displayTitle(entry), items, back, function (item) {
            if (item.back) again();
            else play({url:item.data.url, title:displayTitle(entry), subtitles:item.data.subtitles}, back);
        });
    }
    function chooseEntry(entry, back, again) {
        if (!entry.file) return showStreams(entry, entry.streams, back, again);
        var captions = subtitles((entry.captionLanguages || []).map(function(lang) {
            return {language:lang, url:'https://commons.wikimedia.org/w/api.php?action=timedtext&title=' +
                encodeURIComponent('File:'+entry.file) + '&lang='+lang+'&trackformat=srt&origin=*'};
        }));
        var streams = entry.profiles.map(function (profile) {
            var p = profile[0];
            return {url:entry.base+'.'+p+'p.vp9.webm', codec:'VP9', tier:quality(0,p),
                width:0, height:0, bitrate:Math.round(profile[1]*1000000), nominal:p, language:entry.language || '', original:!!entry.language, subtitles:captions};
        });
        if (entry.originalUrl && entry.original) streams.push(stream({
            url:entry.originalUrl, codec:'VP9', width:entry.original[0], height:entry.original[1]
        }));
        showStreams(entry,streams,back,again);
    }
    function showEntries(entries, back, card, again) {
        var matched = entries.filter(function (e) { return match(e,card); });
        if (!matched.length) {
            notify('В подключённом каталоге нет совпадения с карточкой.');
            again(); return;
        }
        var listed = matched.map(function (e) {
            return {title:displayTitle(e), subtitle:e.file ? ((e.original || e.profiles[0][0] === 2160) ? '4K · ' : '') + safeText(e.credit) + ' · Wikimedia Commons' :
                'Подключённый каталог · ' + e.streams.length + ' поток(а)', entry:e};
        });
        if (!card) listed.push({title:'Назад', back:true});
        picker(card ? 'Larik 4K — найдено' : 'Larik 4K — каталог', listed, back, function (item) {
            if (item.back) { again(); return; }
            chooseEntry(item.entry,back,function () { showEntries(entries,back,card,again); });
        });
    }
    function openCatalog(back, card, again) {
        if (card) return showEntries(OPEN,back,card,again);
        var categories = [
            {title:'Все видео', key:'all'},
            {title:'4K', key:'uhd'},
            {title:'Фильмы', key:'films'},
            {title:'Мультфильмы', key:'animation'},
            {title:'Мультсериалы', key:'series'},
            {title:'Аниме — архив', key:'anime'}
        ];
        function matches(e,key) {
            return key === 'all' || (key === 'uhd' ? !!e.original || e.profiles[0][0] === 2160 : e.category === key);
        }
        categories.forEach(function (c) {
            c.subtitle = OPEN.filter(function(e) { return matches(e,c.key); }).length + ' видео';
        });
        picker('Открытый каталог', categories,back,function (item) {
            showEntries(OPEN.filter(function(e) { return matches(e,item.key); }),back,null,function () {
                openCatalog(back,null,again);
            });
        });
    }
    function catalogUrls() {
        var seen = {};
        return String(setting('larik4k_catalog_url') || '').split(/[|\s]+/).filter(function(url) {
            if (!secureUrl(url) || seen[url]) return false;
            seen[url] = true; return true;
        }).slice(0,5);
    }
    function mergeEntries(entries) {
        var groups = {}, out = [];
        entries.forEach(function(e) {
            // Keep credited local entries distinct and merge external editions only
            // when their identity and episode are known.
            if (e.file || (!e.tmdb_id && (!e.year || !norm(e.title)))) { out.push(e); return; }
            var identity = e.tmdb_id ? 'id:'+e.tmdb_id : 'name:'+norm(e.title)+':'+e.year;
            var key = e.type+':'+identity+':'+(e.season||0)+':'+(e.episode||0);
            if (!groups[key]) {
                groups[key] = e; out.push(e);
            } else {
                groups[key].streams = sortStreams(groups[key].streams.concat(e.streams));
                groups[key].aliases = groups[key].aliases.concat(e.aliases||[],[e.title]);
            }
        });
        return out;
    }
    function externalCatalog(back, card, again, includeOpen) {
        var urls = catalogUrls(), local = includeOpen ? OPEN : [];
        var id = ++requestId, pending = urls.length, batches = [], errors = [];
        if (!pending) {
            if (includeOpen) return showEntries(local,back,card,again);
            notify('Укажите HTTPS-адрес JSON-каталога в настройках Larik 4K.'); again(); return;
        }
        notify('Загрузка каталогов…');
        urls.forEach(function(url,i) {
            loadJSON(url,id,function(err,data) {
                var entries = !err && customEntries(data);
                if (!entries) errors.push(err || 'Неверный формат каталога');
                else batches[i] = entries;
                if (--pending) return;
                var all = local.slice();
                batches.forEach(function(batch) { all = all.concat(batch); });
                var matched = all.filter(function(e) { return match(e,card); });
                if (!matched.length && errors.length) { notify('Каталог: '+errors[0]); again(); return; }
                if (errors.length) notify('Не удалось загрузить каталогов: '+errors.length+' из '+urls.length);
                showEntries(mergeEntries(matched),back,card,again);
            });
        });
    }
    // Read-only library client: only the user's explicitly configured private LAN server.
    // No public tracker search, automatic additions, proxying, or modification of access rules.
    function localServer(value) {
        if (typeof value !== 'string' || !validUrl(value)) return '';
        try {
            var u = new URL(value.trim()), ip = u.hostname.split('.');
            if (ip.length !== 4 || !ip.every(function (n) { return /^[0-9]+$/.test(n) && Number(n) <= 255; })) return '';
            var a = Number(ip[0]), b = Number(ip[1]);
            if (!(a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31))) return '';
            if (u.pathname !== '/' || u.search || u.hash) return '';
            return u.origin;
        } catch (e) { return ''; }
    }
    function serverRequest(base, body, done) {
        var id = ++requestId, xhr = new XMLHttpRequest(), finished = false;
        function finish(err, data) {
            if (finished) return;
            finished = true;
            if (id === requestId) done(err, data);
        }
        try {
            xhr.open('POST', base + '/torrents', true);
            xhr.timeout = 15000;
            xhr.setRequestHeader('Content-Type', 'application/json');
            xhr.onload = function () {
                if (xhr.responseURL && xhr.responseURL !== base + '/torrents') return finish('Неожиданный адрес ответа');
                if (xhr.status === 401) return finish('HTTP 401: требуется авторизация');
                if (xhr.status === 403) return finish('HTTP 403: сервер не разрешил запрос');
                if (xhr.status < 200 || xhr.status >= 300) return finish('HTTP ' + xhr.status);
                if (xhr.responseText.length > 2000000) return finish('Список слишком большой');
                try { finish(null, JSON.parse(xhr.responseText)); }
                catch(e) { finish('Некорректный JSON'); }
            };
            xhr.onerror = function () { finish('Сеть / CORS / ограничения приложения'); };
            xhr.ontimeout = function () { finish('Время ожидания истекло'); };
            xhr.send(JSON.stringify(body));
        } catch(e) { finish('Не удалось отправить запрос'); }
    }
    function serverHash(s) {
        return typeof s === 'string' && /^[a-f0-9]{40}$/i.test(s);
    }
    function serverFiles(base, hash, status) {
        if (!serverHash(hash) || !status || !Array.isArray(status.file_stats)) return [];
        return status.file_stats.slice(0,500).filter(function(f) {
            return f && typeof f.path === 'string' && /\.(mp4|m4v|mkv|webm|mov|ts|m2ts|avi)$/i.test(f.path) &&
                typeof f.id === 'number' && isFinite(f.id) && f.id > 0 && f.id % 1 === 0;
        }).map(function(f) {
            var name = f.path.split(/[\\/]/).pop();
            return {title:safeText(name), subtitle:f.length > 0 ? (f.length / 1048576).toFixed(0)+' МБ' : 'Видео',
                url:base+'/stream/'+encodeURIComponent(name)+'?link='+hash+'&index='+f.id+'&play'};
        });
    }
    function serverCardMatch(entry, card) {
        if (!card || !entry) return false;
        var aliases = [card.title, card.original_title, card.name, card.original_name].map(norm).filter(function(a){return !!a;});
        var year = String(card.release_date || card.first_air_date || card.year || '').slice(0,4);
        return [entry.title, entry.name].map(norm).some(function(name){
            if (!name) return false;
            return aliases.some(function(alias){
                if (name === alias) return true;
                // With extra release metadata require the card's explicit year directly after title.
                return /^\d{4}$/.test(year) && (name === alias+' '+year || name.indexOf(alias+' '+year+' ') === 0);
            });
        });
    }
    function serverLibrary(back, again, card) {
        var base = localServer(setting('larik4k_server_url'));
        if (!base) {
            notify('Larik 4K: укажите локальный адрес TorrServer в настройках.');
            again(); return;
        }
        notify('TorrServer: подключение…');
        serverRequest(base,{action:'list'},function(err,data) {
            if (err || !Array.isArray(data)) {
                notify('TorrServer: '+(err || 'Неожиданный ответ'));
                again(); return;
            }
            var entries = data.slice(0,300).filter(function(e){return e && serverHash(e.hash);});
            function showList(all) {
                var filtered = card && !all ? entries.filter(function(e){return serverCardMatch(e,card);}) : entries;
                var items = filtered.map(function(e){
                    return {title:safeText(e.title || e.name || 'Видео'), entry:e, subtitle:'Сохранено на вашем сервере'};
                });
                if (card && !all) {
                    if (!filtered.length) items.push({title:'На домашнем сервере нет совпадений', empty:true});
                    items.push({title:'Вся домашняя библиотека', all:true});
                }
                items.push({title:'Обновить список', refresh:true});
                items.push({title:'Назад', back:true});
                picker(card && !all ? 'TorrServer — '+safeText(card.title || card.name) : 'TorrServer — библиотека',items,back,function(item){
                    if (item.refresh) return serverLibrary(back,again,all ? null : card);
                    if (item.back) return again();
                    if (item.all) return showList(true);
                    if (item.empty) return showList(false);
                    var entry = item.entry, files = serverFiles(base,entry.hash,entry);
                    function showFiles(list) {
                        if (!list.length) {
                            notify('TorrServer: нет доступных видеофайлов. Проверьте метаданные в веб-интерфейсе.');
                            showList(all); return;
                        }
                        list.push({title:'Назад',back:true});
                        picker('Выберите видеофайл',list,back,function(file){
                            if (file.back) showList(all); else play(file,back);
                        });
                    }
                    if (files.length) return showFiles(files);
                    serverRequest(base,{action:'get',hash:entry.hash},function(error,status){
                        if(error) {notify('TorrServer: '+error); showList(all); return;}
                        showFiles(serverFiles(base,entry.hash,status));
                    });
                });
            }
            notify('TorrServer: подключён · записей '+entries.length);
            showList();
        });
    }
    function menu(back, card) {
        back = back || 'menu';
        ++requestId;
        var items = [
            {title: card ? 'Найти фильм в открытом каталоге' : 'Открытые фильмы — онлайн', action:'open'},
            {title: card ? 'Найти в подключённом каталоге' : 'Подключённый каталог', action:'catalog'},
            {title: 'Смотреть по своему адресу', subtitle: 'MP4 / HLS из настроек Larik 4K', action:'direct'},
            {title: 'Диагностика кодеков', action:'diag'}
        ].concat(DEMOS).concat([{title:'Тест субтитров RU / EN', action:'subtest',
            subtitle:'8 секунд · включите нужную дорожку в плеере'}]);
        items.push({title:'TorrServer — домашняя библиотека', subtitle:'Видео, уже добавленные на ваш сервер',action:'server'});
        if (card) items.unshift({title:'Найти во всех каталогах', action:'allcatalog'});
        var again = function () { menu(back,card); };
        picker('Larik 4K · 0.5.1', items, back, function (item) {
            if (item.action === 'demo') play(item, back);
            else if (item.action === 'direct') play({title: 'Larik 4K — онлайн', url: setting('larik4k_stream_url')}, back);
            else if (item.action === 'diag') diagnostics(back);
            else if (item.action === 'server') serverLibrary(back,again,card);
            else if (item.action === 'subtest') play({title:'Larik 4K — тест субтитров',
                url:BASE+'larik-test-1080-avc.mp4',
                subtitles:subtitles([{url:BASE+'larik-test-ru.srt',language:'ru'},{url:BASE+'larik-test-en.srt',language:'en'}])},back);
            else if (item.action === 'open') openCatalog(back,card,again);
            else if (item.action === 'catalog') externalCatalog(back,card,again);
            else if (item.action === 'allcatalog') externalCatalog(back,card,again,true);
            else restore(back);
        });
    }
    function addNativeSource(holder,card) {
        if (!holder || !holder.find || holder.find('.larik4k-source').length) return false;
        var sources = holder.find('.buttons--container').first();
        if (!sources.length) return false;
        // The native Source menu builds its entries from the card's source buttons.
        // Leave the native menu and every other source handler intact.
        var button = $('<div class="full-start__button selector larik4k-source" data-subtitle="Larik 4K · домашний сервер"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h2M7 17.5h2M13 6.5h4M13 17.5h4"/></svg><span>TorrServer</span></div>');
        button.on('hover:enter',function(){
            ++requestId;
            serverLibrary('content',function(){restore('content');},card);
        });
        sources.append(button);
        return true;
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
                field: {name: 'Адреса JSON-каталогов', description: 'До 5 разрешённых HTTPS-каталогов через пробел или | (CORS)'}
            });
            Lampa.SettingsApi.addParam({
                component:'larik4k',
                param:{name:'larik4k_server_url',type:'input',values:'',default:'',placeholder:'http://192.168.1.131:8090'},
                field:{name:'Адрес домашнего TorrServer',description:'Локальный IPv4 и порт, без логина и пароля'}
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
            if (!holder || !holder.find) return;
            var card = (e.data && e.data.movie) || (e.object && e.object.movie) ||
                (e.object.activity && e.object.activity.movie);
            addNativeSource(holder,card);
            if (holder.find('.larik4k-card').length) return;
            var buttons = holder.find('.full-start-new__buttons, .full-start__buttons').first();
            if (!buttons.length) return;
            var button = $('<div class="full-start__button selector larik4k-card"><span>Larik 4K</span></div>');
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
