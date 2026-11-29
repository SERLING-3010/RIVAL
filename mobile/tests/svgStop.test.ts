import assert from 'node:assert/strict';
import { test } from 'node:test';

import { stopPaint } from '../src/ui/components/svgStop.ts';

test('separa la transparencia de rgba para el degradado', () => {
  assert.deepEqual(stopPaint('rgba(255,255,255,0.45)'), { stopColor: 'rgb(255,255,255)', stopOpacity: 0.45 });
  assert.deepEqual(stopPaint('rgba(255, 255, 255, 0)'), { stopColor: 'rgb(255,255,255)', stopOpacity: 0 });
  assert.deepEqual(stopPaint('rgb(10,20,30)'), { stopColor: 'rgb(10,20,30)', stopOpacity: 1 });
});

test('transparent, hex con alfa y hex normal', () => {
  assert.equal(stopPaint('transparent').stopOpacity, 0);
  assert.deepEqual(stopPaint('#FFFFFF80'), { stopColor: '#FFFFFF', stopOpacity: 128 / 255 });
  assert.deepEqual(stopPaint('#C99A35'), { stopColor: '#C99A35', stopOpacity: 1 });
});
