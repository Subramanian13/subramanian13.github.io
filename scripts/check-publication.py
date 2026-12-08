from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import xml.etree.ElementTree as ET

root=Path('dist')
html_files=sorted(root.rglob('*.html'))
class Head(HTMLParser):
    def __init__(self):
        super().__init__();self.meta={};self.links={};self.title='';self.in_title=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='meta':self.meta[a.get('name') or a.get('property')]=a.get('content','')
        if tag=='link':self.links[a.get('rel')]=a.get('href','')
        if tag=='title':self.in_title=True
    def handle_endtag(self,tag):
        if tag=='title':self.in_title=False
    def handle_data(self,data):
        if self.in_title:self.title+=data

issues=[];titles=set();canonicals=set()
for file in html_files:
    parser=Head();text=file.read_text();parser.feed(text)
    if not parser.title or parser.title in titles:issues.append(f'{file}: missing/duplicate title')
    titles.add(parser.title)
    canonical=parser.links.get('canonical','')
    if not canonical.startswith('https://subramanian13.github.io/') or canonical in canonicals:issues.append(f'{file}: invalid/duplicate canonical')
    canonicals.add(canonical)
    for field in ['description','og:title','og:description','og:image','og:url','twitter:card','twitter:image']:
        if not parser.meta.get(field):issues.append(f'{file}: missing {field}')
    if 'localhost' in text or '127.0.0.1' in text:issues.append(f'{file}: localhost reference')
if len(list((root/'achievements').rglob('index.html'))) != 3:issues.append('unexpected achievement route count')
if (root/'resume').exists() and list((root/'resume').rglob('*')):issues.append('old resume present')
if not (root/'social-preview.png').is_file():issues.append('social preview missing')
if not (root/'favicon.svg').is_file():issues.append('favicon missing')
if 'Sitemap: https://subramanian13.github.io/sitemap-index.xml' not in (root/'robots.txt').read_text():issues.append('robots sitemap missing')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls=[e.text for e in ET.parse(root/'sitemap-0.xml').findall('.//s:loc',ns)]
if len(urls)!=len(html_files)-1:issues.append(f'sitemap has {len(urls)} URLs; expected {len(html_files)-1}')
if any('404' in url for url in urls):issues.append('404 in sitemap')
print(f'Checked {len(html_files)} pages, {len(urls)} sitemap URLs, {len(issues)} publication issues')
for issue in issues:print(issue)
raise SystemExit(bool(issues))
