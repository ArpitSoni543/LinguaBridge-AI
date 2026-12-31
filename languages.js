// Each row contains language metadata followed by nine locally translated phrases.
// Column order is fixed across languages to support any pairing without a network request.
const rows = [
"en|English|English|en-US|Hello, how are you?|Where is the station?|How much does this cost?|Can you help me?|Thank you very much.|I would like some water.|What time is it?|Good morning!|Please speak slowly.",
"hi|Hindi|हिन्दी|hi-IN|नमस्ते, आप कैसे हैं?|स्टेशन कहाँ है?|इसकी कीमत कितनी है?|क्या आप मेरी मदद कर सकते हैं?|आपका बहुत धन्यवाद।|मुझे थोड़ा पानी चाहिए।|कितने बजे हैं?|सुप्रभात!|कृपया धीरे बोलिए।",
"bn|Bengali|বাংলা|bn-IN|নমস্কার, আপনি কেমন আছেন?|স্টেশন কোথায়?|এটার দাম কত?|আপনি কি আমাকে সাহায্য করতে পারেন?|আপনাকে অনেক ধন্যবাদ।|আমার একটু জল চাই।|কটা বাজে?|সুপ্রভাত!|দয়া করে ধীরে বলুন।",
"gu|Gujarati|ગુજરાતી|gu-IN|નમસ્તે, તમે કેમ છો?|સ્ટેશન ક્યાં છે?|આની કિંમત કેટલી છે?|શું તમે મને મદદ કરી શકો છો?|તમારો ખૂબ આભાર.|મને થોડું પાણી જોઈએ છે.|કેટલા વાગ્યા છે?|સુપ્રભાત!|કૃપા કરીને ધીમે બોલો.",
"mr|Marathi|मराठी|mr-IN|नमस्कार, तुम्ही कसे आहात?|स्टेशन कुठे आहे?|याची किंमत किती आहे?|तुम्ही मला मदत करू शकता का?|तुमचे खूप आभार.|मला थोडं पाणी हवं आहे.|किती वाजले आहेत?|शुभ सकाळ!|कृपया हळू बोला.",
"pa|Punjabi|ਪੰਜਾਬੀ|pa-IN|ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?|ਸਟੇਸ਼ਨ ਕਿੱਥੇ ਹੈ?|ਇਸ ਦੀ ਕੀਮਤ ਕਿੰਨੀ ਹੈ?|ਕੀ ਤੁਸੀਂ ਮੇਰੀ ਮਦਦ ਕਰ ਸਕਦੇ ਹੋ?|ਤੁਹਾਡਾ ਬਹੁਤ ਧੰਨਵਾਦ।|ਮੈਨੂੰ ਥੋੜ੍ਹਾ ਪਾਣੀ ਚਾਹੀਦਾ ਹੈ।|ਕੀ ਸਮਾਂ ਹੋਇਆ ਹੈ?|ਸ਼ੁਭ ਸਵੇਰ!|ਕਿਰਪਾ ਕਰਕੇ ਹੌਲੀ ਬੋਲੋ।",
"ta|Tamil|தமிழ்|ta-IN|வணக்கம், நீங்கள் எப்படி இருக்கிறீர்கள்?|நிலையம் எங்கே உள்ளது?|இதன் விலை என்ன?|நீங்கள் எனக்கு உதவ முடியுமா?|மிக்க நன்றி.|எனக்குக் கொஞ்சம் தண்ணீர் வேண்டும்.|இப்போது மணி என்ன?|காலை வணக்கம்!|தயவுசெய்து மெதுவாகப் பேசுங்கள்.",
"te|Telugu|తెలుగు|te-IN|నమస్కారం, మీరు ఎలా ఉన్నారు?|స్టేషన్ ఎక్కడ ఉంది?|దీని ధర ఎంత?|మీరు నాకు సహాయం చేయగలరా?|మీకు చాలా ధన్యవాదాలు.|నాకు కొంచెం నీళ్లు కావాలి.|సమయం ఎంత అయింది?|శుభోదయం!|దయచేసి నెమ్మదిగా మాట్లాడండి.",
"kn|Kannada|ಕನ್ನಡ|kn-IN|ನಮಸ್ಕಾರ, ನೀವು ಹೇಗಿದ್ದೀರಿ?|ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?|ಇದರ ಬೆಲೆ ಎಷ್ಟು?|ನೀವು ನನಗೆ ಸಹಾಯ ಮಾಡಬಹುದೇ?|ತುಂಬಾ ಧನ್ಯವಾದಗಳು.|ನನಗೆ ಸ್ವಲ್ಪ ನೀರು ಬೇಕು.|ಈಗ ಎಷ್ಟು ಗಂಟೆ?|ಶುಭೋದಯ!|ದಯವಿಟ್ಟು ನಿಧಾನವಾಗಿ ಮಾತನಾಡಿ.",
"ml|Malayalam|മലയാളം|ml-IN|നമസ്കാരം, സുഖമാണോ?|സ്റ്റേഷൻ എവിടെയാണ്?|ഇതിന്റെ വില എത്രയാണ്?|എന്നെ സഹായിക്കാമോ?|വളരെ നന്ദി.|എനിക്ക് കുറച്ച് വെള്ളം വേണം.|സമയം എത്രയായി?|സുപ്രഭാതം!|ദയവായി പതുക്കെ സംസാരിക്കൂ.",
"ur|Urdu|اردو|ur-IN|السلام علیکم، آپ کیسے ہیں؟|اسٹیشن کہاں ہے؟|اس کی قیمت کیا ہے؟|کیا آپ میری مدد کر سکتے ہیں؟|آپ کا بہت شکریہ۔|مجھے تھوڑا پانی چاہیے۔|کیا وقت ہوا ہے؟|صبح بخیر!|براہ کرم آہستہ بولیں۔",
"or|Odia|ଓଡ଼ିଆ|or-IN|ନମସ୍କାର, ଆପଣ କେମିତି ଅଛନ୍ତି?|ଷ୍ଟେସନ କେଉଁଠି ଅଛି?|ଏହାର ଦାମ କେତେ?|ଆପଣ ମୋତେ ସାହାଯ୍ୟ କରିପାରିବେ କି?|ଆପଣଙ୍କୁ ବହୁତ ଧନ୍ୟବାଦ।|ମୋତେ କିଛି ପାଣି ଦରକାର।|କେତେ ବାଜିଛି?|ସୁପ୍ରଭାତ!|ଦୟାକରି ଧୀରେ କୁହନ୍ତୁ।",
"as|Assamese|অসমীয়া|as-IN|নমস্কাৰ, আপুনি কেনে আছে?|ষ্টেচন ক’ত আছে?|ইয়াৰ দাম কিমান?|আপুনি মোক সহায় কৰিব পাৰিবনে?|আপোনাক বহুত ধন্যবাদ।|মোক অলপ পানী লাগে।|কেইটা বাজিছে?|সুপ্ৰভাত!|অনুগ্ৰহ কৰি লাহে লাহে কওক।",
"es|Spanish|Español|es-ES|Hola, ¿cómo estás?|¿Dónde está la estación?|¿Cuánto cuesta esto?|¿Puedes ayudarme?|Muchas gracias.|Quisiera un poco de agua.|¿Qué hora es?|¡Buenos días!|Por favor, habla despacio.",
"fr|French|Français|fr-FR|Bonjour, comment allez-vous ?|Où est la gare ?|Combien ça coûte ?|Pouvez-vous m’aider ?|Merci beaucoup.|Je voudrais un peu d’eau.|Quelle heure est-il ?|Bonjour !|Parlez lentement, s’il vous plaît.",
"de|German|Deutsch|de-DE|Hallo, wie geht es Ihnen?|Wo ist der Bahnhof?|Wie viel kostet das?|Können Sie mir helfen?|Vielen Dank.|Ich hätte gern etwas Wasser.|Wie spät ist es?|Guten Morgen!|Bitte sprechen Sie langsam.",
"zh|Chinese (Mandarin)|简体中文|zh-CN|你好，你好吗？|车站在哪里？|这个多少钱？|你能帮我吗？|非常感谢。|我想喝点水。|现在几点？|早上好！|请说慢一点。",
"ja|Japanese|日本語|ja-JP|こんにちは、お元気ですか？|駅はどこですか？|これはいくらですか？|手伝っていただけますか？|どうもありがとうございます。|お水を少しください。|今何時ですか？|おはようございます！|ゆっくり話してください。",
"ko|Korean|한국어|ko-KR|안녕하세요, 잘 지내세요?|역이 어디에 있나요?|이거 얼마예요?|도와주실 수 있나요?|정말 감사합니다.|물 좀 주세요.|지금 몇 시예요?|좋은 아침이에요!|천천히 말씀해 주세요.",
"ar|Arabic|العربية|ar-SA|مرحبًا، كيف حالك؟|أين المحطة؟|كم سعر هذا؟|هل يمكنك مساعدتي؟|شكرًا جزيلًا.|أود بعض الماء.|كم الساعة؟|صباح الخير!|تحدث ببطء من فضلك.",
"it|Italian|Italiano|it-IT|Ciao, come stai?|Dov’è la stazione?|Quanto costa questo?|Puoi aiutarmi?|Grazie mille.|Vorrei dell’acqua.|Che ore sono?|Buongiorno!|Parla lentamente, per favore.",
"pt|Portuguese|Português|pt-BR|Olá, como você está?|Onde fica a estação?|Quanto custa isto?|Você pode me ajudar?|Muito obrigado.|Eu gostaria de um pouco de água.|Que horas são?|Bom dia!|Por favor, fale devagar.",
"ru|Russian|Русский|ru-RU|Здравствуйте, как вы?|Где находится станция?|Сколько это стоит?|Вы можете мне помочь?|Большое спасибо.|Я хочу немного воды.|Который час?|Доброе утро!|Говорите медленнее, пожалуйста.",
"tr|Turkish|Türkçe|tr-TR|Merhaba, nasılsınız?|İstasyon nerede?|Bunun fiyatı ne kadar?|Bana yardım edebilir misiniz?|Çok teşekkür ederim.|Biraz su istiyorum.|Saat kaç?|Günaydın!|Lütfen yavaş konuşun.",
"th|Thai|ไทย|th-TH|สวัสดี สบายดีไหม|สถานีอยู่ที่ไหน|อันนี้ราคาเท่าไหร่|ช่วยฉันหน่อยได้ไหม|ขอบคุณมาก|ขอน้ำหน่อยได้ไหม|ตอนนี้กี่โมงแล้ว|อรุณสวัสดิ์|กรุณาพูดช้า ๆ",
"id|Indonesian|Bahasa Indonesia|id-ID|Halo, apa kabar?|Di mana stasiunnya?|Berapa harga ini?|Bisakah Anda membantu saya?|Terima kasih banyak.|Saya ingin sedikit air.|Sekarang jam berapa?|Selamat pagi!|Tolong bicara pelan-pelan.",
"vi|Vietnamese|Tiếng Việt|vi-VN|Xin chào, bạn khỏe không?|Nhà ga ở đâu?|Cái này giá bao nhiêu?|Bạn có thể giúp tôi không?|Cảm ơn bạn rất nhiều.|Tôi muốn một ít nước.|Bây giờ là mấy giờ?|Chào buổi sáng!|Vui lòng nói chậm lại.",
"nl|Dutch|Nederlands|nl-NL|Hallo, hoe gaat het?|Waar is het station?|Hoeveel kost dit?|Kunt u mij helpen?|Hartelijk dank.|Ik wil graag wat water.|Hoe laat is het?|Goedemorgen!|Spreek alstublieft langzaam.",
"pl|Polish|Polski|pl-PL|Cześć, jak się masz?|Gdzie jest stacja?|Ile to kosztuje?|Czy możesz mi pomóc?|Bardzo dziękuję.|Poproszę trochę wody.|Która godzina?|Dzień dobry!|Proszę mówić powoli.",
"uk|Ukrainian|Українська|uk-UA|Вітаю, як справи?|Де станція?|Скільки це коштує?|Ви можете мені допомогти?|Щиро дякую.|Я хочу трохи води.|Котра година?|Доброго ранку!|Говоріть повільніше, будь ласка.",
"ne|Nepali|नेपाली|ne-NP|नमस्ते, तपाईंलाई कस्तो छ?|स्टेसन कहाँ छ?|यसको मूल्य कति हो?|के तपाईं मलाई मद्दत गर्न सक्नुहुन्छ?|धेरै धन्यवाद।|मलाई अलिकति पानी चाहिन्छ।|कति बज्यो?|शुभ प्रभात!|कृपया बिस्तारै बोल्नुहोस्।",
"fa|Persian|فارسی|fa-IR|سلام، حال شما چطور است؟|ایستگاه کجاست؟|قیمت این چقدر است؟|می‌توانید به من کمک کنید؟|خیلی ممنون.|کمی آب می‌خواهم.|ساعت چند است؟|صبح بخیر!|لطفاً آهسته صحبت کنید.",
"he|Hebrew|עברית|he-IL|שלום, מה שלומך?|איפה התחנה?|כמה זה עולה?|אפשר לעזור לי?|תודה רבה.|אני רוצה קצת מים.|מה השעה?|בוקר טוב!|בבקשה לדבר לאט.",
"el|Greek|Ελληνικά|el-GR|Γεια σας, τι κάνετε;|Πού είναι ο σταθμός;|Πόσο κοστίζει αυτό;|Μπορείτε να με βοηθήσετε;|Ευχαριστώ πολύ.|Θα ήθελα λίγο νερό.|Τι ώρα είναι;|Καλημέρα!|Μιλήστε αργά, παρακαλώ.",
"sv|Swedish|Svenska|sv-SE|Hej, hur mår du?|Var ligger stationen?|Hur mycket kostar det här?|Kan du hjälpa mig?|Tack så mycket.|Jag skulle vilja ha lite vatten.|Hur mycket är klockan?|God morgon!|Tala långsamt, tack.",
"da|Danish|Dansk|da-DK|Hej, hvordan har du det?|Hvor ligger stationen?|Hvad koster det her?|Kan du hjælpe mig?|Mange tak.|Jeg vil gerne have lidt vand.|Hvad er klokken?|Godmorgen!|Tal venligst langsomt.",
"fi|Finnish|Suomi|fi-FI|Hei, mitä kuuluu?|Missä asema on?|Paljonko tämä maksaa?|Voitko auttaa minua?|Kiitos paljon.|Haluaisin vähän vettä.|Paljonko kello on?|Hyvää huomenta!|Puhu hitaasti, kiitos.",
"ms|Malay|Bahasa Melayu|ms-MY|Helo, apa khabar?|Di mana stesen itu?|Berapakah harga ini?|Bolehkah anda membantu saya?|Terima kasih banyak.|Saya mahu sedikit air.|Pukul berapa sekarang?|Selamat pagi!|Tolong bercakap perlahan-lahan.",
"tl|Filipino|Filipino|fil-PH|Kumusta ka?|Nasaan ang istasyon?|Magkano ito?|Maaari mo ba akong tulungan?|Maraming salamat.|Gusto ko ng kaunting tubig.|Anong oras na?|Magandang umaga!|Pakibagalan ang pagsasalita.",
"sw|Swahili|Kiswahili|sw-KE|Habari yako?|Kituo kiko wapi?|Hii ni bei gani?|Unaweza kunisaidia?|Asante sana.|Ningependa maji kidogo.|Saa ngapi sasa?|Habari za asubuhi!|Tafadhali ongea polepole."
];
export const languages = Object.fromEntries(rows.map(row=>{
  const [code,name,native,locale,...phrases]=row.split('|');
  return [code,{code,name,native,locale,phrases,dir:['ar','ur','fa','he'].includes(code)?'rtl':'ltr'}];
}));
export const roman = ['Namaste, aap kaise hain?', 'Station kahaan hai?', 'Iski keemat kitni hai?', 'Kya aap meri madad kar sakte hain?', 'Aapka bahut dhanyavaad.', 'Mujhe thoda paani chaahiye.', 'Kitne baje hain?', 'Suprabhaat!', 'Kripya dheere boliye.'];
export const shortcuts=['Hand','TrainFront','ShoppingBag','HeartHandshake','MessageCircle','Coffee','Clock3','Hand','MessagesSquare'];

