# Lisanslar

> **Görev:** FE-11 · 3D ikon seti ve ikon bileşenleri (#11)

MENTRIA'da kullanılan üçüncü taraf görsel varlıklar ve lisansları. Hepsi ticari kullanıma uygundur.

| Varlık                    | Nerede                                        | Lisans                              | Kaynak                                        |
| ------------------------- | --------------------------------------------- | ----------------------------------- | --------------------------------------------- |
| Microsoft Fluent Emoji 3D | `src/assets/icons3d/*.webp` (30 ikon)         | MIT                                 | <https://github.com/microsoft/fluentui-emoji> |
| Lucide React              | Çizgi ikonlar (`lucide-react` paketi)         | ISC (bazı ikonlar Feather'dan, MIT) | <https://lucide.dev>                          |
| Plus Jakarta Sans         | Font (`@fontsource/plus-jakarta-sans` paketi) | SIL Open Font License 1.1           | <https://github.com/tokotype/PlusJakartaSans> |

## Microsoft Fluent Emoji 3D

- **Lisans:** MIT
- **Kullanılan sürüm:** `microsoft/fluentui-emoji` deposu, commit `1ffb34c`
- **Yapılan değişiklik:** Orijinal 256 px PNG dosyaları 64 px ve 128 px'e küçültülüp WebP'ye dönüştürüldü. İçerikte başka değişiklik yok.
- Hangi ikonun hangi Fluent dosyasından geldiği: [ikon-listesi.md](ikon-listesi.md) → "Fluent kaynak adı" sütunu.

```text
MIT License

Copyright (c) Microsoft Corporation.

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
SOFTWARE
```

## Lucide React

- **Lisans:** ISC. Bazı ikonlar (ör. `x`, `search`, `chevron-*`) Feather projesinden türetilmiştir ve MIT lisanslıdır.
- Paket `node_modules/lucide-react/LICENSE` dosyasıyla birlikte gelir; tam metin ve Feather'dan türeyen ikon listesi: <https://github.com/lucide-icons/lucide/blob/main/LICENSE>

```text
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
```

## Plus Jakarta Sans

- **Lisans:** SIL Open Font License 1.1. Font, web sitelerinde ve uygulamalarda ücretsiz kullanılabilir; yalnızca font dosyalarının tek başına satılması yasaktır.
- Paket `node_modules/@fontsource/plus-jakarta-sans/LICENSE` dosyasıyla birlikte gelir.
