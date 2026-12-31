import test from 'node:test';
import assert from 'node:assert/strict';
import {languages as l} from '../languages.js';
import {phrases} from '../daily.js';
import {conflict,subtotal,localTranslate,online,chunks,numbersDiffer,respectful} from '../engine.js';
import {escape,options,soundWave,pair} from '../ui.js';

test('Each direction has an aligned local phrasebook',()=>{
  assert.equal(Object.keys(l).length,40);
  for (const a in l) for (const b in l) {
    if(a===b)continue;
    const items=phrases(a,b);
    assert.equal(items.length, ['en-hi','hi-en'].includes(a+'-'+b)?63:13);
    for(const {source,target} of items){
      assert.ok(source&&target);
      assert.ok(localTranslate(source,a,b));
      assert.equal(numbersDiffer(source,target),false);
    }
  }
});
test('Everyday phrases and language changes',()=>{
  assert.equal(localTranslate('Thank you!', 'en','es'),'Gracias');
  assert.equal(localTranslate('Bonjour','fr','zh'),'你好');
  assert.equal(localTranslate('こんにちは','ja','hi'),'नमस्ते');
  assert.equal(localTranslate('नमस्ते','hi','ar'),'مرحبًا');
  assert.equal(localTranslate('Aap kaise ho','hi','en'),'How are you?');
  assert.equal(localTranslate('I need 17 metres of blue denim.','en','hi'),'मुझे 17 मीटर नीला डेनिम चाहिए।');
  assert.equal(localTranslate('arbitrary unknown words','en','hi'),null);
  assert.equal(respectful('Can I submit my assignment a day later?','en'),'May I please submit my assignment a day later?');
});
test('Check quantities and compare native digits',()=>{
  assert.deepEqual(conflict('मुझे पंद्रह मीटर नीला डेनिम चाहिए।','Fifty metres at ₹180 a metre?'),['15','50']);
  assert.equal(conflict('१५ मीटर','15 m'),null);
  assert.equal(numbersDiffer('₹180 at 15 m','१५ मीटर, ₹१८०'),false);
  assert.equal(numbersDiffer('15 kg','50 kg'),true);
  assert.equal(numbersDiffer('10.5','10.6'),true);
  assert.equal(numbersDiffer('7 days','tomorrow'),true);
});
test('Use decimal multiplication and reject ambiguous prices',()=>{
  assert.equal(subtotal('15','180'),'₹2,700');
  assert.equal(subtotal('५०','१८०'),'₹9,000');
  assert.equal(subtotal('1.5','2.35'),'₹3.53');
  for(const v of ['-2','2x','0','1e9','Infinity','0.001','2,000',''])assert.equal(subtotal(v,'1'),null);
});
test('Use UTF-8 bytes for provider limits',()=>{
  const text='सुप्रभात मित्र। '.repeat(50);
  assert.ok(chunks(text).length>1);
  for(const c of chunks(text))assert.ok(Buffer.byteLength(c)<=490);
  assert.throws(()=>chunks('अ'.repeat(200)),/length/);
});
test('Online response, language pair, quotas and errors',async t=>{
  const mock=t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(new URL(url).searchParams.get('langpair'),'de|fr');
    return Response.json({responseStatus:200,responseData:{translatedText:'L&#39;hôtel'}});
  });
  assert.equal(await online('Das Hotel','de','fr'),"L'hôtel");
  mock.mock.mockImplementation(async()=>new Response('',{status:429}));
  await assert.rejects(online('sample','en','hi'),/quota/);
  mock.mock.mockImplementation(async()=>Response.json({responseStatus:403,responseData:{translatedText:'Invalid source language'}}));
  await assert.rejects(online('sample','en','hi'),/unavailable/);
});
test('Labels, safe rendering and native language search',()=>{
  const en=s=>s;
  assert.equal(escape('<img onerror="test">'),'&lt;img onerror=&quot;test&quot;&gt;');
  assert.match(options('es',en,'தமிழ்'),/Tamil/);
  assert.match(options('es',en,'Español'),/Spanish/);
  assert.match(pair('en','hi',en),/Swap languages/);
  assert.ok(!soundWave().includes('NaN'));
  assert.equal(l.ar.dir,'rtl');
});