// Compact greetings are separate from the sentence examples.
const greetings = {
 en:'Hello|Thank you|How are you?|I love you',hi:'नमस्ते|धन्यवाद|आप कैसे हैं?|मुझे आपसे प्यार है',
 bn:'নমস্কার|ধন্যবাদ|আপনি কেমন আছেন?|আমি তোমাকে ভালোবাসি',gu:'નમસ્તે|આભાર|તમે કેમ છો?|હું તને પ્રેમ કરું છું',
 mr:'नमस्कार|धन्यवाद|तुम्ही कसे आहात?|माझे तुझ्यावर प्रेम आहे',pa:'ਸਤ ਸ੍ਰੀ ਅਕਾਲ|ਧੰਨਵਾਦ|ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?|ਮੈਨੂੰ ਤੇਰੇ ਨਾਲ ਪਿਆਰ ਹੈ',
 ta:'வணக்கம்|நன்றி|நீங்கள் எப்படி இருக்கிறீர்கள்?|நான் உன்னை நேசிக்கிறேன்',te:'నమస్కారం|ధన్యవాదాలు|మీరు ఎలా ఉన్నారు?|నేను నిన్ను ప్రేమిస్తున్నాను',
 kn:'ನಮಸ್ಕಾರ|ಧನ್ಯವಾದಗಳು|ನೀವು ಹೇಗಿದ್ದೀರಿ?|ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ',ml:'നമസ്കാരം|നന്ദി|സുഖമാണോ?|ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു',
 ur:'السلام علیکم|شکریہ|آپ کیسے ہیں؟|مجھے آپ سے محبت ہے',or:'ନମସ୍କାର|ଧନ୍ୟବାଦ|ଆପଣ କେମିତି ଅଛନ୍ତି?|ମୁଁ ତୁମକୁ ଭଲ ପାଏ',
 as:'নমস্কাৰ|ধন্যবাদ|আপুনি কেনে আছে?|মই তোমাক ভাল পাওঁ', es:'Hola|Gracias|¿Cómo estás?|Te quiero',fr:'Bonjour|Merci|Comment allez-vous ?|Je t’aime',
 de:'Hallo|Danke|Wie geht es Ihnen?|Ich liebe dich',zh:'你好|谢谢|你好吗？|我爱你',ja:'こんにちは|ありがとう|お元気ですか？|愛しています',
 ko:'안녕하세요|감사합니다|잘 지내세요?|사랑해요',ar:'مرحبًا|شكرًا|كيف حالك؟|أحبك',it:'Ciao|Grazie|Come stai?|Ti amo',
 pt:'Olá|Obrigado|Como você está?|Eu te amo',ru:'Здравствуйте|Спасибо|Как вы?|Я тебя люблю',tr:'Merhaba|Teşekkürler|Nasılsınız?|Seni seviyorum',
 th:'สวัสดี|ขอบคุณ|สบายดีไหม|ฉันรักคุณ',id:'Halo|Terima kasih|Apa kabar?|Aku cinta kamu',vi:'Xin chào|Cảm ơn|Bạn khỏe không?|Tôi yêu bạn',
 nl:'Hallo|Dank je|Hoe gaat het?|Ik hou van jou',pl:'Cześć|Dziękuję|Jak się masz?|Kocham cię',uk:'Вітаю|Дякую|Як справи?|Я тебе кохаю',
 ne:'नमस्ते|धन्यवाद|तपाईंलाई कस्तो छ?|म तिमीलाई माया गर्छु',fa:'سلام|متشکرم|حال شما چطور است؟|دوستت دارم',he:'שלום|תודה|מה שלומך?|אני אוהב אותך',
 el:'Γεια σας|Ευχαριστώ|Τι κάνετε;|Σ’ αγαπώ',sv:'Hej|Tack|Hur mår du?|Jag älskar dig',da:'Hej|Tak|Hvordan har du det?|Jeg elsker dig',
 fi:'Hei|Kiitos|Mitä kuuluu?|Rakastan sinua',ms:'Helo|Terima kasih|Apa khabar?|Saya cinta awak',tl:'Kumusta|Salamat|Kumusta ka?|Mahal kita',
 sw:'Habari|Asante|Hujambo?|Nakupenda'
};
for(const [key,group] of Object.entries(greetings))languages[key].phrases.push(...group.split('|'));
roman.push('Namaste','Dhanyavaad','Aap kaise hain?','Mujhe aapse pyaar hai');
