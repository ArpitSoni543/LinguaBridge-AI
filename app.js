import {phrases,groups} from "./daily.js";
import {icon} from './assets/icons.js';
import {languages as langs,shortcuts} from './languages.js';
import {escape as e,button as btn,pair,name,options,soundWave,pronunciation} from './ui.js';
import {conflict,numbersDiffer,localTranslate,online,subtotal,respectful,phraseIndex} from './engine.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const sheet=$('#sheet'), main=$('#main');
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('lb.'+key))??fallback}catch{return fallback}};
const save=(key,val)=>{try{localStorage.setItem('lb.'+key,JSON.stringify(val));return true}catch{return false}};
const prefs={hindi:false,speed:1,large:false,auto:false,onlyLocal:false,...read('prefs',{})};
const t=(en,hi)=>prefs.hindi?hi:en;
const label=c=>name(c,prefs.hindi);
const modes=['translate','conversation','order'];
const mode=()=>modes.includes(location.hash.slice(1))?location.hash.slice(1):'translate';
let a='en', b='hi', page=mode(), initial=true, deck=0;
let source=langs[a].phrases[0], target=langs[b].phrases[0], engine='book';
let saved=read('saved',[]).filter(item=>Object.hasOwn(langs,item.a)&&Object.hasOwn(langs,item.b));
let history=[],chat=[],draft='',side='a',editing=false;
let busy=false, job=0, ctl, speaker, speech, timer, lastActive, answer, panelType, recording, micOK=false, consent=false;
let disagreement=null;
function orderExample(){return {en:'Blue denim',hi:'नीला डेनिम',qty:'15',rate:'180',unit:'m',date:'',buy:false,sell:false,example:true}}
let order=orderExample();
const unitLabel={m:['metres','मीटर'],kg:['kilograms','किलोग्राम'],pc:['pieces','नग'],l:['litres','लीटर']};
const wave=soundWave();
const totalCount=Object.keys(langs).length;
const navItems=()=>[['translate','Languages',t('Translate','अनुवाद')],['conversation','MessagesSquare',t('Conversation','बातचीत')],['order','ClipboardCheck',t('Order check','ऑर्डर जाँच')]];
const recent=()=>({a,b,source,target,engine});
const same=(x,y)=>['a','b','source','target'].every(k=>x[k]===y[k]);
const isSaved=()=>saved.some(row=>same(row,recent()));
const closeBtn=()=>btn('close','X',t('Close','बंद करें'));
const action=(id,text,symbol='',type='primary',extra='')=>btn(id,symbol,text,type,true,extra);
function notify(text){
 if(sheet.open){
  let info=$('#modal-status');
  if(!info){info=document.createElement('div');info.id='modal-status';info.className='error-text spaced';info.setAttribute('role','status');$('#inside').append(info)}
  info.textContent=text;return;
 }
  const node=$('#toast');node.textContent=text;node.hidden=false;clearTimeout(timer);
  timer=setTimeout(()=>node.hidden=true,4400);
}
function message(text='',warn=false){
 const node=$('#message');
 if(!node)return;
 node.className=warn?'alert':'status';node.hidden=!text;
 node.textContent=text;
}
function dialog(kind,title,content){
  if(sheet.open)closeDialog();
  panelType=kind;
  $('#inside').innerHTML=`<div class="spread"><h2 id="sheet-title">${e(title)}</h2>${closeBtn()}</div>${content}`;
  sheet.showModal();
}
function closeDialog(value=false){
 if(panelType==='book')stopSound();
 const done=answer;answer=null;
 if(sheet.open)sheet.close();
 $('#inside').replaceChildren();panelType='';
 done?.(value);
}
function ask(title,text,yes){
 return new Promise(resolve=>{
  dialog('ask',title,`<p>${text}</p><div class="inline">${action('close',t('Cancel','रद्द करें'),'','ghost')}${action('accept',yes)}</div>`);
  answer=resolve;
 });
}
sheet.addEventListener('cancel',ev=>{ev.preventDefault();closeDialog()});
sheet.addEventListener('click',ev=>{if(ev.target===sheet)closeDialog()});
function shell(){
  document.documentElement.lang=t('en','hi');
  document.body.classList.toggle('large',prefs.large);
  $('#nav').innerHTML=navItems().map(([key,sym,title])=>`<a href="#${key}" ${key===page?'class="active" aria-current="page"':''}>${icon(sym,19)}${title}</a>`).join('');
  $('#controls').innerHTML=action('locale',t('हिंदी','English'),'Globe','langtoggle')+'<i class="divider"></i>'+btn('settings','Settings',t('Settings','सेटिंग'));
  $('#foot').innerHTML=action('privacy',t('Privacy & data','आपकी जानकारी'),'ShieldCheck','foot-btn')+'<i class="divider"></i>'+action('keys',t('Keyboard shortcuts','कीबोर्ड के बटन'),'Keyboard','foot-btn');
  const heading=[t('Voice translator','बोलकर अनुवाद करें'),t('Conversation','आमने-सामने बातचीत'),t('Order check','ऑर्डर की जाँच')][modes.indexOf(page)];
  document.title='LinguaBridge AI · '+heading;
  const tools=page==='translate'?action('history',t('History','इतिहास'),'History','history')+action('saved',t('Saved','सहेजे गए'),'Bookmark','saved'):
    page==='conversation'?action('end',t('End chat','बातचीत मिटाएँ'),'Trash2','end'):
      action('new-order',t('New order','नया ऑर्डर'),'Plus','new-order');
  main.innerHTML=`<div class="title-row"><h1>${heading}</h1><div class="tools">${tools}</div></div><section class="panel">${page==='order'?orderHTML():pair(a,b,t)+(page==='translate'?editor():conversation())}<div id="message" role="status" hidden></div></section><div id="quick"></div>`;
  if(page==='translate'){
    $('#src').value=source;$('#dest').value=target;sync();
  }else if(page==='conversation'){ chatView() }else updateReview();
  quick();
}
function editor(){
 const user=t('Type or paste text…','लिखें या चिपकाएँ…');
 const output=t('Translation','अनुवाद');
 return `<div class="workspace">
   <div class="field from"><textarea id="src" aria-label="${t('Text to translate','अनुवाद के लिए लिखें')}" lang="${a}" dir="${langs[a].dir}" class="words" rows="1" maxlength="1000" placeholder="${user}" spellcheck="false"></textarea>
   <div class="roman" id="readingA"></div>${btn('clear','X',t('Clear text','लिखा हुआ मिटाएँ'),'icon corner')}</div>
   <div class="field to"><textarea id="dest" aria-label="${output}" lang="${b}" dir="${langs[b].dir}" class="words" rows="1" maxlength="3500" placeholder="${output}" readonly></textarea>
   <div class="roman" id="readingB"></div>${btn('favorite','Bookmark',t('Save translation','अनुवाद सहेजें'),'icon corner')}</div>
   <div class="sound">${wave}<button class="mic" data-act="mic" aria-label="${t('Start voice input','बोलना शुरू करें')}">${icon('Mic',33)}</button><div class="miclabel">${t('Tap to speak','बोलने के लिए दबाएँ')}</div></div>
   <div class="actions left">
     ${btn('play-a','Volume2',t('Listen to original','मूल बात सुनें'))}
     ${btn('copy-a','Copy',t('Copy original','मूल बात कॉपी करें'))}<i class="divider"></i>
     ${action('paste',t('Paste','चिपकाएँ'),'ClipboardPaste','flat')}
     ${action('run',t('Translate','अनुवाद करें'),'ArrowRight','primary run')}
   </div>
   <div class="actions right">
    ${action('play-b',t('Listen','सुनें'),'Volume2','flat listen')}
    ${btn('rewrite','WandSparkles',t('Writing assistant','संदेश सुधारें'))}
    ${btn('edit','PenLine',t('Edit translation','अनुवाद सुधारें'))}
    <i class="divider"></i>
    ${btn('copy','Copy',t('Copy translation','अनुवाद कॉपी करें'))}
    ${btn('share','Share2',t('Share translation','अनुवाद साझा करें'))}
   </div>
 </div><div id="numbers" class="alert" role="alert" hidden></div>`;
}
const actEl=key=>$('[data-act="'+key+'"]');
function fitText(node){
 if(!node)return;
 node.style.height='auto';node.style.height=(node.scrollHeight+2)+'px';
}
function sync(){
 if(page!=='translate'||!$('#src'))return;
 const dest=$('#dest');
 if(dest.value!==target)dest.value=target;
 dest.readOnly=!editing;dest.classList.toggle('editing',editing);
 const s=actEl('favorite');
 s.classList.toggle('on',isSaved());s.setAttribute('aria-pressed',String(isSaved()));
 s.title=s.ariaLabel=isSaved()?t('Remove from saved','सहेजी हुई सूची से हटाएँ'):t('Save translation','अनुवाद सहेजें');
 $('#readingA').textContent=pronunciation(a,source);
 $('#readingB').textContent=pronunciation(b,target);
 actEl('clear').hidden=!source;
 actEl('run').hidden=!!target||!source.trim();
 actEl('run').disabled=busy||!!recording;
 for(const key of ['play-a','copy-a'])actEl(key).disabled=!source.trim()||!!recording;
 const mismatch=target&&numbersDiffer(source,target);
 for(const key of ['play-b','copy','share','favorite','rewrite','edit']){
   actEl(key).disabled=(!target.trim()&&!editing)||!!recording||busy||((mismatch||editing)&&key!=='edit');
 }
 const edit=actEl('edit');
 edit.innerHTML=icon(editing?'Check':'PenLine');
 edit.title=edit.ariaLabel=editing?t('Finish editing','सुधार पूरा करें'):t('Edit translation','अनुवाद सुधारें');
 $('#numbers').hidden=!mismatch;
 if(mismatch)$('#numbers').textContent=t('Numbers differ. Edit the translation or the original to match before sharing or playback.','संख्याएँ अलग हैं। सुनने या साझा करने से पहले दोनों का मिलान करके सुधारें।');
 fitText($('#src'));fitText(dest);
}
function quick(){
 const block=$('#quick');
 if(page==='order'){block.innerHTML='<p class="under">'+t('Checks record a review on this device. No payment or order is placed.','यह केवल इसी फ़ोन पर जानकारी की जाँच है। कोई भुगतान या ऑर्डर नहीं होगा।')+'</p>';return}
 const f=page==='conversation'&&side==='b'?b:a,r=f===a?b:a;
 const ids=[[1,2,3],[4,5,6],[7,8,0],[9,10,11]][deck];
 block.innerHTML=`<div class="section-row"><div class="inline quick-start"><h2>${t('Quick phrases','रोज़मर्रा के वाक्य')}</h2>${action('book',t('Phrasebook','वाक्य सूची'),'BookOpen','text-link openbook')}</div>${action('shuffle',t('Shuffle','और दिखाएँ'),'Shuffle','text-link')}</div><div class="phrases">`+
 ids.map(i=>`<button class="phrase" data-act="phrase" data-index="${i}"><span class="pict">${icon(shortcuts[i],23)}</span><span class="lines"><span lang="${f}" dir="${langs[f].dir}">${e(langs[f].phrases[i])}</span><small lang="${r}" dir="${langs[r].dir}">${e(langs[r].phrases[i])}</small></span>${icon('MoveUpRight',17)}</button>`).join('')+'</div>';
}
function setExample(i,remember=true){
 cancelJobs();editing=false;initial=!remember;
 source=langs[a].phrases[i];target=langs[b].phrases[i];engine='book';
 if(remember)rememberTurn(recent());
 shell();
}
function rememberTurn(turn){
 history=[turn,...history.filter(row=>!same(row,turn))].slice(0,30);
}
function setSource(text){
 cancelJobs();initial=false;editing=false;source=text;target='';engine='';
 if($('#src').value!==text)$('#src').value=text;
 sync();
}
function changePair(newA,newB){
 cancelJobs();
 const flip=newA===b&&newB===a;
 const index=phraseIndex(a,source);
 if(page==='conversation'&&((side==='a'?a:b)!==(side==='a'?newA:newB)))draft='';
 if(source&&target&&flip)[source,target]=[target,source];
 else if(index>=0){source=langs[newA].phrases[index];target=langs[newB].phrases[index];engine='book'}
 else{target=localTranslate(source,newA,newB)||'';engine=target?'book':''}
 a=newA;b=newB;editing=false;shell();
 if(!target&&source&&page==='translate')message(t('Check the original, then press Translate.','मूल बात जाँचें और अनुवाद करें।'));
}
function choose(which){
 dialog('choose-'+which,t('Choose a language','भाषा चुनें')+' · '+totalCount,`<label class="search">${icon('Search',19)}<input type="search" id="find" placeholder="${t('Search languages','भाषा खोजें')}" aria-label="${t('Search languages','भाषा खोजें')}" autocomplete="off"></label><div class="langlist">${options(which==='a'?a:b,t)}</div>`);
 $('#find').focus();
}
function entries(kind){
 const list=kind==='saved'?saved:history;
 dialog(kind,kind==='saved'?t('Saved translations','सहेजे हुए अनुवाद'):t('History','इतिहास'),
 `<p>${kind==='saved'?t('Bookmarks stay in this browser until you remove them.','हटाए जाने तक सहेजी बातें इसी ब्राउज़र में रहेंगी।'):t('Recent translations clear after 10 minutes of inactivity or when you reload.','10 मिनट तक काम न करने या पन्ना फिर खोलने पर यह सूची मिट जाएगी।')}</p><div class="entries">`+
 (list.map((row,i)=>`<article><button class="entry" data-act="recall" data-index="${i}"><small>${label(row.a)} → ${label(row.b)}</small><span dir="auto">${e(row.source)}</span><b dir="auto">${e(row.target)}</b></button>${btn('remove','Trash2',t('Remove','हटाएँ'),'icon danger','',`data-index="${i}"`)}</article>`).join('')||'<p>'+t('Nothing here yet.','अभी यह सूची ख़ाली है।')+'</p>')+'</div>'+
 (list.length?'<div class="inline">'+action('clear-list',t('Clear all','सभी हटाएँ'),'Trash2','flat danger')+'</div>':''));
}

