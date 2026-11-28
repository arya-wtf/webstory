# Style: `pixel`

A 16-bit side-scrolling game: hard pixels, a limited palette, parallax layers like a console platformer. Adapted from the spirit of arya-taste `y2k-vaporwave`; new to this skill.

**Fits:** games, childhood memories, nostalgia, playful brand stories, anything for kids.

**Built with it:** Not yet. The horizontal direction suits it best (that is how those games scrolled).

## Commit to
A console era and palette size ("16-bit, 32 colours, SNES-era platformer").

## Codex style block
```
Style: 16-bit pixel art sprite on a strict pixel grid, every edge made of square pixels, no anti-aliasing,
no blur, no gradients, limited palette of <N> colours: <hex list>. Crisp 1-pixel dark outline around the
whole subject. No green anywhere on the subject.
```

## Page
- Resize renders by whole multiples only and set `image-rendering: pixelated` on `.it`, `.pm__img`, `.hero__img`.
- Type: a pixel display (Press Start 2P, Silkscreen) for labels and titles only + a readable sans or mono for paragraphs.
- Texture: subtle `scanlines` or none.
- Light: `multiply` with short transitions between keyframes so the sky snaps between colours.
- Motion character: stepped. Bounces in two or three frames, coins and sparkles as particles.
