# DE Exam Center

Local interactive preview: /demo/de-exam-center (Next development server only).
The preview uses copied B1 draft content. It does not connect to Supabase or write results to a student account. Local sessions are stored in browser storage. The exam-mode response omits solutions and translations until submission; the development-only review endpoint is not a production security boundary.

The shared exam header and hero are also used by the existing student exam reader and catalog pages. Existing student layout and authorization remain in place. The preview shell and Campus palette switcher are visual demonstrations.

Preview limitations: only Goethe/ÖSD M01 Hören has local audio. Other listening simulations remain unavailable until audio exists. Speaking is an offline text rehearsal of topic redirection, with no microphone or Gemini calls. Open-task scoring in the preview is manual and indicative. Closed-task scores use proportional conversion for demonstration; production scoring requires certification-specific item weights and rubrics. B2 has format profiles only, with no new content generated.

Format references:
- https://www.goethe.de/ins/us/en/spr/prf/gzb1.cfm
- https://www.goethe.de/ins/us/en/spr/prf/gzb2.cfm
- https://osd.at/portfolio-item/osd-zertifikat-b1-zb1/
- https://osd.at/portfolio-item/osd-zertifikat-b2-zb2/
- https://www.telc.net/sprachpruefungen/deutsch/zertifikat-deutsch-telc-deutsch-b1/
- https://www.telc.net/sprachpruefungen/zertifikatspruefung/deutsch/telc-deutsch-b2/

No migration, deployment, audio generation or production changes are performed by the preview.

## B2 local preview

M01 contains partial, original practice examples for Goethe, ÖSD and telc.
The examples cover each skill but are not complete certification mock exams.
Listening scripts are present without audio. B2 exam mode is disabled until
full task counts, official scoring rules and audio have been validated.
No student data is read or written.

Regenerate the demo catalogue with `python3 scripts/exam-center/generate-b2-demo.py`.

Format references
- https://bfu.goethe.de/b2_mod_2MX6/
- https://osd.at/portfolio-item/osd-zertifikat-b2-zb2/
- https://www.telc.net/fileadmin/user_upload/pdfs/Handbuch_und_Tipps_fuer_Pruefungsvorbereitung/Deutsch_B2_tipps_zur_Pruefungsvorbereitung.pdf
