import {it,afterEach,mock} from 'node:test';
import assert from 'node:assert/strict';
import {selectPassages} from '../src/services/material.js';
import {AiService} from '../src/services/ai.service.js';
import {review,weakTopics,type Score} from '../../client/src/pages/tutor/learning.js';

afterEach(()=>mock.restoreAll());
it('ranks later passages and retains stable reference numbers',()=>{
  const text = 'irrelevant '.repeat(400)+' React hooks maintain component state.';
  const matches = selectPassages(text,'How does React state work?');
  assert.equal(matches.length,3);
  assert.ok(matches.at(-1)!.number>3);
  assert.match(matches.map(p=>p.content).join(' '),/React hooks maintain component state/);
  assert.deepEqual(selectPassages('  ','topic'),[]);
});
it('bounds passage sizes for unbroken input',()=>{
  assert.equal(selectPassages('a'.repeat(12000),'hello').length,3);
  assert.ok(selectPassages('a'.repeat(12000),'hello').every(p=>p.content.length<=740));
});
it('resets missed cards and caps review intervals',()=>{
  const c={front:'a',back:'b',topic:'T',level:0,due:0};
  assert.equal(review(c,true,0).due,86400000);
  assert.equal(review({...c,level:5},false,1).due,600001);
  assert.equal(review({...c,level:5},true,0).due,30*86400000);
});
it('combines interview and quiz scores using the five most recent results',()=>{
  const rows:Score[]=[50,50,50,50,100,100].map((percent,i)=>({
    kind:i%2?'Quiz':'Interview',topic:i%2?'React':'react ',percent,at:10-i,detail:''
  }));
  assert.deepEqual(weakTopics([...rows,{...rows[0],topic:'JS',percent:70}]),[{topic:'react',average:60}]);
});
it('accepts structured maps and reports transport health without content',async()=>{
  const branches=[{label:'Props',points:['Inputs']},{label:'State',points:['Updates']}];
  mock.method(globalThis,'fetch',async()=>Response.json({choices:[{message:{content:JSON.stringify({branches})}}]}));
  assert.deepEqual(await AiService.mindMap('React','private note'),{branches});
  assert.equal(AiService.health().last?.status,'Responded');
  assert.ok(!JSON.stringify(AiService.health()).includes('private note'));
});
it('rejects malformed maps',async()=>{
  mock.method(globalThis,'fetch',async()=>Response.json({choices:[{message:{content:'{"branches":[]}'}}]}));
  await assert.rejects(()=>AiService.mindMap('React',''),{statusCode:502});
});
