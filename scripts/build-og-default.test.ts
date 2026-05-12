import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { OG_HEIGHT, OG_WIDTH, ogCardSvg, renderOgCard } from './build-og-default.ts';

describe('ogCardSvg', () => {
  it('is a 1200×630 SVG', () => {
    const svg = ogCardSvg();
    assert.match(svg, /^<svg\b/);
    assert.match(svg, new RegExp(`width="${OG_WIDTH}"`));
    assert.match(svg, new RegExp(`height="${OG_HEIGHT}"`));
    assert.equal(OG_WIDTH, 1200);
    assert.equal(OG_HEIGHT, 630);
  });

  it('carries the name and domain', () => {
    const svg = ogCardSvg();
    assert.match(svg, /David Lewis/);
    assert.match(svg, /david-lewis\.com/);
  });
});

describe('renderOgCard', () => {
  it('rasterises to a PNG at the card dimensions', async () => {
    const meta = await sharp(await renderOgCard()).metadata();
    assert.equal(meta.format, 'png');
    assert.equal(meta.width, OG_WIDTH);
    assert.equal(meta.height, OG_HEIGHT);
  });
});
