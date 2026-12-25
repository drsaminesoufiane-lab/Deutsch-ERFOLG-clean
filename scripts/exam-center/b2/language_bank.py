"""Original telc-style grammar and lexical cloze texts. Keys refer to German forms."""
# Each row contains a complete sentence with one gap, its answer and two distractors.
GRAMMAR = [
"""Obwohl die Nachfrage steigt, ___ die Bibliothek vorerst geschlossen.|bleibt|bleiben|geblieben
Die Leitung wartet darauf, ___ die Stadt den Antrag genehmigt.|dass|als|obwohl
Die Bücher, ___ wir gestern bestellt haben, fehlen noch.|die|denen|deren
Es wäre sinnvoll, die Öffnungszeiten ___ verlängern.|zu|um|damit
Wir hätten länger gelesen, wenn das Haus offen gewesen ___.|wäre|ist|wird
Wegen ___ Umbaus ist der Saal gesperrt.|des|dem|der
Der Raum ist größer, ___ wir angenommen hatten.|als|wie|wenn
Die Ausweise müssen am Eingang gezeigt ___.|werden|worden|wären
Die Nutzer können sich ___ eine Führung anmelden.|für|gegen|ohne
Seit die Räume renoviert wurden, ___ sie heller.|wirken|wirkte|gewirkt""",
"""Die Händler hoffen, ___ mehr Kunden zu Fuß kommen.|dass|obwohl|sobald
Der Platz, ___ die Stände stehen, ist gesperrt.|auf dem|auf den|auf dessen
Die Ware wird nur gegen Beleg ___.|ausgegeben|ausgeben|ausgab
Wenn die Zufahrt breiter wäre, ___ Lieferungen leichter.|wären|werden|wurden
Die Kosten hängen ___ der Liefermenge ab.|von|über|für
Trotz ___ Regens blieben die Stände geöffnet.|des|dem|den
Die Händler bitten darum, pünktlich ___.|anzuliefern|anzuliefern zu|anliefern
Der Markt beginnt früher, ___ die Läden öffnen.|bevor|nachdem|obwohl
Niemand weiß, ___ die Zufahrt wieder frei wird.|wann|obwohl|damit
Die Kisten, mit ___ die Waren transportiert werden, sind neu.|denen|deren|die""",
"""Die Fachkräfte haben sich darauf geeinigt, Fälle ___ anonymisieren.|zu|um|damit
Der Bericht wurde erstellt, ___ die Übergabe sicherer wird.|damit|obwohl|währenddessen
Die Kollegin, ___ wir gestern gesprochen haben, leitet die Gruppe.|mit der|mit die|mit deren
Hätte man die Angaben geprüft, ___ der Fehler aufgefallen.|wäre|ist|wird
Auf die Frage hin wurde das Verfahren genauer ___.|erläutert|erläutern|erläuterte
Die Übergabe dauert länger, ___ vorgesehen war.|als|wie|ob
Die Akten dürfen nur von Befugten ___ werden.|eingesehen|einsehen|einsahen
Niemand kann sagen, ___ die Schulung stattfindet.|wann|obwohl|sodass
Die Änderung gilt, ___ sie schriftlich bestätigt wurde.|sobald|trotz|wegen
Die Leitung besteht ___ einer klaren Dokumentation.|auf|über|für""",
"""Der Garten wird gepflegt, ___ alle etwas davon haben.|damit|obwohl|währenddessen
Die Beete, ___ wir Gemüse anbauen, liegen hinten.|auf denen|auf die|auf deren
Wenn wir mehr Wasser hätten, ___ wir mehr pflanzen.|könnten|können|konnten
Die Samen sind gestern verteilt ___.|worden|werden|gewesen
Wegen ___ Frosts bleibt das Beet leer.|des|dem|den
Es lohnt sich, den Boden vorher ___.|zu lockern|lockern zu|gelockert
Wir warten, ___ die Lieferung eintrifft.|bis|obwohl|seitdem nicht
Die Ernte war größer, ___ wir gedacht hatten.|als|wie|wenn
Die Gruppe hat sich ___ den Schutz der Bäume eingesetzt.|für|über|gegenüber
Die Leitung fragt, ___ noch jemand mitarbeiten möchte.|ob|weil|obwohl""",
"""Die Geräte sollen überprüft ___, bevor sie ausgeliehen werden.|werden|worden|wären
Die Person, ___ das Kabel gehört, wartet draußen.|der|den|die
Falls der Akku leer wäre, ___ das Gerät aus.|fiele|fällt|gefallen
Die Anleitung ist so geschrieben, ___ auch Anfänger sie verstehen.|dass|als|ob
Die Werkstatt arbeitet seit zwei Wochen ___ einem neuen Plan.|nach|gegen|ohne dass
Es ist wichtig, die Schaltung vorher ___.|zu prüfen|prüfen zu|geprüft
Die Geräte, mit ___ wir messen, sind kalibriert.|denen|deren|die
Die Messung dauerte länger, ___ wir erwartet hatten.|als|wie|ob
Die Technikerin fragt, ___ die Sicherung ausgelöst hat.|warum|obwohl|damit
Nach ___ Prüfung wurde das Gerät freigegeben.|der|die|den""",
"""Die Bahn fährt seltener, ___ die Strecke erneuert wird.|weil|als|ob
Die Reisenden hoffen, den Anschluss noch ___ erreichen.|zu|um|damit
Der Zug, in ___ wir sitzen, hält nicht am Flughafen.|dem|den|dessen
Wäre der Bus pünktlich, ___ wir den Zug noch.|erreichten|erreichen|erreicht
Die Fahrkarten müssen vor der Abfahrt gekauft ___.|werden|worden|wären
Die Wartezeit ist kürzer, ___ sie gestern war.|als|wie|wenn
Die Ansage weist ___ eine Umleitung hin.|auf|für|über
Wir wissen nicht, ___ der Aufzug wieder funktioniert.|wann|obwohl|sodass
Trotz ___ Verspätung blieb der Anschluss erreichbar.|der|dem|den
Die Reisenden haben sich ___ eine Erstattung entschieden.|für|gegenüber|über""",
"""Der Verein sammelt Geld, ___ die Honorare zu bezahlen.|um|damit|dass
Die Räume, ___ wir proben, sind teuer.|in denen|in die|in deren
Wenn wir sparen könnten, ___ wir mehr Konzerte anbieten.|würden|werden|worden
Die Ausgaben müssen belegt ___.|werden|worden|wären
Die Gruppe fragt, ___ der Zuschuss ausreicht.|ob|weil|obwohl
Der Eintritt kostet weniger, ___ wir erwartet hatten.|als|wie|wenn
Trotz ___ hohen Kosten findet das Konzert statt.|der|dem|den
Die Leitung hat sich ___ eine Förderung beworben.|um|für|über
Es hilft, die Ausgaben frühzeitig ___.|zu planen|planen zu|geplant
Seit die Tür erneuert wurde, ___ sie sich leichter öffnen.|lässt|lassen|gelassen""",
"""Die Anwohner fordern, ___ vor sieben Uhr kein Motor läuft.|dass|obwohl|sobald
Der Platz, ___ die Lieferwagen halten, ist markiert.|an dem|an den|an deren
Wenn die Regel früher gegolten hätte, ___ weniger Beschwerden eingegangen.|wären|sind|werden
Die Lieferzeiten werden künftig schriftlich ___.|vereinbart|vereinbaren|vereinbarte
Es ist nötig, die Radwege frei ___ halten.|zu|um|damit
Trotz ___ Lärms blieb der Laden geöffnet.|des|dem|der
Die Fahrer warten, ___ die Schranke geöffnet wird.|bis|obwohl|seitdem nicht
Der neue Plan ist klarer, ___ der alte war.|als|wie|wenn
Die Leitung informiert die Fahrer, bevor sie ___.|ankommen|angekommen|ankam
Die Anwohner haben sich ___ einer Einigung gefreut.|über|an|für""",
"""Bitte prüfen Sie, ___ die Vollmacht unterschrieben ist.|ob|weil|obwohl
Die Person, ___ Antrag fehlt, wird benachrichtigt.|deren|der|die
Die Daten dürfen erst nach der Prüfung gelöscht ___.|werden|worden|wären
Wenn die Nummer falsch wäre, ___ die Auskunft nicht erteilt.|würde|wird|worden
Es empfiehlt sich, einen Termin ___ vereinbaren.|zu|um|damit
Der Schalter schließt später, ___ wir dachten.|als|wie|wenn
Die Mitarbeitenden weisen ___ den Notdienst hin.|auf|für|über
Wegen ___ fehlenden Belegs verzögert sich die Prüfung.|des|dem|der
Wir melden uns, sobald die Unterlagen ___ sind.|eingegangen|eingehen|einging
Die Auskunft hängt ___ der Bestätigung ab.|von|über|für""",
"""Die Aufnahme soll geprüft werden, ___ die Schicht beginnt.|bevor|obwohl|sodass
Die Geräte, ___ wir brauchen, stehen vor Ort.|die|denen|deren
Wenn Teilzeitkräfte teilnehmen könnten, ___ mehr Menschen mitmachen.|würden|werden|worden
Die Freistellung muss frühzeitig beantragt ___.|werden|worden|wären
Es ist wichtig, alle gleich zu ___.|behandeln|behandelt|behandelten
Die Aufnahme dauert länger, ___ geplant war.|als|wie|wenn
Die Leitung fragt, ___ die Schulung verschoben werden soll.|ob|weil|obwohl
Trotz ___ knappen Zeit wurden alle informiert.|der|dem|den
Die Schulung hängt ___ der Verfügbarkeit der Geräte ab.|von|über|für
Seit der Plan geändert wurde, ___ mehr Plätze frei.|sind|ist|gewesen"""
]
# Ten lexical passages, each with a separate word bank. Entries are gap, correct word.
LEX = [
("Für die neue Lernzone wurde ein Buchungssystem ___.|eingeführt","Die Auslastung wurde zwei Wochen lang ___.|erfasst","Ungenutzte Plätze können wieder ___.|vergeben","Die Frist wurde um zehn Minuten ___.|verkürzt","Die Kosten hat die Stadt ___.|getragen","Geräte werden am Schalter ___.|zurückgegeben","Für Gruppenräume ist eine Anmeldung ___.|erforderlich","Einzelplätze bleiben frei ___.|zugänglich","Die Ergebnisse werden im Winter ___.|überprüft","Die Leitung muss Lesungen schriftlich ___.|genehmigen","abholen ausleihen verlängern ersetzen veröffentlichen"),
("Der Markt wurde vor dem Regen ___.|geschützt","Die Händler nehmen Bestellungen ___.|entgegen","Die Zufahrt muss frei ___.|bleiben","Die Lieferung wurde für Freitag ___.|vereinbart","Die Kühlgeräte werden rechtzeitig ___.|angeschlossen","Die Menge wird am Eingang ___.|kontrolliert","Der Stand ist bereits ___.|ausgebucht","Die Gebühren werden später ___.|abgerechnet","Die Kundschaft kann Waren ___.|vorbestellen","Die Ware muss vor Ort ___.|verpackt werden","abholen öffnen verlängern ersetzen zurückgeben"),
("Die Fälle wurden vor der Schulung ___.|anonymisiert","Die Übergabe muss schriftlich ___.|dokumentiert werden","Die Leitung hat das Verfahren ___.|erläutert","Die Angaben müssen zuerst ___.|geprüft werden","Ein Fehler wurde rechtzeitig ___.|entdeckt","Die Beschwerde wird gemeinsam ___.|bearbeitet","Die Zuständigkeit wurde klar ___.|geregelt","Die neuen Regeln werden ___.|eingeführt","Die Akte darf nur intern ___.|eingesehen werden","Die Rückmeldung erfolgt bis Freitag ___.|verbindlich","gelöscht gekürzt verteilt versandt verschoben"),
("Die Beete wurden im Frühjahr ___.|angelegt","Der Boden muss zuerst ___.|gelockert werden","Das Wasser wird sparsam ___.|eingesetzt","Die Samen wurden an alle ___.|verteilt","Die Ernte fiel höher ___.|aus","Der Schuppen wird nachts ___.|abgeschlossen","Die Leitung möchte Bäume ___.|schützen","Die Gruppe hat eine Lösung ___.|gefunden","Der Bedarf wird monatlich ___.|ermittelt","Die Wege müssen frei ___.|bleiben","erweitert abgeholt genehmigt verschickt gekürzt"),
("Die Schaltpläne wurden sorgfältig ___.|geprüft","Der Akku muss vorher ___.|geladen werden","Die Messwerte wurden ___.|protokolliert","Die Sicherung hat sofort ___.|ausgelöst","Das Gerät wurde wieder ___.|freigegeben","Die Anleitung ist schwer ___.|verständlich","Die Werkstatt hat den Fehler ___.|behoben","Das Kabel muss sicher ___.|befestigt werden","Die Prüfung wird morgen ___.|fortgesetzt","Die Geräte sind korrekt ___.|kalibriert","verschickt verteilt verkauft gekürzt bestellt"),
("Der Anschluss wurde knapp ___.|erreicht","Die Strecke wird derzeit ___.|erneuert","Die Umleitung wurde früh ___.|angekündigt","Die Verspätung wurde am Bahnsteig ___.|durchgesagt","Die Fahrkarte kann online ___.|erstattet werden","Die Reisenden müssen dort ___.|umsteigen","Die Verbindung wurde kurzfristig ___.|gestrichen","Der Aufzug ist wieder ___.|betriebsbereit","Die Wartezeit hat sich ___.|verkürzt","Die Buchung wurde schriftlich ___.|bestätigt","aufgenommen verteilt eröffnet geprüft verkauft"),
("Die Honorare müssen ___.|finanziert werden","Die Ausgaben wurden vollständig ___.|belegt","Der Verein hat Förderung ___.|beantragt","Die Räume werden am Abend ___.|genutzt","Das Konzert wurde kurzfristig ___.|angekündigt","Die Beiträge werden getrennt ___.|abgerechnet","Der Eingang wurde barrierefrei ___.|gestaltet","Die Leitung hat die Mittel ___.|bewilligt","Die Kosten sind deutlich ___.|gestiegen","Die Gruppe konnte Geld ___.|sparen","versandt gelöscht geprüft verteilt verkürzt"),
("Die Lieferzeiten wurden neu ___.|vereinbart","Die Radwege müssen frei ___.|bleiben","Die Anwohner haben sich ___.|beschwert","Der Plan wurde öffentlich ___.|vorgestellt","Die Fahrer wurden rechtzeitig ___.|informiert","Der Ladeplatz ist deutlich ___.|markiert","Die Schranke wird automatisch ___.|geöffnet","Der Lärm soll reduziert ___.|werden","Die Regel wurde schriftlich ___.|bestätigt","Die Zufahrt bleibt nachts ___.|gesperrt","ausgeliehen verteilt bezahlt gedruckt verkauft"),
("Die Vollmacht wurde am Schalter ___.|vorgelegt","Die Daten müssen fristgerecht ___.|gelöscht werden","Der Termin wurde telefonisch ___.|vereinbart","Die Auskunft hängt von der Prüfung ___.|ab","Die Unterlagen sind vollständig ___.|eingegangen","Der Beleg wurde nachträglich ___.|eingereicht","Die Person wurde schriftlich ___.|benachrichtigt","Die Anfrage wird intern ___.|bearbeitet","Der Notdienst ist nachts ___.|erreichbar","Die Berechtigung wurde sofort ___.|entzogen","ausgeliehen verkauft eröffnet eingeladen verlängert"),
("Die Aufnahme wird vorher ___.|geprüft","Die Freistellung wurde rechtzeitig ___.|beantragt","Die Geräte sind vor Ort ___.|verfügbar","Die Schicht wurde kurzfristig ___.|getauscht","Die Teilnahme muss schriftlich ___.|bestätigt werden","Die Leitung möchte Teilzeitkräfte ___.|einbeziehen","Die Plätze sind gleichmäßig ___.|verteilt","Die Schulung wurde ___.|verschoben","Die Anleitung wird online ___.|bereitgestellt","Die Rückmeldung erfolgt ___.|vertraulich","abgeholt verkauft eröffnet gekürzt gebucht")
]
def make_language(model,ident,q,P,L,lit):
    langs=('de','fr','en','ar')
    def word(s):return lit(s)
    def prompt(s):return L(s,'Complétez la phrase allemande : '+s,'Complete the German sentence: '+s,'أكمل الجملة الألمانية: '+s)
    def why(a):return L('Im Satz passt „'+a+'“ aufgrund der grammatischen oder festen sprachlichen Verbindung.',
      'La forme « '+a+' » convient à la construction ou à la collocation allemande.',
      '“'+a+'” fits the German construction or collocation.',
      'تناسب «'+a+'» التركيب النحوي أو التعبير الألماني الثابت.')
    from language_reasons import reason
    from language_translations import load as translations
    translated=translations()[model-1]
    qs=[]
    sentences=[]
    for index,row in enumerate(GRAMMAR[model-1].splitlines()):
        sentence,ans,*wrong=row.split('|')
        sentences.append(sentence.replace('___','___ ('+str(len(sentences)+1)+')'))
        qs.append(q(prompt(sentence),[word(ans),*[word(w) for w in wrong]],0,reason(model,index)))
    gram=P('Teil 1 · Grammatik',L('Ergänzen Sie die zehn Lücken.','Complétez les dix lacunes.','Complete the ten gaps.','أكمل الفراغات العشرة.'),qs,
      [(lit('E-Mail · Grammatik'),L('Guten Tag,\n'+'\n'.join(sentences)+'\nMit freundlichen Grüßen',
       '\n'.join(t['fr'] for t in translated),'\n'.join(t['en'] for t in translated),'\n'.join(t['ar'] for t in translated)))])
    rows=LEX[model-1]; bank=[row.split('|')[1] for row in rows[:-1]]+rows[-1].split()
    assert len(bank)==len(set(bank))==15
    qs=[]
    sentences=[]
    for row in rows[:-1]:
        sentence,ans=row.split('|')
        sentences.append(sentence.replace('___','___ ('+str(len(sentences)+1)+')'))
        qs.append(q(prompt(sentence),[word(w) for w in bank],bank.index(ans),why(ans)))
    from lexical_translations import load as lexical_translations
    lex_translation=lexical_translations()[model-1]
    assert len(lex_translation)==10
    lex=P('Teil 2 · Lexik',L('Ordnen Sie die Wörter den Lücken zu. Fünf bleiben übrig.','Associez les mots aux lacunes. Cinq restent.','Match words to gaps. Five remain unused.','طابق الكلمات بالفراغات وتبقى خمس كلمات.'),qs,
      [(lit('Text · Lexik'),L('\n'.join(sentences), *['\n'.join(t[lang] for t in lex_translation) for lang in ('fr','en','ar')]))])
    return [gram,lex]
