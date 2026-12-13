/* Runtime checks across real snapshot data; browser interactions are checked separately. */
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const base=JSON.parse(fs.readFileSync('analytics-data.json')),tools=JSON.parse(fs.readFileSync('analytics-tools-data.json'));
const research=JSON.parse(fs.readFileSync('research-data.json')),nfl=JSON.parse(fs.readFileSync('nflverse-data.json'));
const nodes=new Map();
function el(key){if(!nodes.has(key))nodes.set(key,{value:key==='#season'?'2026':key==='#manager'?'Seth':'',innerHTML:'',textContent:'',open:false,addEventListener(){},setAttribute(){},querySelectorAll(){return []},insertAdjacentHTML(position,content){this.innerHTML+=content},showModal(){this.open=true},close(){this.open=false},focus(){},classList:{add(){},toggle(){},contains(){return false}}});return nodes.get(key)}
const context={document:{querySelector:el,body:el('body')},localStorage:{getItem(){return null}},fetch:async path=>({ok:true,json:async()=>path.includes('tools-data')?tools:path.includes('research-data')?research:path.includes('nflverse-data')?nfl:base}),console,Date};
vm.createContext(context);vm.runInContext(fs.readFileSync('analytics.js','utf8'),context);vm.runInContext(fs.readFileSync('analytics-tools.js','utf8'),context);vm.runInContext(fs.readFileSync('research-extras.js','utf8'),context);vm.runInContext(fs.readFileSync('research-tools.js','utf8'),context);vm.runInContext(fs.readFileSync('research-ui.js','utf8'),context);vm.runInContext(fs.readFileSync('league-experience.js','utf8'),context);
setImmediate(()=>{
 for(const season of base.seasons)for(const team of season.teams)for(const tab of ['overview','power','schedule','bracket','nfl','rosters','trades','calculator','waivers','commissioner','players','utilization','positionsos','compare','format','dashboard']){
  el('#season').value=String(season.year);el('#manager').value=team.name;vm.runInContext(`labTab=${JSON.stringify(tab)};draw()`,context);
  assert.ok(el('#app').innerHTML.length>100,`${season.year} ${team.name} ${tab}`);
  assert.ok(!el('#app').innerHTML.includes('NaN'),`${tab} contains invalid number`);
 }
 const fixture={slots:['RB','FLEX'],profiles:{a:{baseline:20,positions:['RB']},b:{baseline:19,positions:['WR']},c:{baseline:10,positions:['RB']}}};
 context.fixture=fixture;assert.equal(vm.runInContext("assignLineup(fixture,['a','a','b','c']).total",context),39);
 fixture.slots=['QB','RB'];assert.equal(vm.runInContext("assignLineup(fixture,['a','b','c'])",context),null);assert.equal(vm.runInContext("assignLineup(fixture,['a','b','c'],true).total",context),20);assert.equal(vm.runInContext("assignLineup(fixture,['a','b','c'],true).missing.join(',')",context),'QB');
 el('#season').value='2026';vm.runInContext("openPlayer(Object.keys(ts().profiles)[0])",context);assert.ok(el('#playerContent').innerHTML.includes('Weekly scoring'));
 for(const panel of ['teams','qb','targets','matchups','schedule'])vm.runInContext(`nflPanel=${JSON.stringify(panel)};renderNFL(ts())`,context);
 assert.ok(Math.abs(vm.runInContext('chance({avg:140,sd:20},{avg:120,sd:30})+chance({avg:120,sd:30},{avg:140,sd:20})',context)-1)<1e-6);
 vm.runInContext("bracketChoices={q1:bracketState(ts()).q1.b.id}",context);assert.equal(vm.runInContext('bracketState(ts()).s1.b.id',context),vm.runInContext('bracketChoices.q1',context));
 const sum=vm.runInContext('ss().teams.reduce((v,t)=>v+scenarioWins(ts(),t.id,new Map([[ss().teams[0].id,5],[ss().teams[1].id,-5]])),0)',context);assert.ok(Math.abs(sum)<1e-6,'Scenario wins must conserve league wins');
 const sos=vm.runInContext('sosRows(nflYear(),"WR",11,17)',context);assert.equal(sos.length,32);assert.ok(sos.every(r=>r.weeks.length===7));
 assert.ok(vm.runInContext('formatTeams=10;formatQB=1;formatRB=2;formatWR=2;formatTE=1;renderFormat(ts())',context).includes('Points above cutoff'));
 assert.equal(vm.runInContext('new Set(researchGroups.flatMap(g=>g.tools)).size',context),16);
 assert.equal(vm.runInContext('researchGroupFor("calculator").id',context),'manage');
 const roster=vm.runInContext('renderRosters(ts())',context);assert.ok(roster.includes('Starter scoring by slot'));assert.ok(roster.includes('Recent scoring movers'));assert.ok(!roster.includes('Market value'));
 const models=vm.runInContext('rosterModels(ts())',context);for(const row of models){assert.equal(new Set(row.lineup.picks.map(p=>p.id)).size,row.lineup.picks.length);for(const slot of ['RB','WR']){const same=row.lineup.picks.filter(p=>p.slot===slot).sort((a,b)=>a.slotIndex-b.slotIndex);if(same.length>1)assert.ok(same[0].baseline>=same[1].baseline,'Primary slots should show highest baseline first')}}
 const dots=vm.runInContext('scatterChart(nflYear().players.slice(0,10),"target_share","Fixture")',context);assert.ok(dots.includes('data-dot-name'));assert.ok(dots.includes('tabindex="0"'));
 // Connected forecasts must conserve all tournament outcomes and be reproducible.
 el('#season').value='2026';el('#manager').value='Seth';
 const forecast=vm.runInContext('simulateLeague(ss(),{runs:1000})',context),again=vm.runInContext('simulateLeague(ss(),{runs:1000})',context);
 assert.equal(JSON.stringify(forecast),JSON.stringify(again));
 for(const [key,total] of [['playoff',6],['bye',2],['semis',4],['final',2],['title',1]])assert.ok(Math.abs(Object.values(forecast.teams).reduce((n,r)=>n+r[key],0)-total)<1e-8,key+' must conserve tournament places');
 for(const row of Object.values(forecast.teams)){assert.ok(Math.abs(row.finishes.reduce((a,b)=>a+b,0)-1)<1e-8);assert.ok(Math.abs(row.seeds.reduce((a,b)=>a+b,0)-1)<1e-8);for(const key of ['playoff','bye','semis','final','title'])assert.ok(row[key]>=0&&row[key]<=1)}
 const game=base.seasons.find(s=>s.year===2026).schedule[0];context.lockFixture=game;
 const locked=vm.runInContext('simulateLeague(ss(),{runs:1000,locks:{[gameKey(lockFixture)]:lockFixture.a}})',context);
 assert.equal(locked.conditional[0].aRuns,1000);assert.equal(locked.conditional[0].bRuns,0);
 const expectedWins=base.seasons.find(s=>s.year===2026).teams.reduce((n,t)=>n+t.wins+t.ties/2,0)+base.seasons.find(s=>s.year===2026).schedule.length;
 assert.ok(Math.abs(Object.values(locked.teams).reduce((n,r)=>n+r.wins,0)-expectedWins)<1e-8);
 assert.notEqual(JSON.stringify(forecast.teams),JSON.stringify(locked.teams));
 assert.ok(vm.runInContext('renderLeagueOutlook(ts())',context).includes('data-season-pick'));
 vm.runInContext("leagueView='bracket'",context);assert.ok(vm.runInContext('renderLeagueOutlook(ts())',context).includes('hqBracket'));
 vm.runInContext("leagueView='paths'",context);assert.ok(vm.runInContext('renderLeagueOutlook(ts())',context).includes('mutually exclusive'));
 console.log('Passed reproducible forecasts, forced results and tournament conservation.');
 console.log('Passed all 480 season/manager/tool renders, lineup assignment checks and player profile render.');
});
