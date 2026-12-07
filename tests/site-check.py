"""Offline HTML/assets, unique IDs/anchors and syntax checks for the plain-file site."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import ast,subprocess
root=Path(__file__).resolve().parent.parent
void=set('area base br col embed hr img input link meta param source track wbr'.split())
class Page(HTMLParser):
 def __init__(self,path):super().__init__(convert_charrefs=True);self.path=path;self.stack=[];self.ids=[];self.links=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag not in void:self.stack.append(tag)
  for key in ['src','href']:
   if key in a:self.links.append((tag,key,a[key]))
  if tag=='script':assert 'defer' in a and a.get('src') and not urlsplit(a['src']).scheme,(self.path,'nonlocal/nondeferred script')
 def handle_endtag(self,tag):
  assert self.stack and self.stack[-1]==tag,(self.path,tag,self.stack[-3:])
  self.stack.pop()
pages={}
for path in root.glob('*.html'):
 p=Page(path);p.feed(path.read_text());assert not p.stack,(path,p.stack);assert len(p.ids)==len(set(p.ids)),path;pages[path.name]=p
for name,p in pages.items():
 for tag,key,link in p.links:
  parts=urlsplit(link)
  if parts.scheme or parts.netloc:
   assert key=='href' and tag=='a',(name,'remote runtime asset',link)
   continue
  path=unquote(parts.path);target=root/path if path else root/name;assert target.exists(),(name,link)
  if parts.fragment and target.name in pages:assert unquote(parts.fragment) in pages[target.name].ids,(name,link)
js=list(root.glob('*.js'))+list((root/'tests').glob('*.cjs'))
for path in js:subprocess.run(['node','--check',str(path)],check=True,capture_output=True)
py=list((root/'tests').glob('*.py'))
for path in py:ast.parse(path.read_text(),filename=str(path))
subprocess.run(['git','diff','--check'],cwd=root,check=True)
print(f'{len(pages)} HTML pages: nesting, IDs, anchors and offline assets passed; {len(js)} JS/CJS and {len(py)} Python syntax checks passed.')
