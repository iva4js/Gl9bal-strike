# Збирає модулі в один preview.html для швидкого тесту без сервера: python build.py
import re, pathlib
order = "config core/scene core/loader objects/container objects/index core/world game/collision game/physics game/player input/controls ui/hud maps/testMap maps/index main".split()
ext, code = set(), []
for n in order:
    s = pathlib.Path(f"js/{n}.js").read_text(encoding="utf-8")
    ext.update(re.findall(r"^import .* from 'three.*';$", s, re.M))
    s = re.sub(r"^import .*\n", "", s, flags=re.M).replace("export default", "const testMap =")
    s = re.sub(r"^export ", "", s, flags=re.M)
    code.append(s)
html = pathlib.Path("index.html").read_text(encoding="utf-8")
css = pathlib.Path("css/style.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="css/style.css">', f"<style>{css}</style>")
js = "\n".join(sorted(ext)) + "\n" + "\n".join(code)
html = html.replace('<script type="module" src="js/main.js"></script>', f'<script type="module">\n{js}</script>')
pathlib.Path("preview.html").write_text(html, encoding="utf-8")
