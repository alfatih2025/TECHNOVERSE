import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source=await readFile(new URL('../src/features/programming/services/programAdapter.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const adapter=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);

test('executes allow-listed serial, variable, condition, and bounded repeat blocks',async()=>{
  const program={schemaVersion:1,instructions:[
    {type:'set-number',name:'counter',value:4},
    {type:'repeat',count:2,body:[
      {type:'serial-print',message:'tick'},
      {type:'if-number',name:'counter',operator:'>',value:2,thenBody:[{type:'serial-print-variable',name:'counter'}],elseBody:[]},
    ]},
  ]};
  const events=[];
  const result=await adapter.executeEducationalProgram(program,event=>events.push(event),new AbortController().signal);
  assert.deepEqual(events.map(event=>event.message),['tick','4','tick','4']);
  assert.equal(result.serialEvents,4);
  assert.ok(result.executedInstructions<=10);
});

test('generates readable educational C++ from the same instruction representation',()=>{
  assert.equal(adapter.generateEducationalCode([{type:'serial-print',message:'hello'},{type:'delay',milliseconds:50}]),'Serial.println(\"hello\");\ndelay(50);');
});

test('rejects hardware calls until the adapter is connected to the simulator',()=>{
  assert.throws(()=>adapter.validateProgram({schemaVersion:1,instructions:[{type:'digital-write',pin:13,value:'HIGH'}]}),/belum terhubung ke simulator Phase 4/);
});

test('rejects unsupported blocks instead of silently ignoring them',()=>{
  assert.throws(()=>adapter.validateProgram({schemaVersion:1,instructions:[{type:'unsupported',blockType:'analog_read'}]}),/belum didukung/);
});

test('enforces repeat and delay limits',()=>{
  assert.throws(()=>adapter.validateProgram({schemaVersion:1,instructions:[{type:'repeat',count:101,body:[]}]}),/iterasi dibatasi/);
  assert.throws(()=>adapter.validateProgram({schemaVersion:1,instructions:[{type:'delay',milliseconds:2001}]}),/Delay harus/);
});

test('supports cancellation during a delay',async()=>{
  const controller=new AbortController();
  const execution=adapter.executeEducationalProgram({schemaVersion:1,instructions:[{type:'delay',milliseconds:1000}]},()=>{},controller.signal);
  setTimeout(()=>controller.abort(),10);
  await assert.rejects(execution,{name:'AbortError'});
});

test('bounds serial output history per run',async()=>{
  const program={schemaVersion:1,instructions:[{type:'serial-print',message:'a'},{type:'serial-print',message:'b'}]};
  await assert.rejects(adapter.executeEducationalProgram(program,()=>{},new AbortController().signal,{maxInstructions:20,maxLoopIterations:10,maxDelayMs:100,maxWallTimeMs:100,maxSerialEvents:1}),/Output serial mencapai batas/);
});
