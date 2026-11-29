# Лекции 13 и 14 (вёрстка v2) — рабочая папка, не публикуется

Папка живёт только в рабочей ветке и в `main` не вливается: сайт на GitHub Pages собирается из `main`, поэтому студенты этих материалов не видят. Темы на сайте открывает только преподаватель (`"upto"` в `LINES` не менялся).

Структура повторяет папку курса `PEC/`, поэтому файлы можно перенести туда как есть:

```
drafts/
  _Styl/pec.sty                         стиль v2 (реконструкция, совместима с _Web/gen.py)
  build.sh                              сборка: учительская + студенческая версия
  13_Logaritmicke_rovnice_a_nerovnice/
     Lekce_13_..._CVUT.tex / .pdf / _student.pdf    135 минут
     Lekce_13_..._VSE.tex  / .pdf / _student.pdf    90 минут
     check_13.py, plug_13.py            проверка всех ответов (sympy)
  14_Goniometricke_funkce/
     …                                  то же для темы 14
```

## Стиль `pec.sty`

Исходного `_Styl/pec.sty` в репозитории нет, поэтому стиль собран заново по PDF лекции 12: цвета, рамки со «вкладками», шапка, шрифты Inter и Liberation Serif. Имена команд совпадают с теми, что читает `_Web/gen.py`:

| Что | Как в `.tex` | Кто читает |
|---|---|---|
| Карточка «Формулы» | `\begin{tabbox}[pecblue]{SHRNUTÍ NA JEDNÉ KARTĚ}` + две `minipage` | `cards.py: card_for` |
| Словарик | `\section{Slovníček}` + таблица `\toprule … \midrule … \bottomrule`, пары `cz & ru` | `cards.py: glossary_for` |
| Задачи | `\begin{uloha}{Úloha N: …}`, варианты `\opts{A}{B}{C}{D}{E}`, `\optsT`, `\optsL`, `\optsF`, `tvrzeni` | `keys.py` (для ДЗ) |
| Версия | `\pecnastav{CVUT\|VSE}{NN}` и затем `\pecnovyvzhled` | — |
| Студенческая версия | `\def\pecstudent{}` — блоки `ucitel` (план урока, ключ úloh) не печатаются | `gen.py: collect` берёт `*_student.pdf` |

Если найдётся оригинальный `pec.sty`, лекции нужно будет пересобрать с ним и проверить: макросы те же, но вид может немного отличаться.

## Сборка

Нужен XeLaTeX (TeX Live: `texlive-xetex`, `texlive-latex-extra`, `texlive-lang-cyrillic`, `texlive-pictures`) и шрифты Inter и Liberation.

```bash
cd drafts
./build.sh 13_Logaritmicke_rovnice_a_nerovnice/Lekce_13_Logaritmicke_rovnice_a_nerovnice_CVUT.tex
```

## Проверка ответов

```bash
pip install sympy
python3 drafts/13_Logaritmicke_rovnice_a_nerovnice/check_13.py
python3 drafts/13_Logaritmicke_rovnice_a_nerovnice/plug_13.py
```
