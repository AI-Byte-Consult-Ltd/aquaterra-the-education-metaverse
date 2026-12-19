CREATE OR REPLACE FUNCTION aquaterra_cdc_guess(nm text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $fn$
DECLARE n text := ' ' || regexp_replace(lower(regexp_replace(COALESCE(nm, ''), '^\s*into the metaverse:\s*', '', 'i')), '[^a-z0-9]+', ' ', 'g') || ' ';
BEGIN
  IF n ~ ' pass ' THEN RETURN 'keepsake'; END IF;
  IF n ~ ' (home office|storage room|living room|bedroom|kitchen|bathroom|room|couch|sofa|cabinet|bookshelves|furniture|desktop pc|bonsai|sculpture|statue|statues|snowman|scarecrow|fountain|pond|garden|backyard|bench|flying bench|letter box|maneki neko|mandala|canopy|halloween tree|tree|mushrooms|swimming pool|pool|radio|water cooler|solar panel|chess set|waterfall) ' THEN
    IF n !~ ' (house|villa|cottage) ' THEN RETURN 'decor'; END IF;
  END IF;
  IF n ~ ' (with yacht|with pier|with business jet|with camaro|with sportcar|with garage|with patio|with terrace|villa car) ' THEN RETURN 'home'; END IF;
  IF n ~ ' (station|airport|hangar|hotel|motel|bank|bar|bakery|shop|store|market|coffee|cafe|burgers|pizza|cinema|theater|theatre|hospital|school|office|factory|post office|parking lot|stadium|smithy|silo|barn|farm|bootcamp|botlab|chinese medicine|court house|club house|grocery|museum|observatory|condo with|restaurant|fast food|supermarket|windmill|building|city block|race track) ' THEN
    IF n !~ ' (farm house|farmhouse|barn house|asian style studio) ' THEN RETURN 'business'; END IF;
  END IF;
  IF n ~ ' (boat|ship|yacht|sailing|cruise liner|liner) ' THEN RETURN 'boat'; END IF;
  IF n ~ ' (car|ford|bugatti|camaro|sportcar|convertible|suv|bus|minibus|truck|track|tow car|train|helicopter|airplane|airship|interceptor|caravan|minivan|mini van|van|plane|speedster|racer|ranger|tow master|taxi|tractor|cruiser|fuel voyager|grey streak|noir elegance|carrinha|harvester|pickup) ' THEN RETURN 'vehicle'; END IF;
  IF n ~ ' (tower|towers|castle|citadel|cathedral|church|chapel|mosque|temple|torii|lighthouse|bridge|eye|luna park|teleport|bank of china|colosseum|palace|town hall|starship park) ' THEN RETURN 'landmark'; END IF;
  IF n ~ ' (house|houses|home|villa|cottage|cabin|mansion|chalet|bungalow|condo|apartment|loft|townhouse|fachwerk|siheyuan|ranch|igloo|duplex|half timber|residence|tiny|studio|farm house|farmhouse|barn house|portogon|snow house|stilts) ' THEN RETURN 'home'; END IF;
  RETURN 'keepsake';
END $fn$;
UPDATE aquaterra_cdc_assets SET kind = aquaterra_cdc_guess(name)  WHERE kind IS DISTINCT FROM aquaterra_cdc_guess(name);
