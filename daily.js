import {languages} from './languages.js';

const extra=[
 ['greet','How was your day?','आपका दिन कैसा रहा?'],
 ['greet','Nice to meet you.','आपसे मिलकर अच्छा लगा।'],
 ['greet','What is your name?','आपका नाम क्या है?'],
 ['greet','Where are you from?','आप कहाँ से हैं?'],
 ['greet','I am fine, thank you.','मैं ठीक हूँ, धन्यवाद।'],
 ['greet','Good evening!','शुभ संध्या!'],
 ['greet','Good night!','शुभ रात्रि!'],
 ['greet','See you tomorrow.','कल मिलते हैं।'],
 ['greet','Please take care.','अपना ध्यान रखिए।'],
 ['travel','Where is the nearest train station?','सबसे नज़दीकी रेलवे स्टेशन कहाँ है?'],
 ['travel','Where is the bus stop?','बस स्टॉप कहाँ है?'],
 ['travel','How far is it from here?','यहाँ से कितनी दूर है?'],
 ['travel','Please stop here.','कृपया यहाँ रोक दीजिए।'],
 ['travel','Where is the restroom?','शौचालय कहाँ है?'],
 ['travel','How much is the fare?','किराया कितना है?'],
 ['travel','Please show me the way.','कृपया मुझे रास्ता बताइए।'],
 ['travel','I need a ticket to Jaipur.','मुझे जयपुर का एक टिकट चाहिए।'],
 ['food','Have you eaten?','क्या आपने खाना खा लिया?'],
 ['food','May I see the menu?','क्या मैं मेन्यू देख सकता हूँ?'],
 ['food','I would like a cup of tea.','मुझे एक कप चाय चाहिए।'],
 ['food','Please make it less spicy.','कृपया मिर्च कम डालिए।'],
 ['food','Do you have vegetarian food?','क्या आपके यहाँ शाकाहारी खाना मिलता है?'],
 ['food','The food is delicious.','खाना बहुत स्वादिष्ट है।'],
 ['food','May I have the bill, please?','कृपया बिल दीजिए।'],
 ['shop','Can you lower the price?','क्या आप दाम कम कर सकते हैं?'],
 ['shop','Can I pay by card?','क्या मैं कार्ड से भुगतान कर सकता हूँ?'],
 ['shop','Do you accept UPI?','क्या आप यूपीआई से पैसे लेते हैं?'],
 ['shop','I need fifteen metres of blue denim.','मुझे पंद्रह मीटर नीला डेनिम चाहिए।'],
 ['shop','Fifty metres at ₹180 a metre?','₹180 प्रति मीटर के हिसाब से पचास मीटर?'],
 ['shop','Please give me a receipt.','कृपया मुझे रसीद दीजिए।'],
 ['shop','When will it be delivered?','यह कब पहुँचेगा?'],
 ['shop','Do you have another colour?','क्या आपके पास दूसरे रंग में है?'],
 ['home','I am on my way.','मैं रास्ते में हूँ।'],
 ['home','Please call me later.','कृपया मुझे बाद में फ़ोन कीजिए।'],
 ['home','I will be ten minutes late.','मुझे दस मिनट की देर होगी।'],
 ['home','Please send me the address.','कृपया मुझे पता भेज दीजिए।'],
 ['home','When are you coming home?','आप घर कब आ रहे हैं?'],
 ['home','What time is the meeting?','बैठक कितने बजे है?'],
 ['home','Where should I submit the form?','फ़ॉर्म कहाँ जमा करना है?'],
 ['home','Take it to counter three before four this afternoon.','आज शाम चार बजे से पहले काउंटर नंबर तीन पर जमा करें।'],
 ['home','Can I submit my assignment a day later?','क्या मैं अपनी असाइनमेंट एक दिन बाद जमा कर सकता हूँ?'],
 ['home','Please wait for a minute.','कृपया एक मिनट रुकिए।'],
 ['help','I do not understand.','मुझे समझ नहीं आया।'],
 ['help','Can you repeat that?','क्या आप फिर से कह सकते हैं?'],
 ['help','Please write it down.','कृपया इसे लिख दीजिए।'],
 ['help','Do you speak English?','क्या आप अंग्रेज़ी बोलते हैं?'],
 ['help','Do you speak Hindi?','क्या आप हिंदी बोलते हैं?'],
 ['help','My phone is out of charge.','मेरे फ़ोन की बैटरी खत्म हो गई है।'],
 ['help','Could you please explain this?','क्या आप कृपया यह समझा सकते हैं?'],
 ['help','I am sorry.','मुझे माफ़ कीजिए।']
];
export const groups={all:['All','सभी'],greet:['Greetings','नमस्ते'],home:['Daily life','रोज़मर्रा'],travel:['Travel','सफ़र'],shop:['Shopping','खरीदारी'],food:['Food','खाना'],help:['Help','मदद']};
const groupIds=['greet','travel','shop','help','greet','food','home','greet','help','greet','greet','greet','home'];
export function phrases(from,to){
 const base=languages[from].phrases.map((s,i)=>({group:groupIds[i],source:s,target:languages[to].phrases[i]}));
 if(['en-hi','hi-en'].includes(from+'-'+to))base.push(...extra.map(([group,en,hi])=>({group,source:from==='en'?en:hi,target:to==='en'?en:hi})));
 return base;
}
export const daily=extra;
