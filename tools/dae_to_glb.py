"""Convert SketchUp COLLADA (.dae) to lightweight binary glTF 2.0 (.glb).
Handles unit scale (inch->meter), Z_UP->Y_UP axis conversion, instanced
library_nodes traversal, and per-material vertex coloring + normals.
"""
import os, sys, json, struct
import xml.etree.ElementTree as ET
import numpy as np

NS = {'c': 'http://www.collada.org/2005/11/COLLADASchema'}

def parse_matrix(node):
    m = np.eye(4, dtype=np.float64)
    mat_el = node.find('c:matrix', NS)
    if mat_el is not None:
        vals = np.fromstring(mat_el.text, sep=' ', dtype=np.float64)
        if vals.size == 16:
            return vals.reshape(4, 4)
    return m

def parse_vec3_list(text):
    return np.fromstring(text, sep=' ', dtype=np.float32).reshape(-1, 3)

def load_dae(dae_path, max_tris=250000):
    print(f'Parsing {dae_path} ...')
    tree = ET.parse(dae_path)
    root = tree.getroot()

    asset = root.find('c:asset', NS)
    unit_el = asset.find('c:unit', NS) if asset is not None else None
    scale = float(unit_el.get('meter', '1.0')) if unit_el is not None else 1.0
    up_el = asset.find('c:up_axis', NS) if asset is not None else None
    up_axis = up_el.text.strip() if up_el is not None and up_el.text else 'Y_UP'

    # Effects -> diffuse color
    eff_col = {}
    for eff in root.findall('.//c:library_effects/c:effect', NS):
        eid = eff.get('id')
        col_el = eff.find('.//c:diffuse/c:color', NS)
        if col_el is not None and col_el.text:
            c = [float(x) for x in col_el.text.split()]
            eff_col[eid] = c[:4] if len(c) >= 4 else c + [1.0]
        else:
            eff_col[eid] = [0.72, 0.72, 0.72, 1.0]

    mat_col = {}
    for mat in root.findall('.//c:library_materials/c:material', NS):
        mid = mat.get('id')
        ie = mat.find('c:instance_effect', NS)
        ref = ie.get('url').lstrip('#') if ie is not None else ''
        mat_col[mid] = eff_col.get(ref, [0.72, 0.72, 0.72, 1.0])

    # Geometries -> list of (symbol_mat, pos[T*3,3], norm[T*3,3])
    geoms = {}
    for g in root.findall('.//c:library_geometries/c:geometry', NS):
        gid = g.get('id')
        mesh = g.find('c:mesh', NS)
        if mesh is None:
            continue
        sources = {}
        for src in mesh.findall('c:source', NS):
            fa = src.find('c:float_array', NS)
            acc = src.find('c:technique_common/c:accessor', NS)
            if fa is not None and fa.text:
                st = int(acc.get('stride', '3')) if acc is not None else 3
                if st == 3:
                    arr = np.fromstring(fa.text, sep=' ', dtype=np.float32)
                    if arr.size % 3 == 0:
                        sources[src.get('id')] = arr.reshape(-1, 3)
        verts_el = mesh.find('c:vertices', NS)
        vert_map = {}
        if verts_el is not None:
            vid = verts_el.get('id')
            for inp in verts_el.findall('c:input', NS):
                if inp.get('semantic') == 'POSITION':
                    vert_map[vid] = sources.get(inp.get('source').lstrip('#'))

        parts = []
        for tr in mesh.findall('c:triangles', NS):
            cnt = int(tr.get('count', '0'))
            if cnt == 0:
                continue
            p_el = tr.find('c:p', NS)
            if p_el is None or not p_el.text:
                continue
            inputs = tr.findall('c:input', NS)
            stride = max(int(inp.get('offset', '0')) for inp in inputs) + 1
            pos_off, nrm_off = 0, None
            pos_arr, nrm_arr = None, None
            for inp in inputs:
                sem = inp.get('semantic')
                src_id = inp.get('source').lstrip('#')
                off = int(inp.get('offset', '0'))
                if sem == 'VERTEX':
                    pos_off = off
                    pos_arr = vert_map.get(src_id)
                elif sem == 'NORMAL':
                    nrm_off = off
                    nrm_arr = sources.get(src_id)
            if pos_arr is None:
                continue
            idx = np.fromstring(p_el.text, sep=' ', dtype=np.int32).reshape(-1, stride)
            p = pos_arr[idx[:, pos_off]]
            if nrm_arr is not None and nrm_off is not None:
                n = nrm_arr[idx[:, nrm_off]]
            else:
                tris = p.reshape(-1, 3, 3)
                fn = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
                l = np.linalg.norm(fn, axis=1, keepdims=True) + 1e-8
                fn /= l
                n = np.repeat(fn, 3, axis=0)
            parts.append((tr.get('material', ''), p, n))
        if parts:
            geoms[gid] = parts

    # Library nodes
    lib_nodes = {n.get('id'): n for n in root.findall('.//c:library_nodes/c:node', NS)}

    # Flatten scene graph
    buckets = {}  # rgba_key -> (list of pos, list of norm)
    total_tris = 0

    def walk(node, parent_m):
        nonlocal total_tris
        if total_tris >= max_tris:
            return
        m = parent_m @ parse_matrix(node)
        rot = m[:3, :3].astype(np.float32)
        trans = m[:3, 3].astype(np.float32)

        for ig in node.findall('c:instance_geometry', NS):
            gid = ig.get('url').lstrip('#')
            parts = geoms.get(gid)
            if not parts:
                continue
            bind_map = {}
            for bm in ig.findall('.//c:instance_material', NS):
                bind_map[bm.get('symbol')] = bm.get('target').lstrip('#')
            for sym, p, n in parts:
                nt = p.shape[0] // 3
                if total_tris + nt > max_tris:
                    continue
                mid = bind_map.get(sym, '')
                rgba = mat_col.get(mid, [0.7, 0.7, 0.7, 1.0])
                # Round color slightly to batch similar materials into fewer draw calls
                key = tuple(round(c, 2) for c in rgba)
                wp = (p @ rot.T) + trans
                wn = n @ rot.T
                nl = np.linalg.norm(wn, axis=1, keepdims=True) + 1e-8
                wn /= nl
                if key not in buckets:
                    buckets[key] = ([], [])
                buckets[key][0].append(wp)
                buckets[key][1].append(wn)
                total_tris += nt

        for ino in node.findall('c:instance_node', NS):
            nid = ino.get('url').lstrip('#')
            target = lib_nodes.get(nid)
            if target is not None:
                walk(target, m)

        for ch in node.findall('c:node', NS):
            walk(ch, m)

    # Convert unit & up-axis at root
    root_m = np.eye(4, dtype=np.float64)
    root_m[:3, :3] *= scale
    if up_axis == 'Z_UP':
        axis = np.array([
            [1, 0, 0, 0],
            [0, 0, 1, 0],
            [0,-1, 0, 0],
            [0, 0, 0, 1],
        ], dtype=np.float64)
        root_m = axis @ root_m

    for n in root.findall('.//c:visual_scene/c:node', NS):
        walk(n, root_m)

    print(f'Collected {total_tris} triangles across {len(buckets)} material buckets')
    return buckets

