# Third-party notices

Grieta is MIT-licensed (see `LICENSE`). It uses the following third-party material.

## Icons: Lucide (ISC)
`src/components/icons/lucide.tsx` contains icons drawn in the style of Lucide, vendored locally.

ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Source: https://lucide.dev/license

## Fonts (SIL Open Font License 1.1)
Loaded through `next/font/google` in `src/app/layout.tsx`:
- Inter. Copyright 2020 The Inter Project Authors.
- Plus Jakarta Sans. Copyright 2020 The Plus Jakarta Sans Project Authors.

License text: https://openfontlicense.org

## Map and data
- OpenStreetMap tiles and Nominatim: © OpenStreetMap contributors, ODbL. https://www.openstreetmap.org/copyright
- USGS earthquake catalog: public domain, courtesy of the U.S. Geological Survey.
- NOAA NCEI Significant Earthquake Database: doi:10.7289/V5TD9V7K.
- Seismic zoning tables: national zoning (for example Peru E.030) transcribed as placeholders, not verified.

## Main libraries (each under its own license, see its package)
Next.js, React, Tailwind CSS, next-intl, Zod, Supabase JS, Leaflet and react-leaflet, `@react-pdf/renderer`, fast-check, Vitest, Playwright, axe-core. Run `npm ls --all` for the full list.
