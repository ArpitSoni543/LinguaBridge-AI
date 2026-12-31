import {daily} from "./daily.js";
import {languages, roman} from './languages.js';

const norm = s => s.normalize('NFKC').toLowerCase().replace(/[’‘]/gu,"'").replace(/[.!?¿¡,;।。！？،؟۔;"]/gu,'').replace(/\s+/gu,' ').trim();
const other = [
 ...daily.map(([,en,hi])=>[en,hi]),
 ['Where should I submit the form?', 'फ़ॉर्म कहाँ जमा करना है?', 'Form kahan jama karna hai'],
 ['Take it to counter three before four this afternoon.', 'आज शाम चार बजे से पहले काउंटर नंबर तीन पर जमा करें।'],
 ['I need fifteen metres of blue denim.', 'मुझे पंद्रह मीटर नीला डेनिम चाहिए।','Mujhe pandrah meter neela denim chahiye'],
 ['Fifty metres at ₹180 a metre?', '₹180 प्रति मीटर के हिसाब से पचास मीटर?'],
 ['Can I submit my assignment a day later?', 'क्या मैं अपनी असाइनमेंट एक दिन बाद जमा कर सकता हूँ?', 'क्या मैं अपनी assignment एक दिन बाद submit कर सकता हूँ?'],
 ['I am fine, thank you.', 'मैं ठीक हूँ, धन्यवाद।','Main theek hoon dhanyavaad'],
 ['I am fine.', 'मैं ठीक हूँ।','Main theek hoon'],
 ['What is your name?', 'आपका नाम क्या है?', 'Aapka naam kya hai'],
 ['Where are you from?', 'आप कहाँ से हैं?', 'Aap kahan se hain'],
 ['Nice to meet you.', 'आपसे मिलकर अच्छा लगा।'],
 ['I do not understand.', 'मुझे समझ नहीं आया।'],
 ['Where is the nearest train station?', 'सबसे नज़दीकी रेलवे स्टेशन कहाँ है?'],
 ['Where is the bus stop?', 'बस स्टॉप कहाँ है?'],
 ['Can you repeat that?', 'क्या आप फिर से कह सकते हैं?'],
 ['What is the price?', 'क्या भाव है?','Kya bhav hai'],
 ['Yes', 'हाँ','Haan'],['No','नहीं','Nahi'],['Good night','शुभ रात्रि'],['Good evening','शुभ संध्या'],
 ['See you tomorrow.', 'कल मिलते हैं।','Kal milte hain'],['Goodbye','अलविदा'],
 ['I need help.', 'मुझे मदद चाहिए।'],['Where are you?', 'आप कहाँ हैं?', 'Aap kahan ho']
];

export function phraseIndex(code, text) {
  let s=norm(text);
  if(code==='en')s=({'hi':'hello','thanks':'thank you','hi how are you':'hello how are you','how much is this':'how much does this cost'})[s]||s;
  if(code==='hi'){
    const alt={'namaste':'नमस्ते','namaste aap kaise ho':'नमस्ते आप कैसे हैं','aap kaise ho':'आप कैसे हैं','kaise ho':'आप कैसे हैं','आप कैसे हो':'आप कैसे हैं','धन्यवाद':'धन्यवाद','dhanyavad':'धन्यवाद','dhanyawad':'धन्यवाद'};
    if(alt[s])s=alt[s];
    const latin=roman.findIndex(r=>norm(r)===s);
    if(latin>=0)return latin;
  }
  // Prefer the simple greeting over "good morning" when a language uses the same word.
  if(norm(languages[code].phrases[9])===s)return 9;
  return languages[code].phrases.findIndex(p=>norm(p)===s);
}

const replaceDigits = text => text.replace(/[०-९০-৯٠-٩۰-۹]/gu,d=>String(d.charCodeAt(0)-(d>='०'&&d<='९'?2406:d>='০'&&d<='৯'?2534:d>='۰'&&d<='۹'?1776:1632)));
const measures = /(\d{1,6}(?:\.\d{1,2})?)\s*(?:met(?:er|re)s?\b|m\b|मीटर|मी०)/iu;
const wordNum = s => replaceDigits(s.toLowerCase()).replace(/\bfifteen\b|पन्द्रह|पंद्रह/gu,'15').replace(/\bfifty\b|पचास/gu,'50').replace(/\beighteen\b|अठारह/gu,'18');
export function amount(s){return wordNum(s).match(measures)?.[1]||''}
export function conflict(a,b){
  const x=amount(a),y=amount(b);
  return x&&y&&Number(x)!==Number(y)?[x,y]:null;
}
export function numbersDiffer(a,b){
  const nums = s=>(wordNum(s).replace(/(\d),(?=\d{3}(?:\D|$))/gu,'$1').match(/\d+(?:\.\d+)?/gu)||[]).map(Number).sort((x,y)=>x-y).join('|');
  return nums(a)!==nums(b);
}
export function localTranslate(text,from,to) {
  if(from===to)return text;
  const idx=phraseIndex(from,text);
  if(idx>=0)return languages[to].phrases[idx];
  if(!['en-hi','hi-en'].includes(from+'-'+to))return null;
  for(const [en,hi,alt] of other){
    if(from==='en'&&norm(en)===norm(text))return hi;
    if(from==='hi'&&(norm(hi)===norm(text)||alt&&norm(alt)===norm(text)))return en;
  }
  let s=wordNum(text).trim().replace(/[?।!.]+$/u,'').trim();
  const simple=s.match(/^(\d{1,6}(?:\.\d{1,2})?)\s*(?:meters?|metres?|m|मीटर)$/u);
  if(simple)return simple[1]+(from==='en'?' मीटर':' metres');
  const cloth=from==='en'?s.match(/^i (?:want|need) (\d+(?:\.\d+)?) met(?:er|re)s? (?:of )?(blue denim|fabric|cloth)$/u):s.match(/^मुझे (\d+(?:\.\d+)?) मीटर (नीला डेनिम|कपड़ा) चाहिए$/u);
  if(cloth)return from==='en'?'मुझे '+cloth[1]+' मीटर '+(cloth[2]==='blue denim'?'नीला डेनिम':'कपड़ा')+' चाहिए।':'I need '+cloth[1]+' metres of '+(cloth[2]==='नीला डेनिम'?'blue denim':'cloth')+'.';
  return null;
}

// Split on Unicode boundaries. MyMemory's request limit is in bytes, not letters.
export function chunks(text,limit=490){
  const enc=new TextEncoder();
  let part='', result=[];
  for(const token of text.split(/(\s+)/u)){
    if(enc.encode(part+token).length>limit&&part.trim()){result.push(part.trim());part=''}
    if(enc.encode(token).length>limit)throw Error('length');
    part+=token;
  }
  if(part.trim())result.push(part.trim());
  return result;
}
export async function online(text,from,to,signal){
  const parts=[];
  const code=c=>c==='zh'?'zh-CN':c;
  for(const part of chunks(text)){
    const q=new URLSearchParams({q:part,langpair:code(from)+'|'+code(to),mt:'1'});
    const response=await fetch('https://api.mymemory.translated.net/get?'+q,{signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(response.status===429)throw Error('quota');
    if(!response.ok)throw Error('unavailable');
    const data=await response.json();
    let t=data?.responseData?.translatedText;
    if(data.quotaFinished||Number(data.responseStatus)===429||/^MYMEMORY WARNING/i.test(t))throw Error('quota');
    if(Number(data.responseStatus)!==200||typeof t!=='string'||!t.trim()||/^(INVALID (SOURCE|TARGET)|NO QUERY|QUERY LENGTH LIMIT|PLEASE SELECT|UNSUPPORTED LANGUAGE)/i.test(t))throw Error('unavailable');
    parts.push(t.replace(/&(amp|lt|gt|quot|apos|#39|#x27|#039);/giu,(_,key)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[key.toLowerCase()]||"'")));
  }
  return parts.join(' ');
}

// Express both the price and length as hundredths. Round only the final payable amount.
export function subtotal(qty,rate){
  const hundredths=v=>{
    const str=replaceDigits(String(v)).trim();
    if(!/^\d{1,7}(?:\.\d{1,2})?$/u.test(str))return null;
    const [a,b='']=str.split('.');
    const result=BigInt(a)*100n+BigInt(b.padEnd(2,'0'));
    return result>0n?result:null;
  };
  const q=hundredths(qty), r=hundredths(rate);
  if(!q||!r)return null;
  const paise=(q*r+50n)/100n;
  return '₹'+(paise/100n).toLocaleString('en-IN')+(paise%100n?'.'+String(paise%100n).padStart(2,'0'):'');
}
export function respectful(text,lang){
  const t=text.trim();
  if(lang==='en'){
    if(/^can i\b/i.test(t))return t.replace(/^can i\b/i,'May I please');
    if(/^can you\b/i.test(t))return t.replace(/^can you\b/i,'Could you please');
    if(/^i (need|want)\b/i.test(t))return t.replace(/^i (need|want)\b/i,'I would like');
  }
  if(lang==='hi'){
    if(t.startsWith('क्या आप '))return t.replace('क्या आप ','क्या आप कृपया ');
    if(t.startsWith('मुझे '))return 'कृपया ध्यान दें। '+t;
  }
  return null;
}
