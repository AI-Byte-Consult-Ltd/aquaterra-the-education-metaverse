"""
AquaTerra Museum of Digital Art, UE5 prototype.

Builds the hall in the open level from the same data as the web museum (/museum):
the Heritage collections served by the AquaTerra Heritage webhook. Pictures become
framed planes, films (the NICS AI Agents are mp4) become Media Plates that play.
Same layout as src/game/museum/scene.ts (planHall), metres -> centimetres, three.js
y-up -> UE z-up (three x -> UE X, three z -> UE Y).

Run in the editor: Tools > Execute Python Script... > build_museum.py
(needs the plugins "Python Editor Script Plugin", "Editor Scripting Utilities", "Media Plate").
Running it again rebuilds the hall: everything it made carries the tag AQ_MUSEUM.
"""
import json
import math
import os
import urllib.request

import unreal

ENDPOINT = "https://n8n.aibyteconsult.com/webhook/aquaterra-heritage"
GATEWAYS = ["https://ipfs.ebisusbay.com/ipfs/", "https://gateway.pinata.cloud/ipfs/", "https://dweb.link/ipfs/"]
MAX_WORKS = 64

M = 100.0  # metres -> UE units
HALL_W, HALL_H = 24.0, 8.5
WALL_STEP, ART_Y, ART_MAX = 4.2, 2.6, 2.3
SPINE_Z, SPINE_HALF, PLAZA_R = 4.6, 0.25, 2.6
TAG = "AQ_MUSEUM"
CONTENT = "/Game/AquaTerraMuseum"
CACHE = os.path.join(unreal.Paths.project_saved_dir(), "AquaTerraMuseum")

CUBE = "/Engine/BasicShapes/Cube.Cube"
PLANE = "/Engine/BasicShapes/Plane.Plane"

actors = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
assets = unreal.AssetToolsHelpers.get_asset_tools()
mel = unreal.MaterialEditingLibrary


# ---------- data ----------

def fetch_art():
    req = urllib.request.Request(ENDPOINT, data=json.dumps({"action": "info"}).encode(), headers={"Content-Type": "text/plain;charset=UTF-8"})
    with urllib.request.urlopen(req, timeout=30) as r:
        info = json.loads(r.read().decode("utf-8"))
    if not info.get("ok"):
        raise RuntimeError("Heritage info failed: %s" % info.get("error"))
    seen, out = set(), []
    for c in info.get("collections", []):
        for it in c.get("items") or []:
            img = it.get("image")
            if not img or img in seen:
                continue
            seen.add(img)
            out.append({"title": it.get("title") or "#%s" % it.get("tokenId"), "about": it.get("about"), "collection": c.get("name"), "image": img})
    return out[:MAX_WORKS]


def download(cid, name):
    """Saved/AquaTerraMuseum/<name>.<png|jpg|mp4>; tries every gateway, keeps what arrived before."""
    os.makedirs(CACHE, exist_ok=True)
    for ext in (".mp4", ".png", ".jpg", ".webp", ".gif"):
        p = os.path.join(CACHE, name + ext)
        if os.path.exists(p) and os.path.getsize(p) > 0:
            return p
    cid = cid.replace("ipfs://", "")
    for gw in GATEWAYS:
        try:
            with urllib.request.urlopen(urllib.request.Request(gw + cid, headers={"User-Agent": "AquaTerraMuseum/1"}), timeout=60) as r:
                kind = r.headers.get("Content-Type", "")
                body = r.read()
            ext = ".mp4" if "video" in kind else ".png" if "png" in kind else ".gif" if "gif" in kind else ".webp" if "webp" in kind else ".jpg"
            p = os.path.join(CACHE, name + ext)
            with open(p, "wb") as f:
                f.write(body)
            return p
        except Exception as e:  # next gateway
            unreal.log_warning("gateway %s failed for %s: %s" % (gw, name, e))
    return None


# ---------- layout (port of planHall) ----------

