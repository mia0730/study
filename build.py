import re,os,html
HEAD='''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Topic {id}: {plain} · CHEM-1000 Study</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
{style}
</head>
<body data-lesson="{id}">
<header class="top"><div class="wrap"><a class="home" href="index.html">⚗ <span>CHEM-1000 Final</span></a><div class="progress" aria-hidden="true"><i></i></div><span class="progress-label"></span></div></header>
<section class="lhero"><div class="wrap">
<div class="num">Topic {id} · {part}</div>
<h1>{title}</h1>
<p>{intro}</p>
<ul class="goals">{goals}</ul>
</div></section>
<main class="steps wrap">
'''
TAIL='''
<div class="finish" hidden><h2>Topic {id} done! 🎉</h2><p style="margin:0 auto 12px">{done}</p><a class="btn primary" href="final.html#u{id}">Practice Topic {id} exam questions →</a></div>
<div class="tools"><button type="button" id="showall">Show all steps</button><button type="button" id="restart">Start this topic over</button></div>
<nav class="lessonnav" aria-label="Topics"></nav>
</main>
<footer><div class="wrap">Built from Prof. Y. Poya's CHEM-1000 lecture slides (Chemistry for the Built Environment). If anything here differs from your class notes, go with the professor. · <a href="tools.html">Chemistry tools</a> · <a href="cheatsheet.html">Cheat sheet</a></div></footer>
{scripts}
{script}
</body>
</html>
'''
PART={'A':'Part A · Foundations','B':'Part B · Bonding','C':'Part C · Building materials'}
for f in sorted(os.listdir('src')):
    m=re.match(r'u(\d+)\.html$',f)
    if not m: continue
    src=open('src/'+f).read()
    meta=dict(re.findall(r'^@(\w+):\s*(.*)$',src,re.M))
    body=re.sub(r'^@\w+:.*\n','',src,flags=re.M)
    script='';style=''
    sm=re.search(r'<script>.*</script>\s*$',body,re.S)
    if sm: script=sm.group(0); body=body[:sm.start()]
    st=re.match(r'\s*(<style>.*?</style>)',body,re.S)
    if st: style=st.group(1); body=body[st.end():]
    goals=''.join(f'<li>{g.strip()}</li>' for g in meta['goals'].split('|'))
    scripts='<script src="assets/app.js"></script>'
    if meta.get('chem')=='yes': scripts='<script src="assets/elements-data.js"></script>\n<script src="assets/app.js"></script>\n<script src="assets/chem.js"></script>'
    plain=re.sub('<[^>]+>','',html.unescape(meta['title']))
    out=HEAD.format(id=m.group(1),title=meta['title'],plain=html.escape(plain),intro=meta['intro'],goals=goals,part=PART[meta['part']],style=style)+body+TAIL.format(id=m.group(1),done=meta['done'],scripts=scripts,script=script)
    open(f'unit{m.group(1)}.html','w').write(out)
    print('built',f)
