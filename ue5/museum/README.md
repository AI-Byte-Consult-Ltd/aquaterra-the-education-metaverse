# AquaTerra Museum of Digital Art — UE5 prototype

Stage 1 of the UE5 plan: the same hall as the web museum (`/museum`), built in Unreal Engine 5
by a script from live AquaTerra data. Target now: Alexander's HP laptop (integrated Intel graphics);
later a standalone Quest (Android) build. Nothing here needs a paid asset.

## Steps on the PC (Alexander)

1. Create an Epic Games account: https://www.epicgames.com (Sign up).
2. Install Epic Games Launcher: https://store.epicgames.com/download
3. Launcher → Unreal Engine → Library → **+** → newest UE 5.x → Install
   (about 60–100 GB; drive C: has room). Leave the default components.
4. Tell Claude when it is installed. From here Claude can do the rest with you.

## Steps in the editor (Claude does these with Alexander)

1. New project: **Games → Third Person**, Blueprint, target **Desktop**, quality **Scalable**,
   no starter content, name `AquaTerraMuseum`.
2. Edit → Plugins: enable **Python Editor Script Plugin**, **Editor Scripting Utilities**,
   **Media Plate**, **OpenXR**. Restart.
3. Copy the `Python/` folder of this directory into the project's `Content/Python/`.
4. Tools → Execute Python Script → `museum_settings.py`, then restart the editor
   (no Lumen, no ray tracing, VR-friendly settings for the integrated GPU).
5. New level (File → New Level → Basic), save as `Content/AquaTerraMuseum/Museum`.
6. Tools → Execute Python Script → `build_museum.py`. It downloads the works
   (cache in `Saved/AquaTerraMuseum/`) and builds the hall. Run it again to rebuild.
7. Play (Alt+P): the Third Person mannequin walks the hall; the films play on Media Plates.

## What the script does

- Reads `action: info` from the AquaTerra Heritage webhook (public data only, no keys).
- Layout = `planHall` of `src/game/museum/scene.ts` (checked: 63 works → 64 m hall, 68 slots, 4 spines).
- Pictures → texture + framed plane; mp4 films (NICS AI Agents) → Media Plate, looped, muted.
- Neon strips/bars, NICS plaza ring, ceiling lights, a spotlight per work, Player Start at the entrance.
- Everything it spawns is tagged `AQ_MUSEUM`, so a rerun replaces only its own actors.

The script was written without an engine at hand: first run on the PC may need small fixes
(rotations of planes and plates, a property name in a newer UE version). That is expected.

## Next stages (see the plan)

Avatars as VRM (VRoid Studio) instead of Ready Player Me, login with the AquaTerra code,
then Quest build. Plan: https://claude.ai/artifact/1YJNELZRVFrZQBXdVxKty7
