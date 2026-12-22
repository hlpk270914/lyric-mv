"""Build or verify the local-executor Agent Plugin. For maintainers only.

    python -m pip install jsonschema==4.26.0 PyYAML==6.0.4
    python -B -X utf8 tools/package.py [--verify PATH] [--extract NEW_DIRECTORY]

Use the pinned public tutorial list. User projects and review evidence
are never inputs. Set MV_SCHEMA to a local copy of the pinned plugin
schema, or let the packaging step fetch it from the schema publisher.
"""
from pathlib import Path
import argparse
import hashlib
import json
import os
import re
import stat
import tempfile
import unicodedata
import zipfile

import jsonschema
import yaml

HOME = Path(__file__).resolve().parents[1]
ROOT = HOME.parent
SPEC = HOME / 'packaging'
SKILL = ROOT / '.agents' / 'skills' / 'lyric-mv'
PREFIX = 'skills/lyric-mv/'
STUDIO = PREFIX + 'scripts/studio/'
SCHEMA_HASH = '0a4aad95ce337878ad38802ebf0daa3fde76abe3f65400c86bcbb1ec0b3ab883'
LIMIT_MIB = 1 << 20
TUTORIALS_HASH = 'feb07ebeeb531e4a43d1ea4264b9fe36fb57d221e1a5862fed3476c5c9e8b56d'
OUTPUT = ROOT
ARCHIVE = 'Lyric-MV-{}-plugin.zip'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(raw):
    return hashlib.sha256(raw).hexdigest()


def encode(obj):
    return (json.dumps(obj, ensure_ascii=False, indent=2) + '\n').encode()


def content(base, name):
    p = base / name
    require(p.is_file() and p.resolve() == p.absolute() and p.resolve().is_relative_to(base.resolve())
            and p.stat().st_nlink == 1, f'Not a regular input in {base}: {name}')
    return p.read_bytes()


def inventory(files):
    return [{'file': k, 'bytes': len(files[k]), 'sha256': digest(files[k])} for k in sorted(files)]


def tutorial(pinned):
    files = {}
    for name, expected in pinned['tutorials'].items():
        require(name.startswith('examples/'), 'Not a tutorial')
        raw = content(HOME, name)
        require(digest(raw) == expected, f'Review example change: {name}')
        files[name] = raw
    return files


def check_core(names):
    # No arbitrary data directories, downloaded recipes, caches or project fixtures.
    required = {'NOTICE.md', 'lib/cloud.mjs', 'lib/cloud-store.mjs', 'lib/cloud-github.mjs',
                'lib/cinematic.mjs', 'web/cinematic.mjs', 'web/cloud-motion.mjs', 'docs/CLOUD.md', 'lib/runtime.json', 'vendor/LICENSE',
                'package.json', 'package-lock.json', 'setup.cmd', 'mv.mjs'}
    require(required.issubset(names), 'Missing runtime files: ' + ', '.join(sorted(required.difference(names))))
    fixed = required | {'ART.md', 'README.md', 'NOTICE.md', 'requirements.txt', 'studio.mjs', '启动制作.cmd',
                        'docs/ARCHITECTURE.md', 'docs/MOTION.md', 'docs/RECIPES.md',
                        'examples/contact.rig.json', 'examples/direction.json', 'examples/recipe.json',
                        'examples/install.mjs', 'examples/motion-kit.mjs', 'examples/motion-stage.mjs',
                        'tools/analyze.py', 'tools/doctor.mjs', 'tools/inspect_mv.py', 'tools/motion.py',
                        'tools/rig_bake.py', 'tools/verify.mjs'}
    for name in names:
        require(name in fixed or re.fullmatch(r'(?:(?:lib|styles|web)/[\w-]+\.mjs|web/(?:index|export)\.html|vendor/[\w-]+\.m?js)', name),
                'Not a runtime module: ' + name)


