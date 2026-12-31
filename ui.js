import {icon} from './assets/icons.js';
import {languages, roman} from './languages.js';
import {phraseIndex} from './engine.js';

export const escape = value => String(value??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const button = (action, symbol, title, cls='icon', visible=false, extra='') =>
  '<button type="button" data-act="'+action+'" class="'+cls+'" title="'+escape(title)+'" aria-label="'+escape(title)+'" '+extra+'>'+ (symbol?icon(symbol):'')+(visible?'<span>'+escape(title)+'</span>':'')+'</button>';

function circle(content){
  return '<span class="flag"><svg aria-hidden="true" viewBox="0 0 28 28" width="28" height="28">'+content+'</svg></span>';
}
function bars(colors,vertical=false){
  return colors.map((c,i)=>'<rect fill="'+c+'" x="'+(vertical?28*i/colors.length:0)+'" y="'+(vertical?0:28*i/colors.length)+'" width="'+(vertical?28/colors.length+.1:28)+'" height="'+(vertical?28:28/colors.length+.1)+'"/>').join('');
}
export function flag(c){
  if(languages[c].locale.endsWith('-IN'))return circle(bars(['#ff9932','white','#0c9e57'])+'<circle cx="14" cy="14" r="3.4" stroke="#253c99" stroke-width=".65" fill="none"/>'+Array.from({length:12},(_,i)=>'<path stroke="#253c99" stroke-width=".25" d="M14 10.6v6.8" transform="rotate('+i*15+' 14 14)"/>').join(''));
  if(c==='en')return circle(bars(Array.from({length:13},(_,i)=>i%2?'white':'#e14654'))+'<path fill="#3452a0" d="M0 0H14V15H0Z"/>'+Array.from({length:20},(_,i)=>'<circle cx="'+(2+i%4*3.1)+'" cy="'+(1+Math.floor(i/4)*3)+'" r=".69" fill="white"/>').join(''));
  if(c==='ja')return circle('<rect width="28" height="28" fill="white"/><circle cx="14" cy="14" r="7" fill="#d22b46"/>');
  if(c==='es')return circle(bars(['#d32532','#ffc629','#ffc629','#d32532']));
  const colors={fr:['#2346aa','white','#ed3a41'],it:['#209763','white','#eb343c'],de:['#1e1e22','#d93241','#ffce38'],ru:['white','#1345b4','#d33342'],nl:['#bf3033','white','#26489a'],uk:['#2976c6','#ffd043'],pl:['white','#db2047']};
  if(colors[c])return circle(bars(colors[c],['fr','it'].includes(c)));
  return '<span class="codeflag" aria-hidden="true">'+c.toUpperCase()+'</span>';
}
export function pronunciation(code, text){
  if(code!=='hi')return '';
  return roman[phraseIndex(code,text)]||'';
}
export function name(c,hindi){
  return hindi?(c==='en'?'अंग्रेज़ी':c==='hi'?'हिंदी':languages[c].native):languages[c].name;
}
export function pair(a,b,t){
 const select=(side,c)=>'<button class="picker" data-act="choose-'+side+'" aria-label="'+t(side==='a'?'Source language':'Target language',side==='a'?'आपकी भाषा':'अनुवाद की भाषा')+' · '+languages[c].name+'">'+flag(c)+'<span class="name">'+name(c,t(false,true))+'</span>'+icon('ChevronDown',17)+'</button>';
 return '<div class="pair">'+select('a',a)+button('swap','ArrowRightLeft',t('Swap languages','भाषाएँ बदलें'),'swap')+select('b',b)+'</div>';
}
export const options=(selected,t,query='')=>{
  const q=query.toLowerCase().trim();
  const list=Object.values(languages).filter(l=>(l.name+' '+l.native+' '+l.locale+' '+(l.code==='hi'?'हिंदी Hinglish':l.code==='en'?'अंग्रेज़ी English':l.code==='fa'?'Farsi':'' )).toLowerCase().includes(q));
  return list.map(l=>'<button class="langoption '+(l.code===selected?'chosen':'')+'" data-act="pick" data-code="'+l.code+'">'+flag(l.code)+l.name+'<small lang="'+l.code+'">'+l.native+'</small>'+(l.code===selected?icon('Check',18):'')+'</button>').join('')||'<p>'+t('No matching language','कोई भाषा नहीं मिली')+'</p>';
};

// Two families of offset curves, joined behind the microphone.
export function soundWave(){
  let svg='<svg aria-hidden="true" class="wave" viewBox="0 0 1100 146" preserveAspectRatio="none"><defs><linearGradient id="waveink"><stop stop-color="#9d80ff" stop-opacity=".16"/><stop offset=".15" stop-color="#8960ff"/><stop offset=".37" stop-color="#593dff"/><stop offset=".51" stop-color="#526aff"/><stop offset=".63" stop-color="#358efb"/><stop offset=".83" stop-color="#16c8da"/><stop offset="1" stop-color="#4ae1ca" stop-opacity=".23"/></linearGradient></defs>';
  for(let i=0;i<52;i++){
    const k=i/51, v=k*2-1;
    let d='M0 '+(73+v*6);
    for(let x=0;x<=1100;x+=5){
      const s=x<550?x:1100-x,f=x<550?1:-1;
      const gauss=(m,z)=>Math.exp(-(((s-m)/z)**2));
      const env=6+15*gauss(125,69)+49*gauss(290,95)+26*gauss(423,65);
      const a=(s/165+v*.46+(f===1?0:.36))*Math.PI;
      const b= Math.sin(a)*(.45+.50*Math.cos(v*1.5))+Math.sin(a*1.57-v*1.65)*.24;
      const y=73+f*(env*b+v*5+v*12*gauss(320,165));
      d+='L'+x+' '+y.toFixed(1);
    }
    svg+='<path d="'+d+'" fill="none" stroke="url(#waveink)" stroke-opacity="'+(.22+.38*(i%3===0))+'" stroke-width="1.08"/>';
  }
  return svg+'</svg>';
}
