import os
import re

dir_path = 'd:/Starlitic'
html_files = [f for f in os.listdir(dir_path) if f.endswith('.html')]

for f in html_files:
    filepath = os.path.join(dir_path, f)
    with open(filepath, 'r', encoding='utf-8') as file:
        content = file.read()
    
    # 1. Add invert filter to the logo image
    # Current logo: <img src="images/Logo/Starlitic-16.png" ... >
    new_content = re.sub(r'(<img src="images/Logo/Starlitic-16\.png"[^>]*?)(class=")([^"]*)(")', r'\1\2\3 invert brightness-0\4', content)
    if new_content == content:
        # maybe it doesn't have a class attribute, or we missed it. Let's just add style.
        new_content = re.sub(r'(<img src="images/Logo/Starlitic-16\.png"[^>]*?)>', r'\1 style="filter: invert(1) brightness(100);">', content)

    # 2. Remove references to case-study.html
    new_content = new_content.replace('href="case-study.html"', 'href="#"')

    # 3. Purge "Neon Nexus"
    new_content = new_content.replace('Neon Nexus - 3D Environment Design', '3D Environmental Visualization')
    new_content = new_content.replace('Neon Nexus', '3D Environmental Visualization')
    new_content = new_content.replace('3D Environment Design Case Study', '3D Environmental Visualization')

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as file:
            file.write(new_content)
        print(f'Updated {f}')
