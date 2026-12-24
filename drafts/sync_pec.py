#!/usr/bin/env python3
"""Переносит темы 1–2 и 13–19 (лекции, ДЗ, скрипты проверки) в папку курса PEC на вашем компьютере.

Запуск из распакованного архива:
    python3 sync_pec.py /путь/к/PEC            # только показывает, что будет сделано
    python3 sync_pec.py /путь/к/PEC --apply    # делает

Что делает (по правилам CLAUDE_CODE.md):
  1. Ваши старые папки 01_…, 02_… и 13_…–19_… НЕ удаляются: целиком переносятся в PEC/_archiv/<папка>_<дата>.
  2. Копирует новые папки 01_Mnozina_Podmnozina/ и 02_Mocnina_Odmocnina/ (темы 1 и 2 заново, обе линии), 13_…, 14_…, 15_Goniometricke_rovnice_a_nerovnice/, 16_Komplexni_cisla/
     17_Goniometricky_tvar_komplexniho_cisla/ (открыта как дополнительная тема — нужна для FEL;
     заготовка _pro_lekci_17/ с тождеством Эйлера уже вставлена в лекцию 17 ČVUT) , 18_Posloupnosti/ и 19_Aritmeticka_posloupnost/.
  3. Кладёт стиль новых лекций как _Styl/pec2.sty — ваш _Styl/pec.sty не трогается.
  4. _Web/gen.py: "upto" → 19 для обеих линий (старая версия — в _archiv/): на сайте открыты темы до 19.
     Тема 19 и следующие открываются только по команде преподавателя (тогда "upto" → 19).
  5. Kurz_CVUT.tex и Kurz_VSE.tex не трогает (книги собираются с вашим pec.sty, а новые лекции — с pec2.sty).
  6. README.md: запись в журнал.
Ничего не удаляет; каждый изменённый файл сначала копируется в _archiv/ с датой в имени.
"""
import os, re, sys, glob, shutil, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
TOPICS = ["01_Mnozina_Podmnozina",              # 1 — написана заново (старая лекция ČVUT уйдёт в _archiv/)
          "02_Mocnina_Odmocnina",               # 2 — написана заново, теперь и для VŠE
          "13_Logaritmicke_rovnice_a_nerovnice", "14_Goniometricke_funkce",
          "15_Goniometricke_rovnice_a_nerovnice", "16_Komplexni_cisla",
          "17_Goniometricky_tvar_komplexniho_cisla",   # 17 — открыта как дополнительная (для FEL)
          "18_Posloupnosti", "19_Aritmeticka_posloupnost"]
LECTURES_UNUSED = {"CVUT": ["13_Logaritmicke_rovnice_a_nerovnice/Lekce_13_Logaritmicke_rovnice_a_nerovnice_CVUT",
                     "14_Goniometricke_funkce/Lekce_14_Goniometricke_funkce_CVUT"],
            "VSE": ["13_Logaritmicke_rovnice_a_nerovnice/Lekce_13_Logaritmicke_rovnice_a_nerovnice_VSE",
                    "14_Goniometricke_funkce/Lekce_14_Goniometricke_funkce_VSE"]}
