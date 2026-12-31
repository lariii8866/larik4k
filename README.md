# Larik 4K

Lampa plugin for LG webOS TV, developed for LG 55UQ75006LF (webOS 22). No root changes are required.

## Installation

Add the following URL in Lampa's plugin settings, then restart Lampa:

```
https://lariii8866.github.io/larik4k/larik4k.js?v=040
```

Open **Larik 4K** in the main menu. The open-film catalog uses a built-in snapshot of the completed Wikimedia Commons VP9 transcodes and streams original-host variants without requesting the metadata API at playback time. The first three Blender Foundation open movies were: [Big Buck Bunny](https://commons.wikimedia.org/wiki/File:Big_Buck_Bunny_4K.webm), [Sintel](https://commons.wikimedia.org/wiki/File:Sintel_movie_4K.webm), and [Tears of Steel](https://commons.wikimedia.org/wiki/File:Tears_of_Steel_in_4k_-_Official_Blender_Foundation_release.webm). The expanded catalog now contains 22 items including six with UHD variants. Browse by quality, films, animation, the three Caminandes episodes and historical anime. See [open-catalog-sources.json](open-catalog-sources.json) for each source and its listed presets. The source pages provide credits, licensing and language information. New streams have not yet been device-tested. Modern licensed commercial catalogs are not bundled.

The custom JSON catalog supports authorized movie and episode streams. Configure up to five HTTPS URLs separated by spaces or a pipe (|) in Settings → Larik 4K. See [catalog-example.json](catalog-example.json) for the format. Catalogs are fetched in parallel; successful sources remain usable if others fail. Matching external entries with the same TMDB ID (or exact title/year) and episode are combined. From a movie card, “Найти во всех каталогах” searches both the local and configured catalogs. The server must permit CORS requests from the app. Entries match movie cards by TMDB ID when available, otherwise by normalized title and year. Stream links must be directly playable HTTPS URLs. Quality labels reflect declared metadata, not proof of actual decoder output. The highest resolution tier is listed first, with HEVC preferred within each tier. Choose a lower-quality variant manually if playback fails. The player runs without modifying DRM or accessing paid sources.

## Verification

Three synthetic silent clips (1080p AVC, 2160p AVC and 2160p HEVC) were successfully opened on the target TV by its owner. The new external catalog and long-duration playback still require device verification.
Run the mocked regression tests with `node larik4k.test.cjs`. These do not simulate the TV decoder or contact external hosts.

## Changelog

- 0.1.1 — fixed plugin detection; received HTTP/status 200 in Lampa.
- 0.1.2 — fixed undefined values in the settings input parameter.
- 0.1.3 — replaced unreliable external test URL with self-hosted synthetic clips; all three opened on the target TV.
- 0.2.0 — open-film catalog, authorized JSON catalog, card matching, quality and codec ordering, error handling and regression tests.

- 0.2.1 — fixed the metadata timeout reported on the target TV by moving the open-film quality list into the plugin. Direct stream availability, WebM audio and playback on the target TV still need verification.

- 0.3.0 — expand the open catalog to 14 items, add six category filters, three Caminandes episodes, and a source manifest. Keep existing playback and manual quality selection unchanged.

- 0.3.1 — add automatic best-quality selection (720p minimum for automatic choice), Russian audio preference at equal resolution, separate Russian/English choices where declared, and external RU/EN subtitle metadata passed to Lampa. Includes original bilingual SRT test fixtures; TV subtitle rendering must still be verified. No change to buffering.

Sintel exposes RU/EN subtitle links via Wikimedia's TimedText endpoint (experimental, may time out on TV). The local SRT test avoids Wikimedia and isolates Lampa subtitle rendering.

- 0.4.0 — expand to 22 open videos, including five new Blender shorts and three archival films; add parallel multi-catalog loading, partial failure handling and combined card search. WikiFlix was not integrated because its metadata service returned HTTP 503 during evaluation. No new streams were played on a TV during this update. SINGULARITY uses the verified 1080p VP9 profile rather than its untested AV1 UHD original.
