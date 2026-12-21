import sys,subprocess,json,hashlib
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
root=Path(sys.argv[1]).resolve()
meta=json.loads((root/'__qa_build.json').read_text())
qa=Path('tools/qa').resolve()
class Local(SimpleHTTPRequestHandler):
    def translate_path(self,path):
        if path in ['/tools/qa/tiered_protocol.js','/tools/qa/perf_protocol.js']:
            return str(qa/Path(path).name)
        return super().translate_path(path)
    def log_message(self,*args):pass
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(root),**kwargs)
if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Local) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        subprocess.run([sys.executable,str(qa/'tiered_audit.py'),'--url',f'http://127.0.0.1:{server.server_port}','--out',sys.argv[2],'--counts','250','--modes','mixed','--expected-head',meta['commit']],check=True)
