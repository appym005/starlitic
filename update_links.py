import os
import re

path = 'd:/Starlitic/index.html'
with open(path, 'r', encoding='utf-8') as f:
    c = f.read()

c = re.sub(r'href="services\.html"([^>]*?>\s*<div[^>]*?></div>\s*<span[^>]*?>code</span>)', r'href="ar-vr.html"\1', c)
c = re.sub(r'href="services\.html"([^>]*?>\s*<div[^>]*?></div>\s*<span[^>]*?>view_quilt</span>)', r'href="3d.html"\1', c)
c = re.sub(r'href="services\.html"([^>]*?>\s*<div[^>]*?></div>\s*<span[^>]*?>animation</span>)', r'href="game-development.html"\1', c)
c = re.sub(r'href="services\.html"([^>]*?>\s*<div[^>]*?></div>\s*<span[^>]*?>hub</span>)', r'href="web-development.html"\1', c)

# Update Selected Works links
c = c.replace('href="#">\n<div class="absolute inset-0 z-10 bg-gradient', 'href="3d.html">\n<div class="absolute inset-0 z-10 bg-gradient')

with open(path, 'w', encoding='utf-8') as f:
    f.write(c)

print('Updated links in index.html')
