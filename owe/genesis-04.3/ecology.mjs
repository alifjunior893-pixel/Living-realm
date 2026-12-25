import {climate} from './geography.mjs';
export const species=[
{id:'lichen',name:'Stone lichen',role:'producer',habitats:['Ice','Tundra','Desert']},
{id:'grass',name:'Silvergrass',role:'producer',habitats:['Grassland','Forest','Desert','Tundra']},
{id:'tree',name:'Crownwood',role:'producer',habitats:['Forest','Tropical forest']},
{id:'grazer',name:'Plain grazer',role:'herbivore',food:'grass',habitats:['Grassland','Forest','Tundra','Desert']},
{id:'browser',name:'Canopy browser',role:'herbivore',food:'tree',habitats:['Forest','Tropical forest']},
{id:'hunter',name:'Dusk stalker',role:'predator',food:'grazer',habitats:['Grassland','Forest','Tundra','Desert']},
{id:'cat',name:'Crown prowler',role:'predator',food:'browser',habitats:['Forest','Tropical forest']},
{id:'algae',name:'Blue plankton',role:'producer',habitats:['Ocean']},
{id:'fish',name:'Silver shoal',role:'herbivore',food:'algae',habitats:['Ocean']},
{id:'ray',name:'Deep ray',role:'predator',food:'fish',habitats:['Ocean']}];
export function ecology(seed,years=100){if(!Number.isInteger(years)||years<0||years>1000)throw Error('Invalid years');const w=climate(seed);const history=[];for(const x of w.cells){const productivity=x.land?Math.max(.001,Math.min(1,x.rainMm/1200)*Math.max(.015,1-Math.abs(x.tempC-22)/50)):Math.max(.03,.35-Math.abs(x.lat)/400+(x.coast?.25:0));x.life=species.map(s=>{const suitable=s.habitats.includes(x.biome);return {id:s.id,capacity:suitable?Math.round(x.areaKm2*productivity*(s.role==='producer'?20:s.role==='herbivore'?2:.12)):0,count:0};});for(const p of x.life)p.count=Math.floor(p.capacity*.15);}
for(let y=1;y<=years;y++){for(const x of w.cells){const old=x.life.map(p=>p.count);for(let i=0;i<species.length;i++){const s=species[i],p=x.life[i];if(!p.capacity)continue;let limit=p.capacity;if(s.food)limit=Math.min(limit,Math.floor(old[species.findIndex(q=>q.id===s.food)]*(s.role==='predator'?.08:.2)));const growth=Math.round((limit-old[i])*(s.role==='producer'?.22:.12));p.count=Math.max(0,Math.min(p.capacity,old[i]+growth));}}if(y%10===0||y===years)history.push({year:y,counts:species.map((s,i)=>w.cells.reduce((n,x)=>n+x.life[i].count,0))});}return {...w,species,ecologyHistory:history,ecologyYears:years};}
