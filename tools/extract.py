"""Pull the ER stage and the reusable glyphs out of the source figure."""
import json, sys
import xml.etree.ElementTree as ET

SVG='http://www.w3.org/2000/svg'
ET.register_namespace('', SVG); ET.register_namespace('xlink','http://www.w3.org/1999/xlink')
boxes=json.load(open('src/boxes.json')); clusters=json.load(open('src/clusters.json'))
LEAF={'path','circle','ellipse','rect','text','use','image','line','polygon','polyline'}
KEEP=(8,111.0,178,149.5)

def cluster_at(x,y,tol=1.5):
    for c in clusters:
        if abs(c['x']-x)<tol and abs(c['y']-y)<tol: return c
    raise SystemExit(f'no cluster at {x},{y}')

virions=[c for c in clusters if c['red']>=8]
polyproteins=[cluster_at(*p) for p in [(45.5,120.0),(59.9,124.6),(68.2,118.8)]]
grey_dupes={'path99635', 'path9954-5'}
callouts={'path151956','path155252','rect158525','path158527','rect161930','path161932'}
free_rna={'path33141','path171865','path33139','path10674','path37797','path37795','path37799',
          'path40997','path40993','path40991','path171817-8'}

drop=set(free_rna)|callouts|grey_dupes
# leftovers of the virions removed on the right, and anything from the endosome above
for c in clusters:
    cx, cy = c['x']+c['w']/2, c['y']+c['h']/2
    if cx>126 and c['n']<=6 and c['er']==0: drop|=set(c['ids'])
    if cy<112.5 or (cx<35 and cy<116 and c['er']==0): drop|=set(c['ids'])
for c in virions+polyproteins: drop|=set(c['ids'])

def load():
    t=ET.parse('src/stamped.svg'); r=t.getroot()
    return t, r, {c:p for p in r.iter() for c in p}

def write(tree, root, path, view):
    for a in ('width','height'): root.attrib.pop(a,None)
    root.set('viewBox', view)
    tree.write(path, encoding='unicode', xml_declaration=False)
    print(path, len(open(path).read())//1024, 'kB')

PROTECTED={'defs','clipPath','mask','symbol','marker','pattern','linearGradient','radialGradient'}

def prune(keep=None, drop_ids=None, region=KEEP):
    tree, root, parent = load()
    # anything inside <defs>/<clipPath>/... must survive: an emptied clipPath
    # clips its users away entirely
    safe=set()
    for el in root.iter():
        if el.tag.split('}')[-1] in PROTECTED:
            for sub in el.iter(): safe.add(id(sub))
    texts=[v for v in boxes.values() if v['tag']=='text']
    def over_text(b):
        for t in texts:
            ox=min(b['x']+b['w'],t['x']+t['w'])-max(b['x'],t['x'])
            oy=min(b['y']+b['h'],t['y']+t['h'])-max(b['y'],t['y'])
            if ox>0 and oy>0 and ox*oy>0.55*t['w']*t['h'] and b['w']<1.9*t['w']+14 and b['h']<t['h']+14:
                return True
        return False
    for el in list(root.iter()):
        tag=el.tag.split('}')[-1]
        if tag not in LEAF or id(el) in safe: continue
        i=el.get('id'); b=boxes.get(i)
        if keep is not None:
            kill = i not in keep
        else:
            kill = (b is None or tag=='text' or over_text(b) or i in (drop_ids or set())
                    or b['x']>region[2] or b['x']+b['w']<region[0]
                    or b['y']>region[3] or b['y']+b['h']<region[1]
                    or (b['w']>150 and b['h']>30)                      # page backgrounds
                    or b['fill'] in {'rgb(242, 242, 242)','rgb(236, 236, 236)','rgb(255, 0, 0)'}
                    or (b['fill']=='rgb(179, 179, 179)' and b['w']>100)  # nucleus
                    or (b['fill']=='rgb(102, 102, 102)' and b['w']>50)
                    or (b['fill']=='rgb(255, 255, 255)' and b['stroke']=='rgb(0, 0, 0)' and b['w']>20))
        if kill and el in parent: parent[el].remove(el)
    for _ in range(8):
        gone=0
        for el in list(root.iter()):
            if el.tag.split('}')[-1]=='g' and not len(list(el)) and el in parent and id(el) not in safe:
                parent[el].remove(el); gone+=1
        if not gone: break
    return tree, root

# --- the stage: ER sheets, ribosomes, factories ---------------------------
tree, root = prune(drop_ids=drop)
write(tree, root, 'src/stage.svg', '8 111 170 38.5')

# --- glyphs ---------------------------------------------------------------
def glyph(name, ids, cx, cy):
    tree, root = prune(keep=set(ids))
    write(tree, root, f'src/glyph-{name}.svg', '0 0 1 1')
    body=open(f'src/glyph-{name}.svg').read()
    inner=body[body.index('>')+1:body.rindex('</svg>')]
    open(f'src/glyph-{name}.frag','w').write(
        f'<g transform="translate({-cx:.2f} {-cy:.2f})">{inner}</g>')

def near(cx, cy, r, max_size=12):
    """Every small element whose centre falls inside a disc — clustering splits
    a virion's ring of proteins, a radius does not."""
    out=[]
    for k,v in boxes.items():
        if v['tag']=='g' or v.get('text') is not None: continue
        if v['w']>max_size or v['h']>max_size: continue
        x,y=v['x']+v['w']/2, v['y']+v['h']/2
        if (x-cx)**2+(y-cy)**2 <= r*r: out.append(k)
    return out

VIRION=(169.9,143.4)
glyph('virion', near(*VIRION, 5.0), *VIRION)
p=cluster_at(45.5,120.0)
glyph('polyprotein', p['ids'], p['x']+p['w']/2, p['y']+p['h']/2)
r=boxes['path33139']
glyph('rna', ['path33139'], r['x']+r['w']/2, r['y']+r['h']/2)
r2=boxes['path37795']
glyph('rna2', ['path37795'], r2['x']+r2['w']/2, r2['y']+r2['h']/2)
print('polyprotein', p['w'], p['h'], '| rna', r['w'], r['h'])
