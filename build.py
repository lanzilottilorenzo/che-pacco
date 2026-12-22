"""Mette insieme i file di src/ e crea che-pacco.html, il gioco in un file solo.

Uso:  python build.py
"""
from pathlib import Path

QUI = Path(__file__).parent

# L'ordine conta: ogni file usa cose definite in quelli prima.
FILE = [
    "caso", "art", "famiglia", "casa", "ui", "film", "modes", "kin", "finali",
    "voce", "suono", "storie", "cugini", "vita", "tavolata", "feste",
    "classifica", "carte", "trattoria", "logic",
]


def leggi(nome):
    return (QUI / "src" / nome).read_text(encoding="utf-8")


js = "".join(leggi(f"{nome}.js") + "\n" for nome in FILE)
pagina = leggi("shell.html").replace("/*JS*/", js)
(QUI / "che-pacco.html").write_text(pagina, encoding="utf-8", newline="\n")
print(f"Fatto: che-pacco.html ({len(pagina) // 1000} mila caratteri)")