def write_glb(buckets, out_path):
    # Compute global bounding box and center X/Z, sit min Y at 0
    all_min = np.array([1e9, 1e9, 1e9], dtype=np.float32)
    all_max = np.array([-1e9, -1e9, -1e9], dtype=np.float32)
    for plist, _ in buckets.values():
        for p in plist:
            all_min = np.minimum(all_min, p.min(axis=0))
            all_max = np.maximum(all_max, p.max(axis=0))
    center = np.array([(all_min[0]+all_max[0])*0.5, all_min[1], (all_min[2]+all_max[2])*0.5], dtype=np.float32)
    print(f'Bounds (m): min={all_min.round(2)} max={all_max.round(2)} size={(all_max-all_min).round(2)}')

    bin_chunks = []
    buffer_views = []
    accessors = []
    materials = []
    primitives = []
    byte_offset = 0

    def add_buf(arr, target, comp_type, acc_type, with_minmax=False):
        nonlocal byte_offset
        data = arr.tobytes()
        pad = (4 - (len(data) % 4)) % 4
        bin_chunks.append(data + b'\x00' * pad)
        bv_idx = len(buffer_views)
        buffer_views.append({
            'buffer': 0,
            'byteOffset': byte_offset,
            'byteLength': len(data),
            'target': target
        })
        byte_offset += len(data) + pad
        acc = {
            'bufferView': bv_idx,
            'componentType': comp_type,
            'count': int(arr.shape[0]),
            'type': acc_type
        }
        if with_minmax:
            acc['min'] = [float(x) for x in arr.min(axis=0)]
            acc['max'] = [float(x) for x in arr.max(axis=0)]
        acc_idx = len(accessors)
        accessors.append(acc)
        return acc_idx

    for rgba, (plist, nlist) in buckets.items():
        pos = np.concatenate(plist, axis=0).astype(np.float32) - center
        nrm = np.concatenate(nlist, axis=0).astype(np.float32)
        p_acc = add_buf(pos, 34962, 5126, 'VEC3', with_minmax=True)
        n_acc = add_buf(nrm, 34962, 5126, 'VEC3')
        m_idx = len(materials)
        alpha = rgba[3] if len(rgba) > 3 else 1.0
        mat = {
            'pbrMetallicRoughness': {
                'baseColorFactor': [rgba[0], rgba[1], rgba[2], alpha],
                'metallicFactor': 0.25 if (rgba[0] < 0.25 and rgba[1] < 0.25 and rgba[2] < 0.25) else 0.12,
                'roughnessFactor': 0.55
            },
            'doubleSided': True
        }
        if alpha < 0.98:
            mat['alphaMode'] = 'BLEND'
        materials.append(mat)
        primitives.append({
            'attributes': {'POSITION': p_acc, 'NORMAL': n_acc},
            'material': m_idx
        })

    bin_data = b''.join(bin_chunks)
    gltf = {
        'asset': {'version': '2.0', 'generator': 'RailJatra dae_to_glb.py'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0}],
        'meshes': [{'primitives': primitives}],
        'materials': materials,
        'bufferViews': buffer_views,
        'accessors': accessors,
        'buffers': [{'byteLength': len(bin_data)}]
    }
    json_bytes = json.dumps(gltf, separators=(',', ':')).encode('utf-8')
    jpad = (4 - (len(json_bytes) % 4)) % 4
    json_bytes += b' ' * jpad

    total_len = 12 + 8 + len(json_bytes) + 8 + len(bin_data)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total_len))
        f.write(struct.pack('<II', len(json_bytes), 0x4E4F534A))
        f.write(json_bytes)
        f.write(struct.pack('<II', len(bin_data), 0x004E4942))
        f.write(bin_data)
    print(f'Wrote {out_path} ({os.path.getsize(out_path)/1024/1024:.2f} MB)')

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print('Usage: python dae_to_glb.py input.dae output.glb [max_tris]')
        sys.exit(1)
    mx = int(sys.argv[3]) if len(sys.argv) > 3 else 250000
    b = load_dae(sys.argv[1], max_tris=mx)
    write_glb(b, sys.argv[2])
