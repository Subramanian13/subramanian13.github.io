from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs=[]
        self.ids=set()
        self.h1=0
    def handle_starttag(self, tag, attrs):
        data=dict(attrs)
        attr={'a':'href','img':'src','script':'src','link':'href'}.get(tag)
        if attr and data.get(attr): self.refs.append(data[attr])
        if data.get('id'): self.ids.add(data['id'])
        if tag=='h1': self.h1+=1

root=Path('dist')
parsed={}
for file in root.rglob('*.html'):
    page=Page(); page.feed(file.read_text()); parsed[file]=page
assert parsed, 'No generated HTML files found. Run npm run build first.'
issues=[]
for file,page in parsed.items():
    if page.h1!=1: issues.append(f'{file}: expected one H1, found {page.h1}')
    for ref in page.refs:
        url=urlsplit(ref)
        if url.scheme or url.netloc or ref.startswith(('mailto:','tel:','data:')): continue
        target=(root/url.path.lstrip('/')) if url.path.startswith('/') else file.parent/url.path
        if not url.path: target=file
        if target.is_dir(): target=target/'index.html'
        if not target.exists(): issues.append(f'{file}: broken reference {ref}')
        elif url.fragment and target in parsed and unquote(url.fragment) not in parsed[target].ids:
            issues.append(f'{file}: missing anchor {ref}')
for issue in issues: print(issue)
print(f'Checked {len(parsed)} static HTML pages; {len(issues)} issues')
raise SystemExit(bool(issues))
