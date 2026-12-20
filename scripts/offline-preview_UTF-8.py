"""从一次静态构建生成可双击的离线预览。源目录与目标目录由命令行指定。"""
from pathlib import Path
import re
import shutil
import sys
import posixpath

root, preview = (Path(p).resolve() for p in sys.argv[1:])
if root == preview or root in preview.parents:
    raise ValueError("需要独立的预览目录")
for file in root.rglob('*'):
    if not file.is_file():
        continue
    rel = file.relative_to(root)
    target = preview / rel
    target.parent.mkdir(exist_ok=True, parents=True)
    if file.suffix != '.html':
        shutil.copyfile(file, target)
        continue
    def local_ref(match):
        attr, url = match.groups()
        path, sep, suffix = url.partition('#')
        clean = path.lstrip('/')
        if path.endswith('/'):
            clean += 'index.html'
        to = posixpath.relpath(clean, rel.parent.as_posix())
        return attr + '="' + to + sep + suffix + '"'
    html = re.sub(r'\b(href|src|poster|srcset)="(/(?!/)[^"]*)"', local_ref, file.read_text('utf-8'))
    target.write_text(html, encoding='utf-8', newline='\n')
print(preview / 'index.html')
