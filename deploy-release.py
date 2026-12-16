#!/usr/bin/env python3
"""Serve exactly the approved Riftwatch v2.5.0 game bytes; no npm or rebuild."""
import hashlib
import json
import mimetypes
import os
from pathlib import Path, PurePosixPath
import stat
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

SOURCE = 'e1c17af181e2429af25deff3c9b35f472f6f27af'
META = 'build-metadata.json'
META_SHA = 'ed5e7e26552d4efcab82e24931e0381dea7a35641a8ce970d99247513a55a82a'
ROOT = Path(__file__).resolve().parent
STAGING_PARENT = ROOT / '.omgithub-runtime'
STAGING_PREFIX = 'riftwatch-v250-'

def sha(data):
    return hashlib.sha256(data).hexdigest()

def read_checked(root, name):
    logical = PurePosixPath(name)
    if logical.is_absolute() or not logical.parts or '..' in logical.parts or logical.as_posix() != name:
        raise ValueError('Invalid approved file path')
    path = root / name
    for parent in path.parents:
        if parent == root:
            break
        if not stat.S_ISDIR(parent.lstat().st_mode):
            raise ValueError(f'Not a regular directory: {name}')
    if not stat.S_ISREG(path.lstat().st_mode):
        raise ValueError(f'Not a regular file: {name}')
    return path.read_bytes()

def pin_files():
    raw = read_checked(ROOT, META)
    if sha(raw) != META_SHA:
        raise ValueError('Frozen build-metadata.json SHA-256 does not match')
    data = json.loads(raw)
    if data.get('version') != 'v2.5.0' or data.get('sourceCommit') != SOURCE:
        raise ValueError('Frozen version/source mismatch')
    manifest = data['files'] | {META: META_SHA}
    if len(manifest) != 31 or 'index.html' not in manifest:
        raise ValueError('Expected exactly 31 approved files including index.html')
    return manifest

def read_manifest(root, manifest):
    result = {}
    for name, digest in sorted(manifest.items()):
        content = read_checked(root, name)
        if sha(content) != digest:
            raise ValueError(f'Approved SHA-256 does not match: {name}')
        result[name] = content
    return result

def report_path():
    return Path(os.environ['OPENCODE_WEB_DIR']) / 'deployment-output.json'

def verify_stage(stage, manifest):
    if (stage.parent != STAGING_PARENT or not stage.name.startswith(STAGING_PREFIX)
        or stage.resolve(strict=True) != stage or not stage.is_dir()):
        raise ValueError('Unsafe or unexpected deployment directory')
    expected_dirs = {parent for name in manifest for parent in PurePosixPath(name).parents
                     if parent != PurePosixPath('.')}
    entries = {PurePosixPath(p.relative_to(stage).as_posix())
               for p in stage.rglob('*')}
    if entries != {PurePosixPath(name) for name in manifest} | expected_dirs:
        raise ValueError('Unapproved or missing deployment entries')
    for directory in expected_dirs:
        if not stat.S_ISDIR((stage / directory).lstat().st_mode):
            raise ValueError('Unexpected object or symlink in output')
    return read_manifest(stage, manifest)

def stage_and_serve():
    if report_path().exists():
        # Remove only the previous declaration, so an invalid run cannot reuse it.
        report_path().unlink()
    manifest = pin_files()
    runtime_bytes = read_manifest(ROOT, manifest)
    STAGING_PARENT.mkdir(exist_ok=True)
    if STAGING_PARENT.resolve(strict=True) != STAGING_PARENT:
        raise ValueError('Unsafe deployment staging parent')
    stage = Path(tempfile.mkdtemp(prefix=STAGING_PREFIX, dir=STAGING_PARENT))
    for name, content in runtime_bytes.items():
        target = stage / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)
        target.chmod(0o444)
    verify_stage(stage, manifest)
    for folder in (p for p in stage.rglob('*') if p.is_dir()):
        folder.chmod(0o555)
    stage.chmod(0o555)

    class Handler(BaseHTTPRequestHandler):
        def respond(self, include_body):
            try:
                path = unquote(urlsplit(self.path).path, errors='strict')
            except (UnicodeError, ValueError):
                self.send_error(400)
                return
            key = 'index.html' if path == '/' else path.removeprefix('/')
            if key not in runtime_bytes:
                self.send_error(404)
                return
            body = runtime_bytes[key]
            mime = mimetypes.guess_type(key)[0] or 'application/octet-stream'
            if key.endswith('.js'):
                mime = 'text/javascript'
            self.send_response(200)
            self.send_header('Content-Type', mime)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('X-Content-Type-Options', 'nosniff')
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            if include_body:
                self.wfile.write(body)
        def do_GET(self):
            self.respond(True)
        def do_HEAD(self):
            self.respond(False)
        def log_message(self, *args):
            pass

    port = int(os.environ.get('PORT', '3000'))
    with ThreadingHTTPServer(('127.0.0.1', port), Handler) as httpd:
        declared = report_path()
        tmp = declared.with_name('.deployment-output.tmp')
        tmp.write_text(json.dumps({'project': str(ROOT), 'directory': str(stage)}), encoding='utf-8')
        os.replace(tmp, declared)
        print('Riftwatch v2.5.0: approved static manifest, 31/31', flush=True)
        httpd.serve_forever()

def verify_both():
    manifest = pin_files()
    read_manifest(ROOT, manifest)
    data = json.loads(report_path().read_text(encoding='utf-8'))
    if data.get('project') != str(ROOT):
        raise ValueError('Deployment declaration project differs from checkout')
    verify_stage(Path(data['directory']), manifest)
    print('Riftwatch v2.5.0: source and staging each match 31/31', flush=True)

if __name__ == '__main__':
    try:
        if sys.argv[1:] == ['serve']:
            stage_and_serve()
        elif sys.argv[1:] == ['verify']:
            verify_both()
        else:
            raise ValueError('Expected serve or verify')
    except (OSError, KeyError, TypeError, ValueError) as error:
        print(f'Release gate refused: {error}', file=sys.stderr)
        sys.exit(1)
