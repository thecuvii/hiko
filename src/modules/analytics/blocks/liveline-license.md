# Liveline source attribution and license

The Live snapshot SVG adapts the static drawing path from Benji Taylor's Liveline 0.0.7,
published from commit [`684021f8d8d79b06ed971da8d96de9a3c8fc174d`](https://github.com/benjitaylor/liveline/tree/684021f8d8d79b06ed971da8d96de9a3c8fc174d).

`create-live-analytics-spline-path.ts` adapts the upstream [Fritsch-Carlson spline algorithm](https://github.com/benjitaylor/liveline/blob/684021f8d8d79b06ed971da8d96de9a3c8fc174d/src/math/spline.ts)
to SVG path commands. `live-analytics-trend.tsx` retains the static presentation adapted from the upstream [line](https://github.com/benjitaylor/liveline/blob/684021f8d8d79b06ed971da8d96de9a3c8fc174d/src/draw/line.ts),
[endpoint dot](https://github.com/benjitaylor/liveline/blob/684021f8d8d79b06ed971da8d96de9a3c8fc174d/src/draw/dot.ts),
[zero reference line](https://github.com/benjitaylor/liveline/blob/684021f8d8d79b06ed971da8d96de9a3c8fc174d/src/draw/referenceLine.ts),
and [dark theme values](https://github.com/benjitaylor/liveline/blob/684021f8d8d79b06ed971da8d96de9a3c8fc174d/src/theme.ts).
The earlier canvas adaptation also used the upstream [pixel-ratio handling](https://github.com/benjitaylor/liveline/blob/684021f8d8d79b06ed971da8d96de9a3c8fc174d/src/canvas/dpr.ts);
the SVG renderer delegates display scaling to the browser.

Only the fixed snapshot behavior used by this page is retained: exact time/value bounds, a rounded monotone
stroke, flat extension to the snapshot end, dashed zero baseline and static endpoint dot. Streaming,
interpolation between updates, reveal animation, pulse, scrub, fill, theme generation, axes and other chart
modes are omitted. The application owns snapshot data, SVG geometry and accessible readings. This is
a local source adaptation, and does not use or patch the Liveline npm package.

## MIT License

Copyright (c) 2025-2026 Benji Taylor

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
