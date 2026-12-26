// Add a choice of presentation topic to the original local B1 drafts.
import {readFileSync,writeFileSync} from 'node:fs'
const topics={
 goethe:[
  ['Öffentliche Parks in der Stadt','Ehrenamtliche Arbeit'],
  ['Einkaufen im Internet','Einkaufen im Geschäft'],
  ['Mehr Grün in der Stadt','Zu Fuß durch die Stadt'],
  ['Lernen in einer Gruppe oder allein','Ein neuer Sprachkurs'],
  ['Lernen mit digitalen Medien','Freizeit ohne Smartphone'],
  ['In einer Wohngemeinschaft leben','Allein wohnen'],
  ['Öffentliche Verkehrsmittel','Unterwegs mit dem Auto'],
  ['Sich ehrenamtlich engagieren','Freizeit für sich selbst'],
  ['In einer Großstadt leben','In einer kleineren Stadt leben'],
  ['Regelmäßig Sport treiben','Bewegung im Alltag']
 ],
 oesd:[
  ['Mit dem Fahrrad unterwegs','Zu Fuß zur Arbeit'],
  ['Ein Hobby lernen','Ein Musikinstrument lernen'],
  ['Sport im Alltag','Gesund essen'],
  ['Eine gute Nachbarschaft','Leben in einer neuen Stadt'],
  ['Feiern mit Familie und Freunden','Feste im Wohnviertel'],
  ['Kultur und Freizeit','Ein Besuch im Museum'],
  ['Umziehen und neu anfangen','Ein neues Land kennenlernen'],
  ['Eine Sprache lernen','Lernen mit dem Computer'],
  ['Arbeit und Berufswahl','Ein Praktikum machen'],
  ['Essen und Gesundheit','Selbst kochen']
 ]
}
// Translations of the alternative topics, in FR, EN and AR.
const alternatives={
 goethe:[
  ['Le bénévolat','Voluntary work','العمل التطوعي'],['Les achats en magasin','Shopping in a shop','التسوق في المتجر'],
  ['Se déplacer à pied en ville','Walking through the city','المشي في المدينة'],['Un nouveau cours de langue','A new language course','دورة لغة جديدة'],
  ['Les loisirs sans smartphone','Leisure without a smartphone','وقت الفراغ دون هاتف ذكي'],['Vivre seul','Living alone','العيش وحدك'],
  ['Se déplacer en voiture','Getting around by car','التنقل بالسيارة'],['Du temps libre pour soi','Free time for yourself','وقت الفراغ لنفسك'],
  ['Vivre dans une petite ville','Living in a smaller city','العيش في مدينة أصغر'],['Bouger au quotidien','Everyday exercise','الحركة في الحياة اليومية']
 ],
 oesd:[
  ['Aller au travail à pied','Walking to work','الذهاب إلى العمل مشيًا'],['Apprendre un instrument','Learning an instrument','تعلم العزف على آلة'],
  ['Manger sainement','Eating healthily','الغذاء الصحي'],['Vivre dans une nouvelle ville','Living in a new city','العيش في مدينة جديدة'],
  ['Les fêtes du quartier','Neighbourhood celebrations','احتفالات الحي'],['Une visite au musée','A museum visit','زيارة المتحف'],
  ['Découvrir un nouveau pays','Getting to know a new country','التعرف على بلد جديد'],['Apprendre avec un ordinateur','Learning with a computer','التعلم باستخدام الحاسوب'],
  ['Faire un stage','Doing an internship','القيام بتدريب عملي'],['Cuisiner soi-même','Cooking for yourself','الطبخ بنفسك']
 ]
}
const primary={
 goethe:[
  ['Les parcs publics en ville','Public parks in the city','الحدائق العامة في المدينة'],['Les achats en ligne','Online shopping','التسوق عبر الإنترنت'],
  ['Plus de verdure en ville','More green space in the city','مزيد من المساحات الخضراء في المدينة'],['Apprendre en groupe ou seul','Learning in a group or alone','التعلم في مجموعة أو بمفردك'],
  ['Apprendre avec les outils numériques','Learning with digital media','التعلم بالوسائط الرقمية'],['Vivre en colocation','Living in a shared flat','السكن المشترك'],
  ['Les transports publics','Public transport','النقل العام'],['Faire du bénévolat','Doing voluntary work','التطوع'],
  ['Vivre dans une grande ville','Living in a large city','العيش في مدينة كبيرة'],['Faire régulièrement du sport','Exercising regularly','ممارسة الرياضة بانتظام']
 ],
 oesd:[
  ['Se déplacer à vélo','Getting around by bicycle','التنقل بالدراجة'],['Apprendre un loisir','Learning a hobby','تعلم هواية'],
  ['Le sport au quotidien','Sport in everyday life','الرياضة في الحياة اليومية'],['Un bon voisinage','A good neighbourhood','حيّ جيد'],
  ['Faire la fête en famille et entre amis','Celebrating with family and friends','الاحتفال مع الأسرة والأصدقاء'],['Culture et loisirs','Culture and leisure','الثقافة ووقت الفراغ'],
  ['Déménager et repartir à zéro','Moving and starting again','الانتقال والبدء من جديد'],['Apprendre une langue','Learning a language','تعلم لغة'],
  ['Le travail et le choix du métier','Work and career choice','العمل واختيار المهنة'],['Alimentation et santé','Food and health','الغذاء والصحة']
 ]
}
const de='Wählen Sie ein Thema. Stellen Sie das Thema und den Aufbau vor. Berichten Sie von einer eigenen Erfahrung und der Situation in Ihrem Heimatland. Nennen Sie Vor- und Nachteile, geben Sie Beispiele und Ihre Meinung. Schließen Sie die Präsentation ab. Sprechen Sie etwa drei Minuten und beantworten Sie anschließend eine Frage.'
const guidance=[
 'Choisissez un thème. Présentez le thème et le plan. Parlez de votre expérience et de la situation dans votre pays. Donnez des avantages, des inconvénients, des exemples et votre avis. Concluez. Parlez environ trois minutes, puis répondez à une question.',
 'Choose a topic. Introduce it and outline your talk. Describe a personal experience and the situation in your home country. Give advantages, disadvantages, examples and your opinion. Conclude. Speak for about three minutes, then answer a question.',
 'اختر موضوعًا. قدّم الموضوع وخطة العرض. تحدث عن تجربة شخصية والوضع في بلدك. اذكر المزايا والعيوب والأمثلة ورأيك. اختم العرض. تحدث نحو ثلاث دقائق ثم أجب عن سؤال.'
]
for(const provider of ['goethe','oesd'])for(let n=1;n<=10;n++){
 const file='content-production/'+(provider==='goethe'?'de-original-skills-b1':'de-original-skills-multi')+'/'+provider+'-b1-modelltest-'+String(n).padStart(2,'0')+'-skills.json'
 const doc=JSON.parse(readFileSync(file,'utf8')),part=doc.revisions.find(r=>r.content.skill==='sprechen').content.parts[1]
 if(part.editorial_topic_choices)continue
 const [a,b]=topics[provider][n-1],format=(x,y)=>'A: '+x+' · B: '+y
 part.instruction=format(a,b)+'. '+de
 part.questions[0].prompt=part.instruction
 for(const [i,lang] of ['fr','en','ar'].entries()){
  const text=format(primary[provider][n-1][i],alternatives[provider][n-1][i])+'. '+guidance[i]
  part.translations[lang].instruction=text
  part.questions[0].translations[lang].prompt=text
 }
 part.editorial_topic_choices=true
 if(process.argv.includes('--write'))writeFileSync(file,JSON.stringify(doc,null,2)+'\n')
}