def plan_hall(n):
    length = 40.0
    while True:
        half = length / 2
        wall, x = [], -half + 5
        while x <= half - 4 + 1e-6:
            wall.append(x)
            x += WALL_STEP
        segs = [s for s in ((-half + 7, -PLAZA_R - 2.4), (PLAZA_R + 2.4, half - 6)) if s[1] - s[0] >= 3]
        spine_x = []
        for a, b in segs:
            k = int((b - a - 0.6) // WALL_STEP) + 1
            start = (a + b) / 2 - (k - 1) * WALL_STEP / 2
            spine_x += [start + i * WALL_STEP for i in range(k)]
        if len(wall) * 2 + len(spine_x) * 4 >= n or length >= 180:
            z = HALL_W / 2
            slots = []
            for x in wall:
                slots.append(((x, -z + 0.06), (0, 1)))
                slots.append(((x, z - 0.06), (0, -1)))
            for x in spine_x:
                for sz in (-SPINE_Z, SPINE_Z):
                    slots.append(((x, sz + SPINE_HALF + 0.06), (0, 1)))
                    slots.append(((x, sz - SPINE_HALF - 0.06), (0, -1)))
            spines = [(a, b, sz) for a, b in segs for sz in (-SPINE_Z, SPINE_Z)]
            return length, slots, spines
        length += 8


def ue(x, z, y=0.0):
    return unreal.Vector(x * M, z * M, y * M)


# ---------- materials ----------

def material(name, color, emissive=0.0, rough=0.5, metal=0.0):
    path = "%s/Materials/%s" % (CONTENT, name)
    if unreal.EditorAssetLibrary.does_asset_exist(path):
        return unreal.load_asset(path)
    m = assets.create_asset(name, CONTENT + "/Materials", unreal.Material, unreal.MaterialFactoryNew())
    c = mel.create_material_expression(m, unreal.MaterialExpressionConstant3Vector, -400, 0)
    c.set_editor_property("constant", unreal.LinearColor(*color, 1))
    mel.connect_material_property(c, "", unreal.MaterialProperty.MP_BASE_COLOR)
    if emissive:
        e = mel.create_material_expression(m, unreal.MaterialExpressionMultiply, -200, 200)
        e.set_editor_property("const_b", emissive)
        mel.connect_material_expressions(c, "", e, "A")
        mel.connect_material_property(e, "", unreal.MaterialProperty.MP_EMISSIVE_COLOR)
    for val, prop in ((rough, unreal.MaterialProperty.MP_ROUGHNESS), (metal, unreal.MaterialProperty.MP_METALLIC)):
        k = mel.create_material_expression(m, unreal.MaterialExpressionConstant, -400, 300)
        k.set_editor_property("r", val)
        mel.connect_material_property(k, "", prop)
    mel.recompile_material(m)
    return m


def picture_material(tex_path, name):
    """Unlit-looking material: the texture as base colour and a little emissive, like a lit print."""
    path = "%s/Materials/%s" % (CONTENT, name)
    if unreal.EditorAssetLibrary.does_asset_exist(path):
        return unreal.load_asset(path)
    m = assets.create_asset(name, CONTENT + "/Materials", unreal.Material, unreal.MaterialFactoryNew())
    t = mel.create_material_expression(m, unreal.MaterialExpressionTextureSample, -500, 0)
    t.set_editor_property("texture", unreal.load_asset(tex_path))
    mel.connect_material_property(t, "RGB", unreal.MaterialProperty.MP_BASE_COLOR)
    e = mel.create_material_expression(m, unreal.MaterialExpressionMultiply, -250, 200)
    e.set_editor_property("const_b", 0.6)
    mel.connect_material_expressions(t, "RGB", e, "A")
    mel.connect_material_property(e, "", unreal.MaterialProperty.MP_EMISSIVE_COLOR)
    mel.recompile_material(m)
    return m


# ---------- spawning ----------

def mesh(mesh_path, loc, scale, mat, rot=unreal.Rotator(0, 0, 0), label="AQ"):
    a = actors.spawn_actor_from_class(unreal.StaticMeshActor, loc, rot)
    a.static_mesh_component.set_static_mesh(unreal.load_asset(mesh_path))
    a.static_mesh_component.set_material(0, mat)
    a.set_actor_scale3d(scale)
    a.set_actor_label(label)
    a.tags = [TAG]
    return a


def box(cx, cz, cy, sx, sz, sy, mat, label):
    """Box centred at (cx, cz, cy) metres with size (sx, sz, sy) metres; the engine cube is 1 m."""
    return mesh(CUBE, ue(cx, cz, cy), unreal.Vector(sx, sz, sy), mat, label=label)


def light(cls, x, z, y, color, intensity, radius=None):
    a = actors.spawn_actor_from_class(cls, ue(x, z, y), unreal.Rotator(0, -90, 0))
    comp = a.get_component_by_class(unreal.LightComponent)
    comp.set_light_color(unreal.LinearColor(*color, 1))
    comp.set_intensity(intensity)
    if radius:
        comp.set_editor_property("attenuation_radius", radius * M)
    a.tags = [TAG]
    return a


def clear():
    for a in actors.get_all_level_actors():
        if TAG in [str(t) for t in a.tags]:
            actors.destroy_actor(a)


def import_file(path, name):
    task = unreal.AssetImportTask()
    task.filename = path
    task.destination_path = CONTENT + "/Art"
    task.destination_name = name
    task.automated = True
    task.replace_existing = True
    task.save = True
    assets.import_asset_tasks([task])
    return "%s/Art/%s" % (CONTENT, name)


def hang_picture(i, work, path, pos, normal, frame_mat):
    tex = import_file(path, "T_Art_%02d" % i)
    t = unreal.load_asset(tex)
    w, h = (t.blueprint_get_size_x(), t.blueprint_get_size_y()) if t else (1, 1)
    k = ART_MAX / max(w, h)
    aw, ah = w * k, h * k
    (x, z), (_, nz) = pos, normal
    yaw = 0 if nz > 0 else 180
    # frame: thin box behind the picture
    box(x, z - nz * 0.04, ART_Y, aw + 0.16, 0.06, ah + 0.16, frame_mat, "Frame %02d" % i)
    # the engine plane is 1 m, lies flat: roll it upright facing +Y (nz>0) or -Y
    mesh(PLANE, ue(x, z + nz * 0.005, ART_Y), unreal.Vector(aw, ah, 1), picture_material(tex, "M_Art_%02d" % i),
         unreal.Rotator(90, 0, yaw), label="Art %02d %s" % (i, work["title"]))


def hang_film(i, work, path, pos, normal, frame_mat):
    src = assets.create_asset("MS_Art_%02d" % i, CONTENT + "/Media", unreal.FileMediaSource, unreal.FileMediaSourceFactoryNew())
    src.set_file_path(path)
    playlist = assets.create_asset("MPL_Art_%02d" % i, CONTENT + "/Media", unreal.MediaPlaylist, unreal.MediaPlaylistFactoryNew())
    playlist.add(src)
    (x, z), (_, nz) = pos, normal
    aw, ah = ART_MAX, ART_MAX * 9 / 16  # the agent films are 1280x720
    box(x, z - nz * 0.04, ART_Y, aw + 0.16, 0.06, ah + 0.16, frame_mat, "Frame %02d" % i)
    plate = actors.spawn_actor_from_class(unreal.MediaPlate, ue(x, z + nz * 0.01, ART_Y), unreal.Rotator(0, 0, 90 if nz > 0 else -90))
    comp = plate.get_component_by_class(unreal.MediaPlateComponent)
    comp.set_editor_property("media_playlist", playlist)
    comp.set_editor_property("auto_play", True)
    comp.set_editor_property("loop", True)
    comp.set_editor_property("enable_audio", False)
    plate.set_actor_scale3d(unreal.Vector(1, aw, ah))
    plate.set_actor_label("Film %02d %s" % (i, work["title"]))
    plate.tags = [TAG]


def build():
    clear()
    art = fetch_art()
    length, slots, spines = plan_hall(len(art))
    half, W, H = length / 2, HALL_W, HALL_H
    unreal.log("AquaTerra Museum: %d works, hall %.0f m" % (len(art), length))

    floor = material("M_Floor", (0.02, 0.02, 0.03), rough=0.45, metal=0.3)
    wallm = material("M_Wall", (0.05, 0.05, 0.07), rough=0.8)
    frame = material("M_Frame", (0.01, 0.01, 0.01), rough=0.3, metal=0.8)
    cyan = material("M_NeonCyan", (0.0, 0.9, 1.0), emissive=8)
    pink = material("M_NeonPink", (1.0, 0.1, 0.6), emissive=8)

    box(0, 0, -0.1, length, W, 0.2, floor, "Floor")
    box(0, 0, H + 0.1, length, W, 0.2, wallm, "Ceiling")
    for s in (-1, 1):
        box(0, s * (W / 2 + 0.1), H / 2, length, 0.2, H, wallm, "Long wall")
        box(s * (half + 0.1), 0, H / 2, 0.2, W, H, wallm, "End wall")
        box(0, s * (W / 2 - 1.2), H - 0.05, length, 0.08, 0.06, cyan, "Neon strip")
    x = -half + 4
    while x < half:
        box(x, 0, H - 0.05, 0.08, W, 0.06, pink, "Neon bar")
        x += 8
    for a, b, sz in spines:
        box((a + b) / 2, sz, 1.9, b - a + 0.6, SPINE_HALF * 2, 3.8, wallm, "Spine")
    # NICS plaza in the middle: a ring of light on the floor
    for k in range(24):
        ang = k / 24 * math.tau
        box(math.cos(ang) * PLAZA_R, math.sin(ang) * PLAZA_R, 0.02, 0.5, 0.08, 0.02, cyan, "Plaza ring")

    unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.PlayerStart, ue(-half + 2.5, 0, 1.0), unreal.Rotator(0, 0, 0)).tags = [TAG]
    light(unreal.SkyLight, 0, 0, H - 1, (0.6, 0.7, 1.0), 0.6)
    x = -half + 6
    while x < half - 3:
        light(unreal.PointLight, x, 0, H - 1.2, (0.85, 0.9, 1.0), 2500, radius=14)
        x += 8
    pp = actors.spawn_actor_from_class(unreal.PostProcessVolume, ue(0, 0, H / 2))
    pp.set_editor_property("unbound", True)
    pp.tags = [TAG]

    for i, (work, (pos, normal)) in enumerate(zip(art, slots)):
        p = download(work["image"], "art_%02d" % i)
        if not p:
            unreal.log_warning("no picture for %s" % work["title"])
            continue
        (hang_film if p.endswith(".mp4") else hang_picture)(i, work, p, pos, normal, frame)
        light(unreal.SpotLight, pos[0], pos[1] + normal[1] * 1.6, ART_Y + 2.4, (1.0, 0.95, 0.9), 1800, radius=6)

    unreal.EditorLoadingAndSavingUtils.save_dirty_packages(True, True)
    unreal.log("AquaTerra Museum built: %d works hung." % min(len(art), len(slots)))


build()