TODAY = datetime.date.today().isoformat()
JOURNAL = (f"\n- {TODAY} — Темы 13 «Logaritmické rovnice a nerovnice» и 14 «Goniometrické funkce» написаны заново "
           "(обе линии, вёрстка v2, стиль `_Styl/pec2.sty`). Лекция 14 построена на выводе формул (V1–V20). "
           "ДЗ 13 и 14 написаны (части A–D). Ответы проверены: check_13.py, plug_13.py, check_du13.py, check_14.py, check_du14.py. "
           "На сайте открыты лекции и ДЗ 13–16 (PR #25–#30), в gen.py upto = 16. "
           "Написаны темы 15 «Goniometrické rovnice a nerovnice» и 16 «Komplexní čísla» (лекции и ДЗ, обе линии; "
           "check_15.py, check_16.py); обе открыты (PR #29, #30). "
           "На сайте черта сопряжения \\overline теперь рисуется рамкой сверху (функция fixOverlines в index.html). "
           "Написана тема 17 «Goniometrický tvar komplexního čísla. Moivreova věta» (лекции ČVUT и VŠE, ДЗ обеих линий; "
           "check_17.py), в лекцию 17 ČVUT вставлен výhled «e^{iπ}+1=0». Тема 17 открыта (PR #43) и затем помечена на сайте "
           "как дополнительная: из 935 реальных задач технических вузов на неё 1–2, явно её требует только FEL. "
           "Написана и открыта тема 18 «Posloupnosti» (лекции ČVUT и VŠE, ДЗ обеих линий; новая цепочка P1–P7; "
           "check_18.py). "
           "Написана и открыта тема 19 «Aritmetická posloupnost» (лекции ČVUT и VŠE, ДЗ обеих линий; цепочка P8–P12; "
           "check_19.py), в gen.py upto = 19. "
           "Тема 1 «Množina. Podmnožina» написана заново в вёрстке v2 (лекции ČVUT и VŠE, ДЗ обеих линий; цепочка M1–M8; "
           "check_01.py) и открыта на сайте для обеих линий. Тема 2 «Mocnina. Odmocnina» написана заново в вёрстке v2 (лекции ČVUT и VŠE, ДЗ обеих линий; цепочка E1–E10; check_02.py) и открыта на сайте для обеих линий — теперь она входит и в программу VŠE. "
           "Старые версии папок 01, 02 и 13–19 — в `_archiv/`.\n")

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    pec = os.path.abspath(sys.argv[1]); apply = "--apply" in sys.argv
    if not os.path.isfile(os.path.join(pec, "_Web", "gen.py")):
        sys.exit(f"{pec}: это не папка курса (нет _Web/gen.py).")
    arch = os.path.join(pec, "_archiv")
    plan = []

    def archive(path):
        name = os.path.basename(path.rstrip(os.sep))
        stem, ext = os.path.splitext(name) if os.path.isfile(path) else (name, "")
        dst = os.path.join(arch, f"{stem}_{TODAY}{ext}"); k = 2
        while os.path.exists(dst):
            dst = os.path.join(arch, f"{stem}_{TODAY}_{k}{ext}"); k += 1
        plan.append(f"в архив: {os.path.relpath(path, pec)} → {os.path.relpath(dst, pec)}")
        if apply:
            os.makedirs(arch, exist_ok=True)
            (shutil.move if os.path.isdir(path) else shutil.copy2)(path, dst)

    # 1–2. папки тем
    for t in TOPICS:
        dst = os.path.join(pec, t)
        # gen.py ищет папку темы по префиксу «NN_», поэтому в архив уходит любая старая папка с тем же номером
        for old in sorted(glob.glob(os.path.join(pec, t[:3] + "*"))):
            if os.path.isdir(old):
                archive(old)
        plan.append(f"копирую: {t}/ ({len(os.listdir(os.path.join(HERE, t)))} файлов)")
        if apply:
            shutil.copytree(os.path.join(HERE, t), dst)

    # 3. стиль
    sty = os.path.join(pec, "_Styl", "pec2.sty")
    if os.path.exists(sty):
        archive(sty)
    plan.append("копирую: _Styl/pec2.sty (ваш _Styl/pec.sty не меняется)")
    if apply:
        os.makedirs(os.path.dirname(sty), exist_ok=True); shutil.copy2(os.path.join(HERE, "_Styl", "pec2.sty"), sty)

    # 4. gen.py: upto -> 19
    gen = os.path.join(pec, "_Web", "gen.py"); s = open(gen, encoding="utf-8").read()
    s2 = re.sub(r'("(?:VSE|CVUT)":\s*\{\s*"upto":\s*)\d+', lambda m: m.group(1) + "19", s)
    if s2 != s:
        archive(gen); plan.append('gen.py: "upto" → 19 для VSE и CVUT')
        if apply: open(gen, "w", encoding="utf-8").write(s2)
    else:
        plan.append('gen.py: "upto" уже 19 (или формат LINES другой — проверьте вручную)')

    # 5. Kurz_*.tex — НЕ меняем: книги грузят ваш _Styl/pec.sty, а новые лекции написаны для pec2.sty
    #    (имена команд частично совпадают, поэтому подключить оба стиля в одной книге нельзя).
    plan.append("Kurz_CVUT.tex / Kurz_VSE.tex не меняются: новые лекции собраны со стилем pec2.sty. "
                "Чтобы добавить их в книгу, нужно сначала перевести лекции на ваш pec.sty (или собрать книгу 13–19 отдельно).")

    # 6. README
    rd = os.path.join(pec, "README.md")
    if os.path.exists(rd):
        r = open(rd, encoding="utf-8").read()
        if "Тема 2 «Mocnina. Odmocnina» написана заново" not in r:
            archive(rd); plan.append("README.md: запись в журнал")
            if apply: open(rd, "a", encoding="utf-8").write(JOURNAL)
    else:
        plan.append("README.md не найден — запись в журнал пропущена")

    print(("СДЕЛАНО" if apply else "ПЛАН (ничего не изменено; для выполнения добавьте --apply)") + f" — {pec}")
    for p in plan:
        print("  •", p)
    if apply:
        print("\nДальше: в клоне сайта сделайте `git pull` (сайт уже обновлён), затем можно запускать gen.py как обычно.")

if __name__ == "__main__":
    main()
