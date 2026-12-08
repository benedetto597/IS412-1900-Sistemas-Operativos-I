const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const { generarProceso } = require('../js/procesos.js');

const seq = (...values) => {
  let i = 0;
  return () => values[i++ % values.length];
};

test('ids follow the number of existing processes', () => {
  assert.strictEqual(generarProceso('84', 0).Id, 1000);
  assert.strictEqual(generarProceso('84', 4).Id, 5000);
});

test('shape and types match the PHP response', () => {
  const p = generarProceso('84', 0);
  assert.deepStrictEqual(Object.keys(p).sort(), ['Bloqueo', 'Estado', 'Evento', 'Id', 'Instrucciones', 'Prioridad']);
  for (const v of Object.values(p)) assert.ok(Number.isInteger(v));
  assert.strictEqual(p.Estado, 0);
  assert.strictEqual(p.Instrucciones, 84);
});

test('boundaries of the random values', () => {
  const low = generarProceso(41, 0, () => 0);
  assert.strictEqual(low.Prioridad, 1);
  assert.strictEqual(low.Evento, 0);
  assert.strictEqual(low.Bloqueo, 0);
  const high = generarProceso(999, 0, () => 0.999999);
  assert.strictEqual(high.Prioridad, 3);
  assert.strictEqual(high.Evento, 2);
  assert.strictEqual(high.Bloqueo, 969);
});

test('ranges hold over many draws', () => {
  const events = new Set();
  for (let i = 0; i < 3000; i++) {
    const p = generarProceso('41', 0);
    assert.ok(p.Prioridad >= 1 && p.Prioridad <= 3);
    events.add(p.Evento);
    if (p.Evento === 0) assert.strictEqual(p.Bloqueo, 0);
    else assert.ok(p.Bloqueo >= 1 && p.Bloqueo <= 11);
  }
  assert.deepStrictEqual([...events].sort(), [0, 1, 2]);
});

test('no PHP or server calls remain', () => {
  assert.ok(!fs.existsSync(path.join(root, 'php')));
  assert.ok(!fs.existsSync(path.join(root, 'procesos.json')));
  assert.ok(!/\.php|\$\.ajax|fetch\(|XMLHttpRequest/.test(read('js/controlador.js')));
});

test('every local asset referenced by index.html exists', () => {
  const html = read('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)]
    .map((m) => m[1])
    .filter((u) => !/^(https?:|data:|\/\/)/.test(u));
  assert.ok(refs.includes('js/procesos.js'));
  assert.ok(html.indexOf('js/procesos.js') < html.indexOf('js/controlador.js'));
  for (const ref of refs) assert.ok(fs.existsSync(path.join(root, ref)), ref);
});

test('no personal identifiers in the page', () => {
  const html = read('index.html');
  assert.ok(!/\b20\d{9}\b/.test(html));
  assert.ok(!/Emerson|Ochoa|Odin|Juarez|Wendys|Ramirez|Sandoval/.test(html));
  assert.ok(html.includes('Edgar Benedetto'));
});
