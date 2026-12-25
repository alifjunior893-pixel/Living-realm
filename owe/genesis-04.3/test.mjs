import {simulate} from './model-migration.mjs';
import assert from 'node:assert/strict';
for(let i=0;i<20;i++){
 const seed='Genesis-'+String.fromCharCode(65+i),w=simulate(seed);
 for(const x of w.cells)for(const p of x.life)assert(Number.isFinite(p.count)&&p.count>=0&&p.count<=p.capacity+1e-6);
 for(let k=0;k<10;k++){let gone=false;for(const h of w.ecologyHistory){assert(Number.isFinite(h.counts[k])&&h.counts[k]>=0);if(gone)assert.equal(h.counts[k],0);if(h.counts[k]===0)gone=true;}}
 if(i===0){const replay=simulate(seed);assert.deepEqual(replay.ecologyHistory,w.ecologyHistory);}
 console.log(JSON.stringify({seed,model:'four-direction',counts:w.ecologyHistory.at(-1).counts,extinct:w.extinct}));
}