def sources():
    runtime = json.loads(content(HOME, 'lib/runtime.json'))
    check_core(runtime['core'])
    approved = content(SPEC, 'tutorials.json')
    require(digest(approved) == TUTORIALS_HASH, 'Review tutorial inventory before distributing')
    pinned = json.loads(approved)
    require(sorted(runtime['tutorials']) == sorted(pinned['tutorials']), 'Tutorial list mismatch')
    files = {'plugin.json': content(SPEC, 'plugin.json')}
    for name in ['SKILL.md','agents/openai.yaml','scripts/start.mjs']:
        files[PREFIX + name] = content(SKILL, name)
    engine = tutorial(pinned)
    for name in runtime['core']:
        require(name not in engine, 'Duplicate runtime file: ' + name)
        engine[name] = content(HOME, name)
    version = json.loads(engine['package.json'])['version']
    lock = json.loads(engine['package-lock.json'])
    require(re.fullmatch(r'\d+\.\d+\.\d+', version) and version == lock['version'] == lock['packages']['']['version']
            == json.loads(files['plugin.json'])['version']
            and f"const release = '{version}';" in files[PREFIX+'scripts/start.mjs'].decode(), 'Version mismatch')
    engine['manifest.json'] = encode({'format': 1, 'version': version, 'files': inventory(engine)})
    files.update({STUDIO + name: data for name,data in engine.items()})
    files['CHECKSUMS.json'] = encode({'algorithm':'sha256','files':inventory(files)})
    return files


def metadata(files):
    if os.environ.get('MV_SCHEMA'):
        schema = Path(os.environ['MV_SCHEMA']).read_bytes()
    else:
        from urllib.request import urlopen
        with urlopen('https://agent-plugins.org/schemas/1.0.0/plugin.schema.json', timeout=30) as r:
            schema = r.read(2_000_000)
    require(digest(schema) == SCHEMA_HASH, 'Unexpected schema version')
    plugin = json.loads(files['plugin.json'])
    jsonschema.Draft202012Validator.check_schema(json.loads(schema))
    jsonschema.Draft202012Validator(json.loads(schema)).validate(plugin)
    require(plugin['name'] == 'lyric-mv' and plugin['version'] == json.loads(files[STUDIO+'package.json'])['version']
            and re.fullmatch(r'\d+\.\d+\.\d+', plugin['version']), 'Name or version mismatch')
    require(1 <= len(plugin['description'].strip()) <= 1024, 'Bad description')
    settings = plugin['extensions']['com.openai']
    require(settings['requires_local_executor'] is True, 'Local execution is required')
    ui = settings['interface']
    require(ui['developerName'].strip() == plugin['author']['name'] and 1 <= len(ui['developerName']) <= 120, 'Project credit')
    for k in ('displayName','shortDescription'):
        require(1 <= len(ui[k].strip()) <= 30 and '\n' not in ui[k], k)
    require(1 <= len(ui['longDescription'].strip()) <= 4000, 'Long description')
    src = files[PREFIX+'SKILL.md'].decode('utf-8').replace('\r\n','\n')
    header, prose = src.removeprefix('---\n').split('\n---\n',1)
    require(src.startswith('---\n') and prose.strip(), 'Missing frontmatter or body')
    definition = yaml.safe_load(header)
    require(definition['name'] == plugin['name'] and 0 < len(definition['description'].strip()) <= 1024, 'Skill metadata')
    panel = yaml.safe_load(files[PREFIX+'agents/openai.yaml'])['interface']
    for key in ('display_name','short_description','default_prompt'):
        require(isinstance(panel[key],str) and panel[key].strip(), key)
    require('$lyric-mv' in panel['default_prompt'], 'Missing skill name')
    for name,data in files.items():
        if name.endswith(('.png','.wav')):
            if name.endswith('.png'):
                require(data.startswith(b'\x89PNG\r\n\x1a\n'), name)
            else:
                require(data[:4] == b'RIFF' and data[8:12] == b'WAVE', name)
            continue
        s = data.decode('utf-8-sig')
        if name.endswith('.json'):
            json.loads(s)
        require(not re.search(r'(?im)(?<![a-z])(?:[A-Z]:[\\/]|file:///|/Users/|/home/|\.mv-upgrade|sk-[\w-]{35,}|(?:gh[pousr]|github_pat)_[\w-]{20,}|https?://[^\s/<>]+@github\.com/|-----BEGIN [A-Z ]*PRIVATE KEY-----)',s), 'Absolute path or private data in '+name)
    require([s for s in files if s.endswith('/SKILL.md')] == [PREFIX+'SKILL.md'], 'Ambiguous skills')
    require([s for s in files if s.split('/')[-1]=='plugin.json']==['plugin.json'], 'Ambiguous plugin')
    require(not any(set(s.split('/')) & {'node_modules','projects','.git','history','out','tests','__pycache__','.venv'} for s in files), 'Unwanted file')
    checks = json.loads(files['CHECKSUMS.json'])
    require(checks['algorithm']=='sha256' and checks['files']==inventory({k:v for k,v in files.items() if k!='CHECKSUMS.json'}), 'Bad checksums')
    engine = {k[len(STUDIO):]:v for k,v in files.items() if k.startswith(STUDIO)}
    require(json.loads(engine.pop('manifest.json')) == {'format': 1, 'version': plugin['version'], 'files': inventory(engine)}, 'Bad runtime inventory')
    return len(engine)


