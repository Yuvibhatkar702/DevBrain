import { it } from 'node:test';
import assert from 'node:assert/strict';
import { conversation, runTask } from '../../client/src/lib/deviceTasks.js';
import { AiService } from '../src/services/ai.service.js';

it('keeps the latest question and numbered source when limiting long history',()=>{
  const turns = Array.from({length:12},(_,i)=>({role:'user',content:'turn '+i}));
  const input = conversation(turns,'[5] source');
  assert.ok(input.endsWith('turn 11'));
  assert.ok(input.includes('[5] source'));
  assert.ok(!input.includes('turn 0'));
});
it('returns the existing chat envelope contents with a browser generator',async()=>{
  const result = await runTask(async (_,input)=>input.endsWith('React')?'Library':'Unexpected','chat',
    {messages:[{role:'user',content:'React'}]});
  assert.deepEqual(result,{reply:'Library'});
});
it('retries invalid device JSON only once and validates all five quiz answers',async()=>{
  let attempts = 0;
  const item = {question:'2+2?',options:['1','2','3','4'],correctIndex:3,explanation:'Four'};
  const questions = Array(5).fill(item);
  const result = await runTask(async()=>++attempts===1?'{}':JSON.stringify({questions}),'quiz',{topic:'Addition'});
  assert.equal(attempts,2);
  assert.deepEqual(result,{questions});
  await assert.rejects(()=>runTask(async()=>JSON.stringify({questions:Array(5).fill({...item,correctIndex:4})}),'quiz',{}),/incomplete/);
});
it('propagates cancellation immediately',async()=>{
  let attempts = 0;
  await assert.rejects(()=>runTask(async()=>{attempts++;throw new Error('Stopped')},'ask',{}),/Stopped/);
  assert.equal(attempts,1);
});
it('validates map, plan and interview structures',async()=>{
  const fixtures = {
    map:{branches:[{label:'A',points:['a']},{label:'B',points:['b']}]},
    plan:{tasks:[{title:'Practice Java',priority:'high'}]},
    ask:{question:'What is React?',focusArea:'UI',hint:'Components'},
    evaluate:{score:8,verdict:'Good',strengths:['clear'],missingPoints:[],idealAnswer:'A UI library',followUpQuestion:'What is JSX?'}
  };
  for(const [kind,value] of Object.entries(fixtures)){
    assert.deepEqual(await runTask(async()=>JSON.stringify(value),kind,{}),value);
  }
});
it('extracts source notes without an API key or model',()=>{
  const pack = AiService.extractNotes('React','React is a library for creating user interfaces.');
  assert.equal(pack.sourceMode,'local-extractor');
  assert.ok(pack.flashcards.length);
});
