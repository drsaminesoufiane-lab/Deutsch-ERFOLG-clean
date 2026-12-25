"""Explanations of the grammatical structures used in the telc practice bank."""
def L(s): return dict(zip(('de','fr','en','ar'),s.split('|')))
RULES={k:L(v) for k,v in {
'main':"Im Hauptsatz steht das finite Verb an zweiter Stelle.|Dans une principale, le verbe conjugué occupe la deuxième position.|In a main clause the finite verb occupies second position.|في الجملة الرئيسية يأتي الفعل المصرف في الموضع الثاني.",
'that':"Nach einem Verb des Wartens, Hoffens oder Prüfens kann ein dass-Satz den Inhalt nennen.|Une subordonnée en dass précise le contenu de l’attente ou de l’espoir.|A dass-clause can state what is hoped or awaited.|توضح جملة dass مضمون الأمل أو الانتظار.",
'case':"Das Relativpronomen richtet sich im Kasus nach seiner Funktion im Relativsatz.|Le cas du relatif dépend de sa fonction dans la relative.|The relative pronoun’s case depends on its role in the relative clause.|تتحدد حالة ضمير الوصل حسب وظيفته في جملة الوصل.",
'zu':"Der Infinitiv mit zu ergänzt hier die übergeordnete Konstruktion.|L’infinitif avec zu complète ici la construction principale.|The zu-infinitive completes the governing construction here.|يكمل المصدر مع zu التركيب الرئيسي هنا.",
'irrealis':"Die irreale Bedingung verlangt hier den Konjunktiv II im Hauptsatz.|La condition irréelle appelle ici le subjonctif allemand II dans la principale.|The unreal condition requires the subjunctive II in the main clause.|يتطلب الشرط غير الواقعي صيغة Konjunktiv II في الجملة الرئيسية.",
'gen':"Die Präposition steht hier in der Standardsprache mit dem Genitiv.|La préposition régit ici le génitif en allemand standard.|The preposition takes the genitive in standard German here.|تتطلب أداة الجر المضاف إليه في الألمانية المعيارية هنا.",
'comp':"Nach einem Komparativ leitet als den Vergleich ein.|Après un comparatif, als introduit la comparaison.|After a comparative, als introduces the comparison.|بعد صيغة المقارنة تقدم als المقارنة.",
'pass':"Im Passiv mit Modalverb steht das Partizip II zusammen mit dem Infinitiv werden.|Au passif avec un modal, le participe II s’associe à l’infinitif werden.|In the modal passive, the past participle is followed by infinitive werden.|في المبني للمجهول مع فعل ناقص يأتي اسم المفعول مع المصدر werden.",
'perfpass':"Das Perfekt des Vorgangspassivs wird mit worden gebildet.|Le parfait du passif d’action se forme avec worden.|The perfect event passive is formed with worden.|يتكون الماضي التام للمبني للمجهول مع worden.",
'prep':"Das Verb oder Adjektiv verlangt hier eine feste Präposition; beachten Sie auch den folgenden Kasus.|Le verbe ou l’adjectif exige ici une préposition fixe et le cas qui suit.|The verb or adjective requires a fixed preposition here; note the following case.|يتطلب الفعل أو الصفة حرف جر ثابتا، مع الانتباه للحالة التالية.",
'purpose':"Damit leitet einen Zwecksatz mit eigenem Subjekt ein.|Damit introduit une proposition de but avec son propre sujet.|Damit introduces a purpose clause with its own subject.|تقدم damit جملة غاية لها فاعلها الخاص.",
'purposezu':"Um … zu drückt einen Zweck bei gleichem Handlungsträger aus.|Um … zu exprime un but lorsque le sujet est commun.|Um … zu expresses purpose with a shared subject.|يعبر um … zu عن الغاية عند اشتراك الفاعل.",
'when':"Die Konjunktion bezeichnet hier einen zeitlichen Zusammenhang.|La conjonction indique ici un rapport temporel.|The conjunction expresses a time relationship here.|تدل أداة الربط هنا على علاقة زمنية.",
'cause':"Weil nennt den Grund; das finite Verb steht am Ende des Nebensatzes.|Weil introduit la cause et place le verbe à la fin.|Weil introduces the reason and puts the finite verb last.|تقدم weil السبب ويأتي الفعل المصرف في النهاية.",
'if':"Ob leitet eine indirekte Ja-Nein-Frage ein.|Ob introduit une question indirecte fermée.|Ob introduces an indirect yes/no question.|تقدم ob سؤالا غير مباشر بنعم أو لا.",
'whenq':"Das Fragewort leitet eine indirekte Frage nach Zeit oder Grund ein.|Le mot interrogatif introduit une question indirecte de temps ou de cause.|The question word introduces an indirect question about time or reason.|تقدم أداة السؤال سؤالا غير مباشر عن الوقت أو السبب.",
'perf':"Im Perfekt steht das Partizip II mit dem passenden Hilfsverb.|Au parfait, le participe II accompagne l’auxiliaire approprié.|The perfect uses the past participle with the appropriate auxiliary.|يأتي اسم المفعول مع الفعل المساعد المناسب في الماضي التام."
}.items()}
CODES=[
"main that case zu irrealis gen comp pass prep main",
"that case pass irrealis prep gen zu comp whenq case",
"zu purpose case irrealis pass comp pass whenq when prep",
"purpose case irrealis perfpass gen zu when comp prep if",
"pass case irrealis that prep zu case comp whenq gen",
"cause zu case irrealis pass comp prep whenq gen prep",
"purposezu case irrealis pass if comp gen prep zu main",
"that case irrealis pass zu gen when comp when prep",
"if case pass irrealis zu comp prep gen perf prep",
"when case irrealis pass zu comp if gen prep main"
]
def reason(model,index):return RULES[CODES[model-1].split()[index]]
