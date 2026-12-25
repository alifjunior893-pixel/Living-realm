import {ecology,species} from './ecology.mjs';
// Biomass units. Annual synchronous trophic transfer, no resurrection.
export function simulate(seed,years=1000){const w=ecology(seed,0), n=w.cells.length,K=10;let a=new Float64Array(n*K),cap=new Float64Array(n*K),b=new Float64Array(n*K),loss=new Float64Array(n*K);const diets=[[],[],[],[0,1],[1,2],[3,4],[3,4],[],[7],[8]];const producers=[0,1,2,7];for(let i=0;i<n;i++)for(let k=0;k<K;k++){cap[i*K+k]=w.cells[i].life[k].capacity;a[i*K+k]=cap[i*K+k]*.15;}const history=[];let extinct=[];let prev=Array(K).fill(true);for(let y=1;y<=years;y++){loss.fill(0);for(let i=0;i<n;i++){let o=i*K;for(let k=0;k<K;k++){let j=o+k,v=a[j],c=cap[j];if(!c||!v){b[j]=0;continue;}if(!diets[k].length){b[j]=v+.65*v*(1-v/c);continue;}let food=0;for(let p of diets[k])food+=a[o+p];let demand=v*(k===5||k===6||k===9?.6:.8);let eaten=Math.min(demand,food*.08);for(let p of diets[k])if(food)loss[o+p]+=eaten*a[o+p]/food;let efficiency=k===5||k===6||k===9?.32:.45;b[j]=v*.82+eaten*efficiency;}}for(let j=0;j<a.length;j++){if(loss[j]>a[j]+1e-8)throw Error('overconsumption');b[j]=Math.max(0,Math.min(cap[j],b[j]-loss[j]));if(b[j]<1)b[j]=0;} // migration to suitable neighboring cells, conservative
// Four-neighbor migration from a frozen snapshot. Each receiver accepts at most its available capacity.
const delta=new Float64Array(n*K), incoming=new Float64Array(n*K), moves=[];
for(let i=0;i<n;i++){const x=w.cells[i], cols=w.planet.cols, rows=n/cols;
const neighbors=[x.r*cols+(x.c+1)%cols,x.r*cols+(x.c+cols-1)%cols];
if(x.r>0)neighbors.push(i-cols);if(x.r+1<rows)neighbors.push(i+cols);
for(let k=0;k<K;k++){if(producers.includes(k))continue;const j=i*K+k;if(b[j]<=10||!cap[j])continue;
const targets=neighbors.map(q=>q*K+k).filter(d=>cap[d]>0&&b[d]/cap[d]<b[j]/cap[j]*.7);
for(const d of targets){const m=Math.min(b[j]*.015/targets.length,cap[d]-b[d]);if(m>0){moves.push([j,d,m]);incoming[d]+=m;}}}}
for(const [j,d,m] of moves){const accepted=m*Math.min(1,(cap[d]-b[d])/incoming[d]);delta[j]-=accepted;delta[d]+=accepted;}
for(let j=0;j<b.length;j++){b[j]+=delta[j];if(b[j]<-1e-8||b[j]>cap[j]+1e-6)throw Error('migration bounds');}
 [a,b]=[b,a];if(y%25===0||y===years){let counts=Array(K).fill(0);for(let j=0;j<a.length;j++)counts[j%K]+=a[j];for(let k=0;k<K;k++){if(prev[k]&&counts[k]===0)extinct.push({year:y,id:species[k].id,cause:'net biomass loss'});prev[k]=counts[k]>0;}history.push({year:y,counts});}}for(let i=0;i<n;i++)for(let k=0;k<K;k++)w.cells[i].life[k].count=a[i*K+k];return {...w,ecologyHistory:history,ecologyYears:years,extinct};}
