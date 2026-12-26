// Original forum contributions for the local B1 writing drafts only.
import {readFileSync,writeFileSync} from 'node:fs'
const posts={
 goethe:[
 ['In meiner Straße fehlen Schattenplätze. Bäume würden den Sommer angenehmer machen.','Dans ma rue, il manque des endroits à l’ombre. Les arbres rendraient l’été plus agréable.','My street lacks shady spots. Trees would make summer more pleasant.','تفتقر شارعي إلى أماكن مظللة. ستجعل الأشجار الصيف ألطف.'],
 ['Mit dem Handy kann ich schnell etwas nachschlagen. Ein vollständiges Verbot finde ich zu streng.','Avec mon téléphone, je peux chercher rapidement une information. Une interdiction totale me paraît trop stricte.','I can look things up quickly on my phone. A complete ban seems too strict.','أستطيع البحث بسرعة عن المعلومات بهاتفي. أرى أن الحظر الكامل صارم جدًا.'],
 null,
 ['Am Wochenende fahre ich gern mit dem Rad ins Zentrum. Ohne Autos wäre der Weg sicherer.','Le week-end, j’aime aller au centre à vélo. Sans voitures, le trajet serait plus sûr.','I like cycling to the centre at weekends. Without cars the journey would be safer.','أحب ركوب الدراجة إلى المركز في عطلة الأسبوع. سيكون الطريق أكثر أمانًا دون سيارات.'],
 ['Ein autofreier Tag wäre ruhig, aber Geschäfte müssen trotzdem erreichbar bleiben.','Une journée sans voitures serait calme, mais les commerces doivent rester accessibles.','A car-free day would be quiet, but shops must remain accessible.','سيكون يوم بلا سيارات هادئًا، لكن يجب أن تظل المتاجر سهلة الوصول.'],
 ['Auf dem Land kenne ich meine Nachbarn gut. Für manche Einkäufe brauche ich allerdings ein Auto.','À la campagne, je connais bien mes voisins. Pour certains achats, j’ai toutefois besoin d’une voiture.','In the countryside I know my neighbours well. For some shopping I do need a car, though.','في الريف أعرف جيراني جيدًا. لكنني أحتاج إلى سيارة لبعض المشتريات.'],
 ['Mein gebrauchter Tisch war günstig und stabil. Vor dem Kauf sollte man ihn aber ansehen.','Ma table d’occasion était bon marché et solide. Il vaut toutefois mieux la voir avant l’achat.','My second-hand table was cheap and sturdy. It is worth seeing one before buying, though.','كانت طاولتي المستعملة رخيصة ومتينة. لكن من الأفضل معاينتها قبل الشراء.'],
 ['Bei einem Schulprojekt lerne ich viel über Zusammenarbeit. Hausaufgaben helfen mir aber beim Üben allein.','Un projet scolaire m’apprend à travailler en équipe. Les devoirs m’aident toutefois à m’entraîner seul.','A school project teaches me teamwork. Homework does help me practise on my own, though.','أتعلم التعاون في المشاريع المدرسية. لكن الواجبات تساعدني على التدريب بمفردي.'],
 ['Mit einer App übe ich jeden Tag ein paar Minuten. Für Gespräche brauche ich zusätzlich andere Menschen.','Avec une application, je m’entraîne quelques minutes par jour. Pour parler, j’ai aussi besoin d’autres personnes.','I practise for a few minutes daily with an app. For conversation I also need other people.','أتدرب يوميًا بضع دقائق باستخدام تطبيق. وللمحادثة أحتاج أيضًا إلى أشخاص آخرين.'],
 ['Im Park treffe ich Freunde ohne viel Geld auszugeben. Wichtig ist mir, dass die Wege gepflegt werden.','Au parc, je retrouve mes amis sans dépenser beaucoup. Je tiens à ce que les chemins soient entretenus.','I meet friends in the park without spending much. Well-maintained paths matter to me.','ألتقي أصدقائي في الحديقة دون إنفاق الكثير. يهمني أن تكون الممرات معتنى بها.']
 ],
 oesd:[
 ['Im Urlaub wandere ich gern, brauche aber auch Tage zum Ausruhen.','En vacances, j’aime faire des randonnées, mais j’ai aussi besoin de me reposer.','On holiday I enjoy hiking, but I also need days to rest.','أحب المشي في العطلة، لكنني أحتاج أيضًا إلى أيام للراحة.'],
 ['In einer großen Stadt finde ich viele Kurse. Auf dem Land gefällt mir die Ruhe.','Dans une grande ville, je trouve beaucoup de cours. À la campagne, j’aime le calme.','In a big city I find many courses. In the countryside I like the quiet.','أجد دورات كثيرة في المدينة الكبيرة. وفي الريف يعجبني الهدوء.'],
 ['Seit ich regelmäßig zu Fuß gehe, fühle ich mich fitter. Nicht alle haben dafür viel Zeit.','Depuis que je marche régulièrement, je me sens plus en forme. Tout le monde n’a pas beaucoup de temps.','Since I started walking regularly I feel fitter. Not everyone has much time for it.','منذ أن بدأت المشي بانتظام أشعر بلياقة أفضل. وليس لدى الجميع وقت كافٍ لذلك.'],
 ['Ein Besuch im Museum kann den Unterricht lebendig machen. Die Fahrt kostet allerdings Zeit.','Une visite au musée peut rendre les cours vivants. Le trajet prend toutefois du temps.','A museum visit can bring lessons to life. The journey does take time, though.','قد تجعل زيارة المتحف الدروس ممتعة. لكن الرحلة تستغرق وقتًا.'],
 ['Ich kaufe Bücher gebraucht und spare Geld. Bei technischen Geräten möchte ich sie vorher testen.','J’achète des livres d’occasion et j’économise. Pour les appareils techniques, je préfère les tester avant.','I buy second-hand books and save money. I prefer to test electronic devices first.','أشتري الكتب المستعملة وأوفر المال. وأفضل اختبار الأجهزة التقنية أولًا.'],
 ['Mit dem Rad bin ich flexibel. Bei starkem Regen nehme ich lieber den Bus.','À vélo, je suis libre de mes horaires. Sous une forte pluie, je préfère le bus.','Cycling gives me flexibility. In heavy rain I prefer the bus.','تمنحني الدراجة مرونة. وعند المطر الغزير أفضل الحافلة.'],
 ['Allein kann ich meine Ruhe haben. In einer Wohngemeinschaft teilt man dagegen die Kosten.','Seul, je peux être tranquille. En colocation, on partage en revanche les frais.','Living alone gives me peace and quiet. In a shared flat, costs are shared.','أستمتع بالهدوء عندما أعيش وحدي. وفي السكن المشترك نتقاسم التكاليف.'],
 ['Allein lerne ich in meinem Tempo. In der Gruppe kann ich sofort Fragen stellen.','Seul, j’apprends à mon rythme. En groupe, je peux poser des questions tout de suite.','Alone I learn at my own pace. In a group I can ask questions straight away.','أتعلم وحدي وفق وتيرتي. وفي المجموعة أستطيع طرح الأسئلة فورًا.'],
 ['Im Homeoffice spare ich den Arbeitsweg. Manchmal fehlt mir der Austausch mit dem Team.','En télétravail, j’économise le trajet. Les échanges avec l’équipe me manquent parfois.','Working from home saves me the commute. Sometimes I miss talking to the team.','يوفر لي العمل من المنزل وقت التنقل. وأفتقد أحيانًا التواصل مع الفريق.'],
 ['Selbst zu kochen ist günstig. Nach einem langen Arbeitstag fehlt mir aber oft die Zeit.','Cuisiner soi-même coûte peu. Après une longue journée de travail, je manque souvent de temps.','Cooking for myself is inexpensive. After a long workday I often lack time, though.','الطبخ في المنزل قليل التكلفة. لكن بعد يوم عمل طويل لا أجد الوقت غالبًا.']
 ]
}
for(const provider of ['goethe','oesd'])for(let n=1;n<=10;n++){
 const file='content-production/'+(provider==='goethe'?'de-original-skills-b1':'de-original-skills-multi')+'/'+provider+'-b1-modelltest-'+String(n).padStart(2,'0')+'-skills.json'
 const doc=JSON.parse(readFileSync(file,'utf8')),part=doc.revisions.find(r=>r.content.skill==='schreiben').content.parts[1],post=posts[provider][n-1]
 if(!post||part.texts.length)continue
 part.texts=[{title:'Forumsbeitrag',body:post[0]}]
 for(const [i,lang] of ['fr','en','ar'].entries()){
  part.translations[lang].titles=[['Message du forum','Forum post','مشاركة في المنتدى'][i]]
  part.translations[lang].texts=[post[i+1]]
 }
 if(process.argv.includes('--write'))writeFileSync(file,JSON.stringify(doc,null,2)+'\n')
}