function stopSound(){
 if(speech){speech.onend=speech.onerror=null;window.speechSynthesis?.cancel();speech=null}
 speaker?.classList.remove('on');speaker=null;
}
function stopRecording(discard=true){
 if(!recording)return;
 const rec=recording;
 if(discard){
  if(page==='translate'&&$('#src'))$('#src').value=source;
  if(page==='conversation'&&$('#draft'))$('#draft').value=draft;
  recording=null;rec.onend=rec.onresult=rec.onerror=null;
  try{rec.abort()}catch{}
  micStyle(false);
 }else{
  try{rec.stop()}catch{stopRecording()}
 }
}
function cancelJobs(){
 job++;ctl?.abort();ctl=null;stopSound();stopRecording();busy=false;
 message();
 if(actEl('send'))actEl('send').disabled=false;
 if(actEl('run'))actEl('run').disabled=false;
 sync();
}
function micStyle(on){
 if(page==='translate'){
  const mic=actEl('mic');if(!mic)return;
  mic.classList.toggle('hot',on);$('.sound').classList.toggle('hotline',on);
  mic.innerHTML=icon(on?'Square':'Mic',on?26:33);
  $('.miclabel').textContent=on?t('Tap to stop','रुकने के लिए दबाएँ'):t('Tap to speak','बोलने के लिए दबाएँ');
  mic.ariaLabel=$('.miclabel').textContent;
  $('#src').readOnly=on;sync();
 }else if(page==='conversation'){
  for(const node of $$('.talk')){
    const active=on&&node.dataset.side===side;
    node.classList.toggle('recording',active);
    node.innerHTML=icon(active?'Square':'Mic')+(active?t('Stop','रुकें'):label(node.dataset.side==='a'?a:b));
  }
  $('#draft').readOnly=on;actEl('send').disabled=on;
 }
}
function speak(text,code,node){
 if(!text)return;
 const sameNode=speaker===node&&!!node;
 stopSound();
 if(sameNode)return;
 if(recording){notify(t('Stop the microphone first.','पहले माइक बंद करें।'));return}
 const synth=window.speechSynthesis;
 const fail=t('No working voice for ','इस भाषा में आवाज़ उपलब्ध नहीं है। ')+label(code)+t('. Install a voice in your device settings.',' के लिए डिवाइस की सेटिंग में आवाज़ जोड़ें।');
 if(!synth||!window.SpeechSynthesisUtterance){notify(fail);return}
 const voices=synth.getVoices();
 const base=v=>v.lang.replaceAll('_','-').toLowerCase();
 const loc=langs[code].locale;
 const pool=voices.filter(v=>[code,loc.split('-')[0]].includes(base(v).split('-')[0]));
 const voice=pool.find(v=>base(v)===loc.toLowerCase()&&v.localService)||pool.find(v=>v.localService)||pool.find(v=>base(v)===loc.toLowerCase())||pool[0];
 if(voices.length&&!voice){notify(fail);return}
 speech=new SpeechSynthesisUtterance(text);
 speech.lang=loc;speech.rate=Number(prefs.speed);if(voice)speech.voice=voice;
 speaker=node;speaker?.classList.add('on');
 speech.onend=()=>{speaker?.classList.remove('on');speech=speaker=null};
 speech.onerror=event=>{stopSound();if(!['canceled','interrupted'].includes(event.error))notify(fail)};
 synth.speak(speech);
}
window.speechSynthesis?.getVoices();
async function beginMic(which){
 if(recording){stopRecording(false);return}
 cancelJobs();
 const Recognizer=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognizer){message(t('Speech input is unavailable here. Try Chrome or type in the box.','यहाँ माइक की सुविधा नहीं है। Chrome खोलें या लिखें।'),true);return}
 if(!micOK){
  const ok=await ask(t('Before you speak','बोलने से पहले'),t('Your browser may send your speech to its recognition service. LinguaBridge keeps no audio recording. Get permission from both speakers and avoid private details. Tap again to stop.','आपका ब्राउज़र आवाज़ पहचानने के लिए उसे अपनी सेवा को भेज सकता है। लिंग्वाब्रिज आवाज़ सहेजता नहीं है। दोनों की अनुमति लें। निजी जानकारी न बोलें। रोकने के लिए फिर दबाएँ।'),t('Use microphone','माइक चालू करें'));
  if(!ok)return;
  micOK=true;
 }
 const chatMode=page==='conversation';
 if(chatMode){side=which;chatView();quick()}
 const box=$(chatMode?'#draft':'#src');
 const before=chatMode?draft:source;
 const baseText=(chatMode||!initial)?before.trim():'';
 const rec=new Recognizer();
 rec.lang=langs[which==='a'?a:b].locale;
 rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;
 let result='',finalized=false,failed=false;
 recording=rec;micStyle(true);message(t('Listening…','सुन रहे हैं…'));
 rec.onresult=event=>{
  if(recording!==rec)return;
  result=Array.from(event.results,r=>r[0].transcript).join(' ').trim();
  finalized=Array.from(event.results).every(x=>x.isFinal);
  box.value=[baseText,result].filter(Boolean).join(' ');
  if(!chatMode)fitText(box);
 };
 rec.onerror=event=>{
  failed=true;
  const denied=['not-allowed','service-not-allowed'].includes(event.error);
  message(denied?t('Microphone permission is off. Allow it in the address bar or type instead.','माइक की अनुमति दें या टाइप करें।'):t('Could not recognise that. Check the microphone, language and connection, or type.','आवाज़ समझ नहीं आई। माइक, भाषा और इंटरनेट जाँचें या लिखें।'),true);
 };
 rec.onend=()=>{
  if(recording!==rec)return;
  recording=null;micStyle(false);
  if(failed||!result){box.value=before;if(!failed)message(t('No speech heard. Try again or type.','आवाज़ नहीं सुनाई दी। फिर बोलें या लिखें।'));return}
  if(chatMode){draft=box.value;message(t('Review your words, then translate.','लिखे शब्द जाँचकर अनुवाद करें।'));return}
  setSource(box.value);
  if(finalized&&localTranslate(source,a,b))run();
  else message(t('Review your words, then press Translate.','शब्द जाँचकर अनुवाद करें।'));
 };
 try{rec.start()}catch{stopRecording();message(t('Could not start the microphone. Please type instead.','माइक चालू नहीं हो सका। कृपया लिखें।'),true)}
}
const loading=()=>t('Translating…','अनुवाद हो रहा है…');
async function translate(text,from,to,id,signal){
 if(text.length>1000)throw Error('length');
 const known=localTranslate(text,from,to);
 if(known)return [known,'book'];
 const api=window.Translator;
 const opts={sourceLanguage:from,targetLanguage:to};
 if(api){
  let model;
  try{
   const state=await api.availability(opts);
   if(id!==job)return;
   if(state==='available'||(['downloadable','downloading'].includes(state)&&await ask(t('On-device translation','फ़ोन पर अनुवाद'),t('Your browser can download a language pack. This may use data and storage.','ब्राउज़र भाषा का पैक डाउनलोड कर सकता है। इसमें इंटरनेट और जगह लगेगी।'),t('Use language pack','भाषा पैक लें')))){
    if(id!==job)return;
    if(state!=='available')message(t('Preparing the language pack…','भाषा पैक तैयार हो रहा है…'));
    model=await api.create({...opts,signal});
    if(id!==job)return;
    const value=await model.translate(text,{signal});
    if(value?.trim())return [value,'device'];
   }
  }catch{}finally{model?.destroy?.()}
 }
 if(id!==job)return;
 if(prefs.onlyLocal)throw Error('local');
 if(!consent){
  const yes=await ask(t('Use online translation?','ऑनलाइन अनुवाद करें?'),t('This sentence needs an online translator. MyMemory will receive the text in a web request and may retain it. Only send non-sensitive text. Free usage is limited. Allow for this session?','इस वाक्य के अनुवाद के लिए लिखा हुआ पाठ MyMemory को भेजना होगा। सेवा उसे रख सकती है। निजी जानकारी न भेजें। मुफ़्त उपयोग सीमित है। इस सत्र के लिए अनुमति दें?'),t('Allow & translate','अनुमति दें'));
  if(id!==job)return;
  if(!yes)throw Error('declined');
  consent=true;
 }
 message(loading());
 const timeout=setTimeout(()=>{if(id===job)ctl.abort()},16000);
 try{return [await online(text,from,to,signal),'online']}finally{clearTimeout(timeout)}
}
function problem(err){
 const trouble={
  'local':t('This pair needs online translation. Switch off local-only mode in settings or use the phrasebook.','सेटिंग में केवल स्थानीय अनुवाद बंद करें या वाक्य सूची इस्तेमाल करें।'),
  'declined':t('Text was not sent. You can still use the phrasebook.','कुछ नहीं भेजा गया। वाक्य सूची उपलब्ध है।'),
  'length':t('Shorten the text or split up long words.','वाक्य या लंबे शब्द छोटे करें।'),
  'quota':t('Online translation limit reached. Try later or use a quick phrase.','ऑनलाइन अनुवाद की सीमा पूरी हो गई। वाक्य सूची चुनें या बाद में कोशिश करें।')
 };
 return trouble[err.message]||t('Could not translate this pair online. Check your connection, try another pair or use the phrasebook.','ऑनलाइन अनुवाद नहीं हुआ। इंटरनेट जाँचें, दूसरी भाषा चुनें या वाक्य सूची इस्तेमाल करें।');
}
async function run(){
 const conversation=page==='conversation';
 if(recording||busy)return;
 const text=(conversation?draft:source).trim();
 if(!text)return;
 cancelJobs();const id=job;
 const from=conversation&&side==='b'?b:a,to=from===a?b:a;
 ctl=new AbortController();busy=true;
 message(loading());
 if(conversation)actEl('send').disabled=true;else sync();
 try{
  const answer=await translate(text,from,to,id,ctl.signal);
  if(id!==job||!answer)return;
  const [value,via]=answer;
  message();
  const row={a:from,b:to,source:text,target:value,engine:via};
  const changed=numbersDiffer(text,value);
  if(!changed&&!conversation)rememberTurn(row);
  if(conversation){
   const prev=chat.at(-1);
   const cmp=prev&&prev.a===to?conflict(prev.source,text):null;
   if(cmp){disagreement=cmp;order.buy=order.sell=false}
   chat.push({...row,changed});draft='';side=side==='a'?'b':'a';
   chatView();quick();
   if(!cmp&&!changed&&!disagreement&&prefs.auto)speak(value,to);
  }else{
   target=value;engine=via;initial=false;editing=false;
   if(!changed&&prefs.auto)speak(value,to);
  }
 }catch(err){if(id===job)message(problem(err),true)}
 finally{
  if(id===job){busy=false;ctl=null;sync();if(conversation)actEl('send').disabled=false}
 }
}
async function writeClip(text,share=false){
 if(!text)return;
 if(share&&navigator.share){
  try{await navigator.share({text});return}catch(err){if(err.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(text);
  notify(share?t('Sharing unavailable. Copied instead.','साझा करने का विकल्प उपलब्ध नहीं है। कॉपी किया।'):t('Copied to clipboard','कॉपी हो गया'));
 }catch{
  dialog('copy',t('Select and copy','चुनकर कॉपी करें'),`<textarea id="manual" dir="auto" class="textbox" rows="6" readonly>${e(text)}</textarea>`);
  $('#manual').select();
 }
}
async function assist(){
 if(!target||busy||recording)return;
 const original=target;
 let version=respectful(original,b),ai=false,model;
 const id=job;
 const config={tone:'more-formal',format:'plain-text',expectedInputLanguages:[b],outputLanguage:b,sharedContext:'Preserve intent, quantities, dates and negations exactly. Do not invent facts.'};
 if(window.Rewriter){
  try{
   if(await window.Rewriter.availability(config)==='available'&&id===job){
    message(t('Preparing an on-device suggestion…','सुझाव तैयार हो रहा है…'));
    model=await window.Rewriter.create(config);
    const text=await model.rewrite(original);
    if(text?.trim()&&!numbersDiffer(original,text)){version=text.trim();ai=true}
   }
  }catch{}finally{model?.destroy?.();if(id===job)message()}
 }
 if(id!==job||target!==original)return;
 const desc=ai?t('On-device AI suggestion. Check the meaning before applying.','डिवाइस का एआई सुझाव। लागू करने से पहले अर्थ जाँचें।'):version?t('A phrasebook suggestion. Your device does not have an active AI rewriter for this pair.','वाक्य सूची से सुझाव। इस भाषा में एआई सुविधा उपलब्ध नहीं है।'):t('No local rewrite is available. You can edit the draft below.','इस भाषा में सुझाव उपलब्ध नहीं है। आप नीचे मसौदा बदल सकते हैं।');
 dialog('assist',t('Writing assistant','संदेश सुधारें'),`<p>${desc}</p><p dir="auto"><strong>${e(original)}</strong></p><textarea class="textbox spaced" dir="auto" rows="4" id="suggest" maxlength="3500">${e(version||original)}</textarea><div class="inline">${action('close',t('Keep original','पहला रखें'),'','ghost')}${action('apply',t('Use draft','यह रखें'))}</div>`);
}

function conversation(){
 return `<div id="chat"></div><div class="composer" id="composer"></div>`;
}
function chatView(){
 const left=side==='a', from=left?a:b;
 $('#chat').innerHTML=`<div id="messages" role="log" aria-live="polite">${chat.length?chat.map((row,i)=>`<article class="bubble ${row.a===a?'':'other'}">
  <div class="spread"><small>${label(row.a)} → ${label(row.b)}</small>
  <div class="inline">${btn('chat-edit','PenLine',t('Correct original','मूल बात सुधारें'),'icon',false,`data-index="${i}"`)}
  ${btn('chat-play','Volume2',t('Listen','सुनें'),'icon',false,`data-index="${i}" ${row.changed||disagreement?'disabled':''}`)}</div></div>
  <p dir="auto" lang="${row.a}">${e(row.source)}</p><strong dir="auto" lang="${row.b}">${e(row.target)}</strong>
  ${row.changed?'<p class="error-text">'+t('Numbers differ. Check this sentence.','संख्याएँ मिलाएँ।')+'</p>':''}</article>`).join(''):
  `<div class="empty"><div class="modalicon">${icon('MessagesSquare',30)}</div><h2>${t('Take turns on one device','एक ही फ़ोन पर बारी-बारी से बोलें')}</h2><p>${t('Tap your language to speak, or type below. Check the words before translating.','अपनी भाषा के बटन से बोलें या नीचे लिखें। अनुवाद से पहले अपने शब्द जाँचें।')}</p></div>`}</div>
  ${disagreement?`<div class="alert">${icon('CircleAlert')}<span>${t('Lengths differ','माप अलग हैं')} · ${e(disagreement[0])} m / ${e(disagreement[1])} m. ${t('Ask again before proceeding.','दोबारा पूछें।')}</span>${action('resolve',t('Check order','ऑर्डर जाँचें'),'','ghost')}</div>`:''}`;
 $('#composer').innerHTML=`<div class="talks">${['a','b'].map(slot=>action('talk',label(slot==='a'?a:b),'Mic',`talk ${side===slot?'primary':'alt'}`,`data-side="${slot}"`)).join('')}</div>
   <div class="write-chat">${btn('turn','ArrowRightLeft',t('Change speaker','बोलने वाला बदलें'),'ghost change-turn',true)}<textarea class="textbox" rows="1" maxlength="1000" lang="${from}" dir="${langs[from].dir}" id="draft" placeholder="${t('Type in ','यहाँ लिखें · ')+label(from)}" aria-label="${label(from)}">${e(draft)}</textarea>${action('send',t('Translate','अनुवाद करें'),'Send','primary')}</div>
   <p class="hint">${t('Now translating from ','अभी अनुवाद · ')}${label(from)} → ${label(left?b:a)}</p>`;
 $('#messages').scrollTop=$('#messages').scrollHeight;
}
function endChat(){
 chat=[];draft='';side='a';disagreement=null;history=[];order=orderExample();shell();
}
function orderHTML(){
 const field=(id,lbl,type='text',max=70)=>`<label>${lbl}<input id="order-${id}" data-key="${id}" type="${type}" dir="auto" value="${e(order[id])}" maxlength="${max}" ${id==='qty'||id==='rate'?'inputmode="decimal"':''} autocomplete="off"></label>`;
 return `<div class="order-area">
  <div class="inputs">
   <div class="spread"><h2>${t('Order details','ऑर्डर का ब्योरा')}</h2>${action('example',t('Load example','उदाहरण देखें'),'RotateCcw','text-link')}</div>
   <p class="hint" id="exampleHint">${order.example?t('Example · Edit any field to start your own check.','उदाहरण · जाँच के लिए ब्योरा बदलें।'):t('Enter both names for bilingual playback.','दोनों भाषाओं में सुनने के लिए दोनों नाम भरें।')}</p>
   ${field('en',t('Item · English','सामान · अंग्रेज़ी'))}
   ${field('hi',t('Item · हिंदी','सामान · हिंदी'))}
   <div class="order-pair">${field('qty',t('Quantity','मात्रा'),'text',10)}
   <label>${t('Unit','इकाई')}<select data-key="unit" id="order-unit">${Object.keys(unitLabel).map(k=>`<option value="${k}" ${order.unit===k?'selected':''}>${t(...unitLabel[k])}</option>`).join('')}</select></label></div>
   <div class="order-pair">${field('rate',t('Rate per unit (₹)','प्रति इकाई भाव (₹)'),'text',10)}${field('date',t('Delivery (optional)','डिलीवरी (वैकल्पिक)'),'date')}</div>
   <div id="conflict"></div>
  </div>
  <div class="review">
   <div class="spread"><h2>${t('Review together','साथ में जाँचें')}</h2>${icon('ClipboardCheck',24)}</div>
   <div id="readback" aria-live="polite"></div>
   <div class="inline">${action('read-en','English','Volume2','ghost')+action('read-hi','हिंदी','Volume2','ghost')}</div>
   <label class="check"><input type="checkbox" id="buy">${t('Buyer checked','खरीदार ने देखा')} · ${t('खरीदार ने देखा','Buyer checked')}</label>
   <label class="check"><input type="checkbox" id="sell">${t('Seller checked','विक्रेता ने देखा')} · ${t('विक्रेता ने देखा','Seller checked')}</label>
   ${action('share-order',t('Share checked summary','जाँचा हुआ ब्योरा साझा करें'),'Share2')}
   <p class="hint" id="order-note"></p>
  </div></div>`;
}
function orderLines(){
 const price=subtotal(order.qty,order.rate);
 const date=order.date?order.date.split('-').reverse().join('/'):'';
 return [order.en.trim()+', '+order.qty+' '+unitLabel[order.unit][0]+' at ₹'+order.rate+' each. Subtotal '+price+(date?'. Delivery '+date:''),
  order.hi.trim()+', '+order.qty+' '+unitLabel[order.unit][1]+', भाव ₹'+order.rate+'। कुल '+price+(date?'। डिलीवरी '+date:'')];
}
function orderOK(){
 return order.en.trim()&&order.hi.trim()&&subtotal(order.qty,order.rate)&&!(order.unit==='pc'&&Number(order.qty)%1)&&!disagreement;
}
function updateReview(){
 const total=subtotal(order.qty,order.rate);
 $('#readback').innerHTML=`<strong>${e(order.en)||'—'} · ${e(order.hi)||'—'}</strong>
 <p>${e(order.qty)||'—'} ${unitLabel[order.unit].join(' / ')} × ₹${e(order.rate)||'—'}</p>
 ${order.date?'<p>'+e(order.date.split('-').reverse().join('/'))+'</p>':''}
 <div class="subtotal"><span>Subtotal · कुल</span><b>${total||'—'}</b></div>`;
 $('#conflict').innerHTML=disagreement?`<div class="alert"><span>${t('Check the two spoken lengths','दोनों माप जाँचें')} · ${e(disagreement[0])} m / ${e(disagreement[1])} m</span>${action('agree-qty',t('Use entered length','भरी हुई लंबाई लें'),'','ghost')}</div>`:'';
 const valid=!!orderOK(),both=valid&&order.buy&&order.sell;
 for(const key of ['buy','sell']){$('#'+key).checked=order[key];$('#'+key).disabled=!valid}
 for(const key of ['read-en','read-hi'])actEl(key).disabled=!valid;
 actEl('share-order').disabled=!both;
 $('#order-note').textContent=both?t('Both checked. Any edit will reset both checks.','दोनों ने जाँच लिया। ब्योरा बदलने पर फिर जाँच होगी।'):valid?t('Both people must check the same details to share.','साझा करने से पहले दोनों लोग जाँचें।'):t('Fill both item names and positive values with up to 2 decimals. Pieces must be whole. Resolve any conflict.','दोनों नाम, सही मात्रा और भाव भरें। दो दशमलव तक लिखें। नग पूरे होने चाहिए। कोई अंतर हो तो सुधारें।');
}
function resetChecks(){
 stopSound();order.buy=false;order.sell=false;order.example=false;
 $('#exampleHint').textContent=t('Changes reset both checks.','बदलाव करते ही फिर जाँच करनी होगी।');updateReview();
}
function emptyOrder(){
 return {...orderExample(),en:'',hi:'',qty:'',rate:'',example:false};
}
function showSettings(){
 const toggle=(key,title,hint)=>`<label class="choice"><span>${title}<small>${hint}</small></span><input type="checkbox" data-pref="${key}" ${prefs[key]?'checked':''}></label>`;
 dialog('settings',t('Settings','सेटिंग'),`<div class="setting"><label class="choice">${t('Speech speed','आवाज़ की गति')}<select data-pref="speed">${[.65,.8,1,1.2].map(x=>`<option value="${x}" ${prefs.speed===x?'selected':''}>${x}×</option>`).join('')}</select></label>
 ${toggle('auto',t('Read aloud','आवाज़ में सुनाएँ'),t('Play completed translations automatically.','अनुवाद होते ही सुनें।'))}
 ${toggle('large',t('Larger text','बड़े अक्षर'),t('Enlarge the editor and conversation.','बातचीत का आकार बढ़ाएँ।'))}
 ${toggle('onlyLocal',t('Local text translation only','केवल डिवाइस पर अनुवाद'),t('Disable MyMemory. Speech may still use browser services.','MyMemory बंद रखें। आवाज़ के लिए ब्राउज़र ऑनलाइन जा सकता है।'))}
 <p>${t('Speech input and voices depend on the language and device.','माइक और आवाज़ की सुविधा भाषा और डिवाइस पर निर्भर है।')}</p>
 <div class="inline">${action('privacy',t('Privacy & data','आपकी जानकारी'),'ShieldCheck','text-link')+action('close',t('Done','ठीक है'))}</div></div>`);
}
function privacy(){
 dialog('privacy',t('Privacy & data','आपकी जानकारी'),`<p>${t('Phrasebook examples work locally. For new text, the app tries your browser’s built-in translator first. Language packs may need downloading.','वाक्य सूची आपके डिवाइस पर काम करती है। नई बात के लिए पहले ब्राउज़र की अनुवाद सुविधा आज़माई जाएगी। भाषा पैक डाउनलोड करना पड़ सकता है।')}</p>
 <p>${t('With permission, other text is sent to MyMemory in a URL. It may be logged or retained. Avoid sensitive information. Free usage and coverage are limited.','अनुमति मिलने पर बाकी पाठ MyMemory को वेब पते में भेजा जाता है। वह इसे रख सकती है। निजी बातें न भेजें। मुफ़्त सेवा और भाषाओं की सीमा है।')} <a href="https://mymemory.translated.net/doc/tos.php" target="_blank" rel="noreferrer">MyMemory ↗</a></p>
 <p>${t('Your browser or operating system may send speech or playback text to a provider. Ask everyone before using the microphone. We store no audio.','आवाज़ पहचानने या सुनाने के लिए आपका ब्राउज़र इंटरनेट का उपयोग कर सकता है। सबकी अनुमति लें। हम रिकॉर्डिंग नहीं रखते हैं।')}</p>
 <p>${t('Drafts and history clear after 10 idle minutes or when reloaded. Saved translations and settings stay in this browser. Clear bookmarks under Saved. Copies in other apps remain there.','दस मिनट निष्क्रिय रहने या पन्ना फिर खोलने पर मसौदे और इतिहास हटते हैं। सहेजे गए अनुवाद और सेटिंग इसी ब्राउज़र में रहेंगे। आप सहेजी हुई सूची मिटा सकते हैं। साझा किए संदेश दूसरे ऐप में रहेंगे।')}</p>
 <div class="inline">${action('revoke',t('Reset permissions in app','ऐप की अनुमति भूलें'),'RotateCcw','ghost')+action('close',t('Done','ठीक है'))}</div>`);
}

const direction=()=>page==='conversation'&&side==='b'?[b,a]:[a,b];
function book(){
 const [from,to]=direction();
 const groupNames=new Set(phrases(from,to).map(r=>r.group));
 dialog('book',t('Daily phrases','रोज़ के वाक्य'),`<p>${label(from)} → ${label(to)} · ${t('Tap a sentence to use it.','वाक्य चुनने के लिए दबाएँ।')}</p>
 <div class="filters"><input id="book-search" type="search" placeholder="${t('Search either language','दोनों भाषाओं में खोजें')}" aria-label="${t('Search phrases','वाक्य खोजें')}">
 <select id="group" aria-label="${t('Category','श्रेणी')}">${Object.entries(groups).filter(([k])=>k==='all'||groupNames.has(k)).map(([k,v])=>`<option value="${k}">${t(...v)}</option>`).join('')}</select></div>
 <div class="entries" id="book-list"></div>`);
 showBook();
}
function showBook(){
 const filter=$('#book-search').value.toLowerCase().trim(),g=$('#group').value;
 $('#book-list').innerHTML=phrases(...direction()).map(({source,target,group},i)=>{
  if((g!=='all'&&g!==group)||!(source+' '+target).toLowerCase().includes(filter))return '';
  return `<article><button class="entry" data-act="example-phrase" data-index="${i}"><b dir="auto">${e(source)}</b><span dir="auto">${e(target)}</span></button>${btn('book-play','Volume2',t('Listen to translation','अनुवाद सुनें'),'icon',false,`data-index="${i}"`)}</article>`;
 }).join('')||`<p>${t('No matching phrase. Try another word or category.','वाक्य नहीं मिला। दूसरा शब्द या श्रेणी चुनें।')}</p>`;
}
function usePhrase(index){
 const list=phrases(...direction());
 cancelJobs();
 if(page==='conversation'){draft=list[index].source;chatView();$('#draft').focus();return}
 if(index<13){setExample(index);return}
 initial=false;editing=false;source=list[index].source;target=list[index].target;engine='book';
 rememberTurn(recent());shell();
}
function finishEdit(){
 target=$('#dest').value.trim();
 engine='edited';editing=false;initial=false;
 if(target&&!numbersDiffer(source,target))rememberTurn(recent());
 sync();
}
function clearSession(){
 cancelJobs();closeDialog();consent=micOK=false;
 draft=source=target='';history=[];chat=[];disagreement=null;order=emptyOrder();side='a';editing=initial=false;
 shell();
 notify(t('Inactive session cleared.','निष्क्रिय सत्र मिटा दिया गया।'));
}
function active(){
 lastActive=Date.now();clearTimeout(active.timer);
 active.timer=setTimeout(clearSession,600000);
}
for(const name of ['pointerdown','keydown','input'])document.addEventListener(name,active,{passive:true});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopRecording();stopSound()}
 else if(Date.now()-lastActive>=600000)clearSession();
});
window.addEventListener('pagehide',()=>cancelJobs());
window.addEventListener('resize',()=>{if(page==='translate')sync()});
window.addEventListener('hashchange',()=>{
 cancelJobs();closeDialog();page=mode();shell();window.scrollTo(0,0);
});
document.addEventListener('focusin',ev=>{if(ev.target.id==='src'&&initial)ev.target.select()});
document.addEventListener('input',ev=>{
 const n=ev.target;
 if(n.id==='src')setSource(n.value);
 if(n.id==='dest'&&editing){target=n.value;sync()}
 if(n.id==='draft'){cancelJobs();draft=n.value;actEl('send').disabled=false}
 if(n.id==='find')$('.langlist').innerHTML=options(panelType==='choose-a'?a:b,t,n.value);
 if(n.id==='book-search')showBook();
 if(n.dataset.key){order[n.dataset.key]=n.value;resetChecks()}
});
document.addEventListener('change',ev=>{
 const n=ev.target,k=n.dataset.pref;
 if(k){prefs[k]=k==='speed'?Number(n.value):n.checked;save('prefs',prefs);
  if(k==='onlyLocal')consent=false;
  document.body.classList.toggle('large',prefs.large);
  if(page==='translate')sync();
 }
 if(n.id==='buy'||n.id==='sell'){order[n.id]=n.checked;updateReview()}
 if(n.id==='group')showBook();
});
document.addEventListener('keydown',ev=>{
 if(sheet.open||ev.isComposing)return;
 if(ev.key==='Escape'){cancelJobs();if(page==='conversation')actEl('send').disabled=false;sync();return}
 if(ev.altKey&&ev.code==='KeyM'&&!ev.repeat&&page!=='order'){ev.preventDefault();beginMic(page==='conversation'?side:'a');return}
 if(ev.key==='Enter'&&!ev.shiftKey&&['src','draft'].includes(ev.target.id)){ev.preventDefault();run()}
 if(ev.key==='Enter'&&ev.target.id==='dest'&&editing&&!ev.shiftKey){ev.preventDefault();finishEdit()}
});
document.addEventListener('click',async ev=>{
 const node=ev.target.closest('button[data-act]');
 if(!node||node.disabled)return;
 const key=node.dataset.act,i=Number(node.dataset.index);
 switch(key){
  case 'close':stopSound();closeDialog();break;
  case 'accept':closeDialog(true);break;
  case 'locale':cancelJobs();prefs.hindi=!prefs.hindi;save('prefs',prefs);shell();break;
  case 'settings':cancelJobs();showSettings();break;
  case 'privacy':cancelJobs();privacy();break;
  case 'revoke':micOK=consent=false;closeDialog();notify(t('In-app permissions reset.','ऐप की अनुमति हटा दी गई।'));break;
  case 'keys':
   dialog('keys',t('Keyboard shortcuts','कीबोर्ड के बटन'),[['Alt + M',t('Start or stop voice input','माइक चालू या बंद करें')],['Enter',t('Translate text','अनुवाद करें')],['Shift + Enter',t('New line','नई पंक्ति')],['Esc',t('Stop or dismiss','बंद करें')]].map(([k,v])=>`<div class="choice"><kbd>${k}</kbd><span>${v}</span></div>`).join(''));break;
  case 'choose-a':case 'choose-b':cancelJobs();choose(key.at(-1));break;
  case 'pick':{
   const code=node.dataset.code,original=panelType==='choose-a';closeDialog();
   if(code===(original?b:a))changePair(b,a);
   else if(code!==(original?a:b))changePair(original?code:a,original?b:code);
   break;
  }
  case 'swap':changePair(b,a);break;
  case 'clear':setSource('');$('#src').focus();break;
  case 'paste':{
   cancelJobs();const id=job;
   try{const text=await navigator.clipboard.readText();if(id!==job)return;
    if(text.length>1000)throw Error('length');
    setSource(text);$('#src').focus();
   }catch(ex){
    if(ex.message==='length'){message(problem(ex),true);return}
    dialog('paste',t('Paste text','लिखा हुआ चिपकाएँ'),`<textarea id="paste-box" maxlength="1000" class="textbox" rows="5" placeholder="${t('Paste here…','यहाँ चिपकाएँ…')}"></textarea><div class="inline">${action('use-paste',t('Use text','इसे रखें'))}</div>`);
   } break;
  }
  case 'use-paste':{const text=$('#paste-box').value;closeDialog();setSource(text);break}
  case 'run':case 'send':await run();break;
  case 'mic':case 'talk':await beginMic(node.dataset.side||'a');break;
  case 'turn':cancelJobs();side=side==='a'?'b':'a';chatView();quick();break;
  case 'play-a':speak(source,a,node);break;
  case 'play-b':speak(target,b,node);break;
  case 'read-en':case 'read-hi':if(orderOK())speak(orderLines()[key==='read-hi'?1:0],key.slice(5),node);break;
  case 'edit':
   if(editing)finishEdit();
   else{stopSound();editing=true;sync();$('#dest').focus();$('#dest').select()}
   break;
  case 'apply':{
   const newValue=$('#suggest').value.trim();
   if(!newValue)return;
   $('#dest').value=newValue;closeDialog();finishEdit();break;
  }
  case 'copy-a':await writeClip(source);break;
  case 'copy':case 'share':if(!numbersDiffer(source,target))await writeClip(target,key==='share');break;
  case 'rewrite':await assist();break;
  case 'history':case 'saved':cancelJobs();entries(key);break;
  case 'favorite':{
   const old=isSaved();const next=old?saved.filter(s=>!same(s,recent())):[recent(),...saved];
   if(save('saved',next)){
    saved=next;sync();notify(old?t('Removed from saved','सूची से हटाया'):t('Saved in this browser','इस ब्राउज़र में सहेजा गया'));
   }else notify(t('Browser storage unavailable.','सहेजने की सुविधा उपलब्ध नहीं है।'));
   break;
  }
  case 'recall':{
   const entry=(panelType==='saved'?saved:history)[i];closeDialog();cancelJobs();
   ({a,b,source,target,engine}=entry);initial=editing=false;shell();break;
  }
  case 'remove':case 'clear-list':{
   const kind=panelType;const list=kind==='saved'?saved:history;
   if(key==='clear-list'&&!await ask(t('Clear this list?','यह सूची मिटाएँ?'),t('All entries in this list will be removed.','इस सूची की सभी बातें हट जाएँगी।'),t('Clear','मिटाएँ')))return;
   const next=key==='clear-list'?[]:list.filter((_,j)=>j!==i);
   if(kind==='saved'){if(save('saved',next))saved=next;sync()}else history=next;
   entries(kind);break;
  }
  case 'shuffle':deck=(deck+1)%4;quick();break;
  case 'book':cancelJobs();book();break;
  case 'book-play':speak(phrases(...direction())[i].target,direction()[1],node);break;
  case 'example-phrase':closeDialog();usePhrase(i);break;
  case 'phrase':usePhrase(i);break;
  case 'chat-play':speak(chat[i].target,chat[i].b,node);break;
  case 'chat-edit':{
   cancelJobs();const row=chat[i];a=row.a;b=row.b;draft=row.source;side='a';
   chat.splice(i,1);shell();$('#draft').focus();break;
  }
  case 'end':{
   cancelJobs();if((!chat.length&&!draft&&!disagreement)||await ask(t('End conversation?','बातचीत ख़त्म करें?'),t('This clears chat, order details and recent history. Bookmarks stay saved.','बातचीत, ऑर्डर और इतिहास मिट जाएँगे। सहेजे हुए वाक्य रहेंगे।'),t('End chat','ख़त्म करें')))endChat();
   break;
  }
  case 'resolve':if(order.example)order=emptyOrder();order.qty='';order.buy=order.sell=false;order.unit='m';location.hash='order';break;
  case 'agree-qty':if(order.unit==='m'&&subtotal(order.qty,'1')){disagreement=null;resetChecks()}else notify(t('Enter a checked length in metres.','सही लंबाई मीटर में भरें।'));break;
  case 'new-order':case 'example':{
   if(!order.example&&(order.en||order.hi||order.qty||order.rate)&&!await ask(t('Replace these details?','यह ब्योरा बदलें?'),t('The current order details will be cleared.','मौजूदा ब्योरा मिट जाएगा।'),t('Continue','आगे बढ़ें')))return;
   cancelJobs();order=key==='example'?orderExample():emptyOrder();shell();break;
  }
  case 'share-order':if(orderOK()&&order.buy&&order.sell)await writeClip(orderLines().join('\n')+'\nReviewed together · दोनों ने जाँचा',true);break;
 }
});
shell();
active();
