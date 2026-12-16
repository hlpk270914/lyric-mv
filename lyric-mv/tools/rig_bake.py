"""Run inside Blender. Data-only world-space rig keys, or an existing skinned scene."""
import json
import math
import re
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector, Quaternion


def require(ok, message):
    if not ok:
        raise ValueError(message)


def numbers(seq, count):
    require(len(seq) == count and all(type(x) in (float, int) and math.isfinite(x) and abs(x) < 1e6 for x in seq),
            "Invalid numeric vector")
    return seq


def label(value):
    require(isinstance(value, str) and re.fullmatch(r"[\w.-]+", value) and len(value.encode()) <= 60, "Invalid rig name")
    return value


def make_mesh(part, rig, materials):
    name = label(part["name"])
    vertices, faces, weights = part["vertices"], part["faces"], part["weights"]
    require(0 < len(vertices) == len(weights) and len(faces), name + " needs vertices, faces & per-vertex weights")
    for v in vertices:
        numbers(v, 3)
    for face in faces:
        require(len(face) in (3, 4) and len(set(face)) == len(face) and
                all(type(x) is int and 0 <= x < len(vertices) for x in face), "Invalid face")
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    require(not mesh.validate(), name + " invalid geometry")
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.parent = rig
    obj.modifiers.new("Skin", 'ARMATURE').object = rig
    for i, w in enumerate(weights):
        if isinstance(w, str):
            w = {w: 1}
        require(1 <= len(w) <= 4 and all(0 < v <= 1 for v in w.values()) and abs(sum(w.values())-1) < 1e-4,
                "Weights must sum to 1 with up to 4 influences")
        for key, amount in w.items():
            require(key in rig.data.bones, "Unbound vertex " + key)
            group = obj.vertex_groups.get(key) or obj.vertex_groups.new(name=key)
            group.add([i], amount, 'REPLACE')
    color = part.get("color", "#F2E9D4")
    require(re.fullmatch(r"#[0-9a-fA-F]{6}", color), "Expected sRGB hex")
    if color not in materials:
        mat = bpy.data.materials.new("Ink-" + color[1:])
        mat.use_nodes = True
        def linear(x):
            return x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4
        mat.diffuse_color = [linear(v/255) for v in bytes.fromhex(color[1:])] + [1]
        node = mat.node_tree.nodes.get("Principled BSDF")
        node.inputs['Base Color'].default_value = mat.diffuse_color
        node.inputs['Roughness'].default_value = .82
        materials[color] = mat
    mesh.materials.append(materials[color])
    if part.get("smooth", True):
        for poly in mesh.polygons:
            poly.use_smooth = True


def animate(rig, clip, names, rest, parents):
    """Each supplied key is the *head* in armature space and a world delta rotation wxyz.
    Convert to parent-relative Blender F-curves, keeping quaternion hemispheres continuous."""
    frames = clip["keys"]
    require(len(frames) >= 2 and frames[0][0] == 0 and all(type(f[0]) is int and 0 <= f[0] <= 500000 and
            (i == 0 or f[0] > frames[i-1][0]) for i, f in enumerate(frames)), "Keys must increase from zero")
    active = set(frames[0][1])
    require(active and active.issubset(rest), "Unrecognized or missing bones")
    curves = {key: [[] for _ in range(7)] for key in active}
    previous = {}
    basis = {n: rest[n].inverted() @ rest[parents[n]] if parents[n] else rest[n].inverted() for n in names}
    inherited = {n: basis[n].inverted() for n in names}
    for frame, pose in frames:
        require(set(pose) == active, "All keys in a clip must address the same bones")
        world = {}
        for key in names:
            p = parents[key]
            if key not in active:
                world[key] = world[p] @ inherited[key] if p else rest[key]
                continue
            vec = numbers(pose[key], 7)
            q = Quaternion(vec[3:])
            require(abs(q.magnitude - 1) < .002, "Non-unit quaternion")
            wm = q.normalized().to_matrix().to_4x4() @ rest[key].to_3x3().to_4x4()
            wm.translation = Vector(vec[:3])
            world[key] = wm
            local = basis[key] @ (world[p].inverted() @ wm if p else wm)
            rot = local.to_quaternion()
            if key in previous and previous[key].dot(rot) < 0:
                rot.negate()
            previous[key] = rot
            for i, v in enumerate((*local.translation, *rot)):
                curves[key][i].extend((frame, v))
    action = bpy.data.actions.new(label(clip["name"]))
    require(action.name == clip["name"], "Duplicate clip")
    action.use_fake_user = True
    for name in names:
        if name not in curves:
            continue
        for j, channel in enumerate(curves[name]):
            prop = "location" if j < 3 else "rotation_quaternion"
            curve = action.fcurves.new('pose.bones["' + name + '"].' + prop,
                                       index=j if j < 3 else j-3, action_group=name)
            curve.keyframe_points.add(len(frames))
            curve.keyframe_points.foreach_set("co", channel)
            for k in curve.keyframe_points:
                k.interpolation = 'LINEAR'
            curve.update()
    return action


