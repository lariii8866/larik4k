/* Larik 4K 0.1.3 — LG webOS / Lampa compatibility prototype.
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
    function menu(back) {
        back = back || 'menu';
        picker('Larik 4K · 0.1.3', DEMOS.concat([
            {title: 'Смотреть по своему адресу', subtitle: 'MP4 / HLS из настроек Larik 4K', action: 'direct'},
            {title: 'Диагностика кодеков', action: 'diag'}
        ]), back, function (item) {
            if (item.action === 'demo') play(item, back);
            else if (item.action === 'direct') play({title: 'Larik 4K — онлайн', url: setting('larik4k_stream_url')}, back);
            else if (item.action === 'diag') diagnostics(back);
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
            button.on('hover:enter', function () { menu('content'); });
            buttons.append(button);
        });
    }
    if (window.appready) init();
    else if (Lampa.Listener && Lampa.Listener.follow) Lampa.Listener.follow('app', function (e) {
        if (e && e.type === 'ready') init();
    });
})();
