// Runs the film without drawing it and writes every sound it asks for, with story times, to events.json.
const fs = require('fs'), vm = require('vm'), D = __dirname, C = JSON.parse(fs.readFileSync(D + '/cues.json')), x = vm.createContext({Math, console});
vm.runInContext(fs.readFileSync(D + '/film.js', 'utf8') + '\n;globalThis.go = C => { const s = makeSim(C); for (let i = 0, n = frames(C); i < n; i++) s.step(); return s.log; }', x);
const log = x.go(C); fs.writeFileSync(D + '/events.json', JSON.stringify(log)); console.log(log.length, 'sounds:', [...new Set(log.map(e => e[1]))].join(' '));
