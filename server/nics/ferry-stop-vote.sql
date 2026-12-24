-- One-off: the first idea that goes straight to the vote of the residents, for the usual number of days.
-- It was sent to us on Threads, so it stands on the board without an author (outside), under the Founder's account.
-- Run after ideas.sql and votes.sql. Safe to run again: the idea is added only once.
WITH idea AS (
  INSERT INTO aquaterra_nics_ideas (email, resident, category, title, body, words, outside)
  SELECT p.email, aquaterra_nics_resident(p.email), 'transport', x.title, x.body, aquaterra_nics_idea_words(x.title || ' ' || x.body), true
  FROM (SELECT email FROM aquaterra_players WHERE role = 'founder' ORDER BY created_at LIMIT 1) p,
    (VALUES ('A ferry stop at the pier on Delta Walk',
      'Let ferries stop at the pier on Delta Walk in Sakura Terrace, so that residents can get on and off there. The first route is not chosen yet. The idea was sent to us on Threads.')) x(title, body)
  WHERE NOT EXISTS (SELECT 1 FROM aquaterra_nics_ideas i WHERE i.outside AND i.title = x.title)
  RETURNING id
)
INSERT INTO aquaterra_nics_idea_votes (idea_id, ends_at, i18n)
SELECT id, now() + COALESCE(NULLIF(aquaterra_nics_setting('idea_vote_days'), '')::int, 7) * interval '1 day', '{
    "vi": {"title": "Bến phà ở cầu tàu trên Delta Walk", "body": "Cho phà dừng ở cầu tàu trên Delta Walk, quận Sakura Terrace, để cư dân lên và xuống tại đó. Tuyến đầu tiên chưa được chọn. Ý tưởng được gửi cho chúng tôi trên Threads."},
    "zh": {"title": "在 Delta Walk 的碼頭設渡輪站", "body": "讓渡輪停靠 Sakura Terrace 區 Delta Walk 的碼頭，居民可以在那裡上下船。第一條航線尚未選定。這個想法是在 Threads 上寄給我們的。"},
    "id": {"title": "Halte feri di dermaga Delta Walk", "body": "Biarkan feri singgah di dermaga Delta Walk di Sakura Terrace, agar warga bisa naik dan turun di sana. Rute pertama belum dipilih. Ide ini dikirim kepada kami di Threads."},
    "fr": {"title": "Un arrêt de ferry au ponton de Delta Walk", "body": "Que les ferries s''arrêtent au ponton de Delta Walk, à Sakura Terrace, pour que les résidents puissent y monter et en descendre. La première ligne n''est pas encore choisie. L''idée nous a été envoyée sur Threads."},
    "it": {"title": "Una fermata del traghetto al molo di Delta Walk", "body": "Far fermare i traghetti al molo di Delta Walk, a Sakura Terrace, così i residenti possono salire e scendere lì. La prima rotta non è ancora scelta. L''idea ci è arrivata su Threads."},
    "de": {"title": "Ein Fährhalt am Pier am Delta Walk", "body": "Fähren sollen am Pier am Delta Walk in Sakura Terrace halten, damit Bewohner dort ein- und aussteigen können. Die erste Strecke steht noch nicht fest. Die Idee kam über Threads zu uns."},
    "ar": {"title": "محطة عبّارات عند رصيف Delta Walk", "body": "أن تتوقف العبّارات عند رصيف Delta Walk في Sakura Terrace ليتمكن السكان من الصعود والنزول هناك. لم يُحدَّد المسار الأول بعد. وصلتنا الفكرة عبر Threads."},
    "bg": {"title": "Спирка на ферибота на кея на Delta Walk", "body": "Фериботите да спират на кея на Delta Walk в Sakura Terrace, за да могат жителите да се качват и слизат там. Първият маршрут още не е избран. Идеята ни беше изпратена в Threads."},
    "es": {"title": "Una parada de ferry en el muelle de Delta Walk", "body": "Que los ferris paren en el muelle de Delta Walk, en Sakura Terrace, para que los residentes puedan subir y bajar allí. La primera ruta aún no está elegida. La idea nos llegó por Threads."},
    "pt": {"title": "Uma parada de balsa no píer da Delta Walk", "body": "Que as balsas parem no píer da Delta Walk, em Sakura Terrace, para os moradores embarcarem e desembarcarem ali. A primeira rota ainda não foi escolhida. A ideia nos foi enviada pelo Threads."},
    "ja": {"title": "Delta Walkの桟橋にフェリー乗り場を", "body": "Sakura TerraceのDelta Walkにある桟橋にフェリーが停まり、住民が乗り降りできるようにします。最初の航路はまだ決まっていません。このアイデアはThreadsで寄せられました。"},
    "ko": {"title": "Delta Walk 부두에 페리 정류장", "body": "Sakura Terrace의 Delta Walk 부두에 페리가 서서 주민이 타고 내릴 수 있게 합니다. 첫 노선은 아직 정해지지 않았습니다. 이 아이디어는 Threads로 받았습니다."},
    "th": {"title": "ท่าเรือเฟอร์รีที่สะพานท่าเรือ Delta Walk", "body": "ให้เรือเฟอร์รีจอดที่สะพานท่าเรือบน Delta Walk ใน Sakura Terrace เพื่อให้ผู้อยู่อาศัยขึ้นและลงเรือได้ที่นั่น ยังไม่ได้เลือกเส้นทางแรก ไอเดียนี้ส่งมาหาเราทาง Threads"},
    "tr": {"title": "Delta Walk iskelesine feribot durağı", "body": "Feribotlar Sakura Terrace''taki Delta Walk iskelesinde dursun, sakinler orada binip inebilsin. İlk hat henüz seçilmedi. Fikir bize Threads üzerinden gönderildi."}
}'::jsonb FROM idea;
