-- AquaTerra 1.9.6: a push to the resident who gets a private offer (Alexander 2026-12-30). One-off migration, safe to run again.
-- Run after push.sql and server/residents/card.sql. The offer itself, its notice and its escrow stay as they are in card.sql.
-- The row has the kind offer: n8n [78 OPS] AquaTerra Push Sender (node Offer Text) takes the texts from params.text by the language
-- of the device, so the sender needs no change. The daily offer ([83 OPS]) looks for its own key in params.offer, never for these.
-- Only residents with a device. At most 3 of these pushes an hour from one maker to one resident, however often an offer is sent and withdrawn.
-- Switch: aquaterra_push_settings key deal.
-- n8n quirks: no double-dollar quotes, no positional parameters, no apostrophes in comments.

INSERT INTO aquaterra_push_settings (key, value, note) VALUES ('deal', 1, 'tell a resident about a new private offer') ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_push_on_deal() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE buy boolean := NEW.want_kind = 'plot' AND NEW.give_kind IS NULL AND NEW.give_tide > 0; words jsonb; what text; days int;
BEGIN
  IF aquaterra_ps('push_enabled') <> 1 OR aquaterra_ps('deal') <> 1
     OR NOT EXISTS (SELECT 1 FROM aquaterra_push_devices WHERE email = NEW.taker)
     OR (SELECT count(*) FROM aquaterra_deals WHERE maker = NEW.maker AND taker = NEW.taker AND created_at > now() - interval '1 hour') > 3 THEN RETURN NEW; END IF;
  -- buy: TIDE for a plot; any other offer names the thing it is about
  words := CASE WHEN buy THEN '{
    "en": ["An offer for your plot", "{name} offers {tide} TIDE for {title}. Answer within {days} days."],
    "vi": ["Có người trả giá lô đất của bạn", "{name} trả {tide} TIDE cho {title}. Hãy trả lời trong {days} ngày."],
    "zh": ["有人為您的地塊出價", "{name} 願出 {tide} TIDE 購買 {title}。請在 {days} 天內回覆。"],
    "id": ["Ada tawaran untuk lahanmu", "{name} menawar {tide} TIDE untuk {title}. Jawab dalam {days} hari."],
    "fr": ["Une offre pour votre parcelle", "{name} propose {tide} TIDE pour {title}. Répondez sous {days} jours."],
    "it": ["Un’offerta per il tuo lotto", "{name} offre {tide} TIDE per {title}. Rispondi entro {days} giorni."],
    "de": ["Ein Angebot für dein Grundstück", "{name} bietet {tide} TIDE für {title}. Antworte innerhalb von {days} Tagen."],
    "ar": ["عرض على قطعة أرضك", "يعرض {name} مبلغ {tide} TIDE مقابل {title}. أجب خلال {days} أيام."],
    "bg": ["Оферта за вашия парцел", "{name} предлага {tide} TIDE за {title}. Отговорете до {days} дни."],
    "es": ["Una oferta por tu parcela", "{name} ofrece {tide} TIDE por {title}. Responde en {days} días."],
    "pt": ["Uma oferta pelo seu lote", "{name} oferece {tide} TIDE por {title}. Responda em até {days} dias."],
    "ja": ["あなたの区画に購入の申し出です", "{name}さんが{title}に{tide} TIDEを提示しました。{days}日以内に返事をしてください。"],
    "ko": ["내 부지에 가격 제안이 왔습니다", "{name} 님이 {title}에 {tide} TIDE를 제안했습니다. {days}일 안에 답해 주세요."],
    "tr": ["Arsan için bir teklif var", "{name}, {title} için {tide} TIDE teklif ediyor. {days} gün içinde yanıtla."],
    "th": ["มีคนเสนอราคาที่ดินของคุณ", "{name} เสนอ {tide} TIDE สำหรับ {title} ตอบภายใน {days} วัน"]}'::jsonb
  ELSE '{
    "en": ["You have a new offer", "{name} made you an offer: {title}. Answer within {days} days."],
    "vi": ["Bạn có đề nghị mới", "{name} gửi đề nghị cho bạn: {title}. Hãy trả lời trong {days} ngày."],
    "zh": ["您有新的報價", "{name} 向您提出報價：{title}。請在 {days} 天內回覆。"],
    "id": ["Ada tawaran baru", "{name} memberimu tawaran: {title}. Jawab dalam {days} hari."],
    "fr": ["Vous avez une nouvelle offre", "{name} vous fait une offre : {title}. Répondez sous {days} jours."],
    "it": ["Hai una nuova offerta", "{name} ti ha fatto un’offerta: {title}. Rispondi entro {days} giorni."],
    "de": ["Du hast ein neues Angebot", "{name} macht dir ein Angebot: {title}. Antworte innerhalb von {days} Tagen."],
    "ar": ["لديك عرض جديد", "قدّم لك {name} عرضًا: {title}. أجب خلال {days} أيام."],
    "bg": ["Имате нова оферта", "{name} ви прави оферта: {title}. Отговорете до {days} дни."],
    "es": ["Tienes una oferta nueva", "{name} te hizo una oferta: {title}. Responde en {days} días."],
    "pt": ["Você tem uma nova oferta", "{name} fez uma oferta para você: {title}. Responda em até {days} dias."],
    "ja": ["新しい申し出があります", "{name}さんからの申し出：{title}。{days}日以内に返事をしてください。"],
    "ko": ["새 제안이 있습니다", "{name} 님의 제안: {title}. {days}일 안에 답해 주세요."],
    "tr": ["Yeni bir teklifin var", "{name} sana teklif yaptı: {title}. {days} gün içinde yanıtla."],
    "th": ["คุณมีข้อเสนอใหม่", "{name} ส่งข้อเสนอให้คุณ: {title} ตอบภายใน {days} วัน"]}'::jsonb END;
  what := left(COALESCE(NEW.want_title, NEW.give_title, ''), 60);
  days := greatest(1, round(extract(epoch FROM NEW.expires_at - now()) / 86400))::int;
  INSERT INTO aquaterra_push_queue (email, kind, params, path)
  SELECT NEW.taker, 'offer', jsonb_build_object('offer', 'deal-' || NEW.id, 'text', jsonb_object_agg(w.key, jsonb_build_array(w.value->>0,
    -- the name goes in last: what a resident typed is never read as a mark
    replace(replace(replace(replace(w.value->>1, '{tide}', to_char(NEW.give_tide, 'FM999,999,999,999')), '{days}', days::text), '{title}', what), '{name}', left(aquaterra_name(NEW.maker), 40))))), '/offers'
  FROM jsonb_each(words) w;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW; -- a notification must never stop an offer
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_push_deal ON aquaterra_deals;
CREATE TRIGGER aquaterra_push_deal AFTER INSERT ON aquaterra_deals FOR EACH ROW EXECUTE FUNCTION aquaterra_push_on_deal();
