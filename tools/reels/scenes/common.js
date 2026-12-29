const plan=require('../../../src/game/founders/hillsPlan.json');
const src=require('fs').readFileSync(require('path').join(__dirname,'../../../src/game/founders/monuments.ts'),'utf8');
const park={};for(const m of src.matchAll(/id: "(\w+)"[^}]*?dx: ([-\d.]+)[^}]*?dy: ([-\d.]+)/g))park[m[1]]=[+m[2],+m[3]];
exports.data={P:{x:378,y:228.5},mid:{x:347.9,y:232.2},m:{...park,...plan.monuments}};
