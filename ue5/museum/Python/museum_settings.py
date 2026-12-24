"""
AquaTerra Museum, UE5: project settings for Alexander's HP (integrated Intel graphics) and,
later, a standalone Quest build. Run once from the editor (Tools > Execute Python Script),
then restart the editor. It appends to Config/DefaultEngine.ini only once (marker line).
"""
import os
import unreal

MARK = "; --- AquaTerra Museum settings ---"
SETTINGS = MARK + """
[/Script/Engine.RendererSettings]
; integrated GPU: no Lumen, no hardware ray tracing, no Nanite-heavy features
r.DynamicGlobalIlluminationMethod=0
r.ReflectionMethod=2
r.Lumen.HardwareRayTracing=False
r.RayTracing=False
r.Shadow.Virtual.Enable=0
r.GenerateMeshDistanceFields=False
r.AntiAliasingMethod=2
r.DefaultFeature.AutoExposure=False
r.DefaultFeature.MotionBlur=False
r.CustomDepth=1
; VR friendly (Quest later)
vr.InstancedStereo=True
vr.MobileMultiView=True
r.MobileHDR=False
r.Mobile.AntiAliasing=3

[/Script/Engine.Engine]
bSmoothFrameRate=True

[/Script/HardwareTargeting.HardwareTargetingSettings]
TargetedHardwareClass=Mobile
DefaultGraphicsPerformance=Scalable
"""

path = os.path.join(unreal.Paths.project_config_dir(), "DefaultEngine.ini")
text = open(path, encoding="utf-8").read() if os.path.exists(path) else ""
if MARK in text:
    unreal.log("AquaTerra settings already present, nothing to do.")
else:
    with open(path, "a", encoding="utf-8") as f:
        f.write("\n" + SETTINGS)
    unreal.log("AquaTerra settings added to DefaultEngine.ini. Restart the editor.")