def from_data(doc):
    require(doc["format"] == "lyric-rig/1", "Expected lyric-rig/1")
    scene = bpy.context.scene
    fps = doc["fps"]
    require(type(fps) is int and 1 <= fps <= 240, "Bad fps")
    scene.render.fps = fps
    arm = bpy.data.armatures.new("Rig")
    rig = bpy.data.objects.new("Actor", arm)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    rig.show_in_front = True
    arm.display_type = 'STICK'
    bpy.ops.object.mode_set(mode="EDIT")
    names, parents = [], {}
    for rec in doc["bones"]:
        key = label(rec["name"])
        require(key not in parents, "Duplicate bone " + key)
        bone = arm.edit_bones.new(key)
        bone.head = Vector(numbers(rec["head"], 3))
        bone.tail = Vector(numbers(rec["tail"], 3))
        require(bone.length > .00001, "Zero-length bone " + key)
        parent = rec.get("parent")
        if parent:
            require(parent in parents, "Parent must precede child")
            bone.parent = arm.edit_bones[parent]
        names.append(key)
        parents[key] = parent
    bpy.ops.object.mode_set(mode="OBJECT")
    require(names and doc["meshes"] and doc["clips"], "Need bones, meshes and clips")
    rest = {n: arm.bones[n].matrix_local.copy() for n in names}
    materials = {}
    for mesh in doc["meshes"]:
        make_mesh(mesh, rig, materials)
    rig.animation_data_create()
    actions = [animate(rig, clip, names, rest, parents) for clip in doc["clips"]]
    rig.animation_data.action = actions[0]
    scene.frame_start = 0
    scene.frame_end = int(max(a.frame_range[1] for a in actions))
    return rig, actions


def audit(rig, actions, generated):
    scene = bpy.context.scene
    anim = rig.animation_data_create()
    saved = anim.action
    moving, results = set(), []
    try:
        for act in actions:
            anim.action = act
            start, end = map(int, act.frame_range)
            times = sorted({round(start+(end-start)*i/24) for i in range(25)})
            reference, changed = {}, set()
            for f in times:
                scene.frame_set(f)
                obs = rig.evaluated_get(bpy.context.evaluated_depsgraph_get())
                for b in obs.pose.bones:
                    v = tuple(k for row in b.matrix for k in row)
                    numbers(v, 16)
                    if b.name not in reference:
                        reference[b.name] = v
                    elif max(abs(a-c) for a, c in zip(v, reference[b.name])) > .00001:
                        changed.add(b.name)
            results.append({"name": act.name, "frames": [start, end], "sampled": times, "moved": len(changed)})
            if generated:
                require(changed, "No motion sampled in " + act.name)
            moving.update(changed)
    finally:
        anim.action = saved
        scene.frame_set(scene.frame_start)
    report = {"blender": bpy.app.version_string, "bones": len(rig.data.bones),
              "movingBones": sorted(moving), "sample": results,
              "meshes": sum(o.type == 'MESH' for o in scene.objects)}
    if generated:
        report["expected"] = [{"name": a.name, "seconds": a.frame_range[1] / scene.render.fps} for a in actions]
    return report


def run(source, destination, fps):
    require(destination.is_dir() and not any(destination.iterdir()), "Expected empty working directory")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    generated = source.name.lower().endswith(".rig.json")
    if generated:
        rig, actions = from_data(json.loads(source.read_text(encoding="utf-8-sig")))
    else:
        if source.suffix.lower() == ".blend":
            bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
            require(not bpy.data.libraries, "Localize linked libraries first")
        elif source.suffix.lower() == ".glb":
            require(1 <= fps <= 240, "Invalid project fps")
            bpy.context.scene.render.fps = fps
            bpy.ops.import_scene.gltf(filepath=str(source))
        else:
            raise ValueError("Unsupported source")
        rigs = [x for x in bpy.context.scene.objects if x.type == 'ARMATURE']
        require(len(rigs) == 1, "Prepare a single actor in the source scene")
        rig = rigs[0]
        actions = [a for a in bpy.data.actions if any(f.data_path.startswith("pose.bones[") for f in a.fcurves)]
        require(actions, "No skeletal actions found. Bake constraints to bone keyframes first.")
        for image in bpy.data.images:
            if image.source == 'FILE' and image.type != 'RENDER_RESULT':
                require(image.packed_file or not image.filepath, "Pack textures in the source .blend first")
    report = audit(rig, actions, generated)
    require(report["movingBones"], "No animated bones observed")
    bpy.ops.wm.save_as_mainfile(filepath=str(destination/"actor.blend"), compress=True, copy=True)
    result = bpy.ops.export_scene.gltf(
        filepath=str(destination/"actor.glb"), export_format="GLB", export_animations=True,
        export_animation_mode="ACTIONS", export_anim_single_armature=True,
        export_merge_animation="ACTION", export_force_sampling=True, export_frame_range=False,
        export_frame_step=1, export_optimize_animation_size=True, export_skins=True, export_yup=True,
        export_cameras=False, export_lights=False, export_leaf_bone=False)
    require("FINISHED" in result, "GLB export failed")
    (destination/"rig-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print("Rig baked:", report["bones"], "bones,", report["meshes"], "meshes,", len(actions), "actions")


if __name__ == "__main__":
    source, destination, frames = sys.argv[sys.argv.index("--")+1:]
    run(Path(source).resolve(strict=True), Path(destination).resolve(strict=True), int(frames))