def audit(path, expected, extract=None):
    require(0 < path.stat().st_size <= 100_000_000, 'Archive limit')
    with zipfile.ZipFile(path) as archive:
        entries = archive.infolist()
        total = sum(i.file_size for i in entries)
        require(0 < len(entries) <= 5000 and total <= 512*LIMIT_MIB, 'Archive size')
        seen = set()
        for info in entries:
            name = info.filename
            parts = name.split('/')
            require(0 < len(parts) <= 20 and len(name.encode()) <= 240 and name == info.orig_filename
                    and all(x == x.strip() and x not in ('','.','..') and not x.endswith('.') for x in parts)
                    and not re.search(r'[\x00-\x1f\\:*?"<>|]',name), 'Archive name '+name)
            require(not info.flag_bits & 1 and info.compress_type in (0,8)
                    and info.file_size <= 100*LIMIT_MIB and stat.S_ISREG(info.external_attr>>16), 'Archive type '+name)
            key = unicodedata.normalize('NFKC',name).casefold()
            require(key not in seen and not any(other.startswith(key+'/') or key.startswith(other+'/') for other in seen), 'File/directory collision '+name)
            seen.add(key)
        require(set(archive.namelist())==set(expected) and archive.testzip() is None, 'Unexpected content or CRC failure')
        files = {i.filename:archive.read(i) for i in entries}
    require(files==expected, 'Archive differs from the approved file list')
    engine_count = metadata(files)
    if extract:
        extract.mkdir(parents=False,exist_ok=False)
        for name,body in files.items():
            out=extract/name
            out.parent.mkdir(parents=True,exist_ok=True)
            with out.open('xb') as target:
                target.write(body)
            require(content(extract,name)==body, 'Extraction mismatch '+name)
    return dict(name=path.name,bytes=path.stat().st_size,sha256=digest(path.read_bytes()),
                extracted=total,entries=len(entries),largest=max(i.file_size for i in entries),
                depth=max(len(i.filename.split('/')) for i in entries),runtime=engine_count,
                archiveCRC=True,hashes=len(files)-1,schema='1.0.0',skill='lyric-mv',verifiedExtract=bool(extract))


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify',type=Path,help='Check an existing archive against the project')
    parser.add_argument('--extract',type=Path,help='Verify a fresh extraction into a new directory')
    args=parser.parse_args()
    payload=sources()
    if args.verify:
        result = audit(args.verify.resolve(),payload,args.extract)
    else:
        with tempfile.TemporaryDirectory(prefix='pack-',dir=SPEC) as tmp:
            output = OUTPUT / ARCHIVE.format(json.loads(payload['plugin.json'])['version'])
            target = Path(tmp)/output.name
            with zipfile.ZipFile(target,'x') as z:
                for name in sorted(payload):
                    zi=zipfile.ZipInfo(name, (1980,1,1,0,0,0))
                    zi.create_system=3
                    zi.external_attr=(stat.S_IFREG|0o644)<<16
                    z.writestr(zi,payload[name],compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
            result=audit(target,payload,args.extract)
            os.replace(target,output)
    print(json.dumps(result,ensure_ascii=False,indent=2))


if __name__=='__main__':
    main()
