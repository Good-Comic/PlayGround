"""唯讀比對戰役依賴，命令在含有原始歷史物件的 Git 倉庫執行。"""
import json, subprocess, tempfile, pathlib
def git(*args):
    return subprocess.check_output(['git',*args])
refs = ['91aa8e00','b0638854','f3a66f0'] + git('log','-30','--format=%H','af0be991','--','js').decode().splitlines()
base=git('rev-parse','2cd6f099').decode().strip()
with tempfile.TemporaryDirectory() as folder:
    subprocess.run(['tar','-x','-C',folder],input=git('archive',base,'js','index.html','styles.css'),check=True)
    for ref in refs:
        sha=git('rev-parse',ref).decode().strip()
        paths=['js','styles.css','index.html']
        patch=git('diff',sha+'^',sha,'--',*paths)
        if not patch: raise ValueError(sha)
        def check(flags):
            result=subprocess.run(['git','apply','--check',*flags],cwd=folder,input=patch,capture_output=True)
            return result.stderr.decode().splitlines() if result.returncode else []
        print(json.dumps(dict(base=base,sha=sha,forwardErrors=check([]),reverseErrors=check(['--reverse'])),ensure_ascii=False))
