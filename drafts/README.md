# Темы 1–2 и 13–19 (вёрстка v2) — рабочая папка

Тема 1 «Množina. Podmnožina» написана заново (обе линии, лекция и ДЗ) и по команде преподавателя открыта на сайте для ČVUT и VŠE; старая лекция 1 ČVUT (13 с., 2026-10-19) — в `_archiv/lekce_01_CVUT_web_2026-12-19.pdf`. Тема 2 «Mocnina. Odmocnina» написана заново (обе линии, лекция и ДЗ) и по команде преподавателя открыта для ČVUT и VŠE — теперь она входит и в программу VŠE; старая лекция 2 ČVUT (15 с., 2026-10-23) — в `_archiv/lekce_02_CVUT_web_2026-12-19.pdf`. На сайте открыты лекции и ДЗ 13–18. Тема 17 открыта (PR #43) и помечена как **дополнительная**: на вступительных она почти не встречается, явно её требует только FEL. Тема 18 открыта по команде преподавателя. Тема 19 «Aritmetická posloupnost» написана (обе линии, лекция и ДЗ), но на сайте **не открыта**. Следующие темы открываются только по команде преподавателя.

**Синхронизация с папкой курса на компьютере:** `python3 sync_pec.py /путь/к/PEC` (план) и `… --apply` (выполнить). Старые папки уходят в `_archiv/` с датой, старая папка темы с тем же номером (например, `01_…`) тоже уходит в архив, `gen.py` получает `"upto": 18`, стиль кладётся как `_Styl/pec2.sty` рядом с вашим `pec.sty`. Книги `Kurz_*.tex` не меняются: они собраны с `pec.sty`.

Папка живёт только в рабочей ветке и в `main` не вливается: на сайт попадают только студенческие PDF и данные открытых тем.

Структура повторяет папку курса `PEC/`, поэтому файлы можно перенести туда как есть:

```
drafts/
  _Styl/pec2.sty                        стиль v2 (реконструкция, совместима с _Web/gen.py)
  sync_pec.py                           перенос тем 1–2 и 13–18 в папку курса PEC (upto → 18)
  build.sh                              сборка: учительская + студенческая версия
  _archiv/lekce_01_CVUT_web_2026-12-19.pdf   прежняя лекция 1 ČVUT с сайта (до замены)
  _archiv/lekce_02_CVUT_web_2026-12-19.pdf   прежняя лекция 2 ČVUT с сайта (до замены)
  01_Mnozina_Podmnozina/
     Lekce_01_Mnozina_Podmnozina_CVUT / _VSE, DU_01_Mnozina_Podmnozina_CVUT / _VSE
     check_01.py                        проверка лекций и ДЗ (Python + sympy), вкл. единственность верного варианта
  02_Mocnina_Odmocnina/
     Lekce_02_Mocnina_Odmocnina_CVUT / _VSE, DU_02_Mocnina_Odmocnina_CVUT / _VSE
     check_02.py                        проверка лекций и ДЗ (sympy), вкл. единственность верного варианта
  13_Logaritmicke_rovnice_a_nerovnice/
     Lekce_13_..._CVUT.tex / .pdf / _student.pdf    135 минут
     Lekce_13_..._VSE.tex  / .pdf / _student.pdf    90 минут
     check_13.py, plug_13.py            проверка всех ответов (sympy)
  14_Goniometricke_funkce/
     Lekce_14_Goniometricke_funkce_CVUT.tex / .pdf / _student.pdf   135 минут
     Lekce_14_Goniometricke_funkce_VSE.tex  / .pdf / _student.pdf   90 минут
     check_14.py                        проверка всех ответов (sympy)
  15_Goniometricke_rovnice_a_nerovnice/
     Lekce_15_…_CVUT / _VSE (.tex, .pdf, _student.pdf), DU_15_…_CVUT / _VSE
     check_15.py                        проверка лекций и ДЗ (sympy + численно)
  16_Komplexni_cisla/
     Lekce_16_Komplexni_cisla_CVUT / _VSE, DU_16_Komplexni_cisla_CVUT / _VSE
     check_16.py                        проверка лекций и ДЗ (sympy)
  17_Goniometricky_tvar_komplexniho_cisla/       дополнительная тема (нужна для FEL)
     Lekce_17_Goniometricky_tvar_komplexniho_cisla_CVUT / _VSE, DU_17_…_CVUT / _VSE
     check_17.py                        проверка лекций и ДЗ (sympy), вкл. единственность верного варианта
  _pro_lekci_17/
     Euler_vyhled_CVUT.tex              заготовка $e^{i\pi}+1=0$ — уже вставлена в лекцию 17 ČVUT (výhled)
     check_euler.py                     проверка заготовки (15 из 15)
  18_Posloupnosti/
     Lekce_18_Posloupnosti_CVUT / _VSE, DU_18_Posloupnosti_CVUT / _VSE
     check_18.py                        проверка лекций и ДЗ (sympy), вкл. единственность верного варианта
  19_Aritmeticka_posloupnost/             НЕ открыта на сайте
     Lekce_19_Aritmeticka_posloupnost_CVUT / _VSE, DU_19_Aritmeticka_posloupnost_CVUT / _VSE
     check_19.py                        проверка лекций и ДЗ (sympy), ключи и варианты из .tex, реальные задачи сверяются с банком
```

## Что в лекциях

| | ČVUT (135 мин) | VŠE (90 мин) |
|---|---|---|
| **1** Množina. Podmnožina | 13 с.: анкета «ČVUT или VŠE?» (диаграмма Венна); цепочка M1–M8 с доказательствами (множество и запись; podmnožina; $2^n$ подмножеств; ∪ ∩ ∖ и дополнение; де Морган; числовые множества, $\sqrt2\notin\mathbb Q$, интервалы; $|A\cup B|$; три множества); словарь «alespoň / nejvýše / právě»; пауза «поисковик AND/OR/NOT»; Najdi chybu; úlohy 1–16 (vlastní) + 17–20 реальные (FEL vzor 01 ú. 13; FIT 2015 v1 př. 14; FIT 2026 př. 4; VŠB FAST v1 ú. 2); výhled «отель Гильберта» | 9 с.: те же M1–M8 короче (без доказательства $\sqrt2\notin\mathbb Q$), упор на словесные задачи; úlohy 1–10 (vlastní) + 11–12 реальные (VŠE vzor A ú. 9; VŠE FMV př. 14). ДЗ: ČVUT D — FIT 2015 v2, v3; VŠB FAST v2 ú. 1, 2; ČZU PEF 2017 ú. 9; VŠE D — ČZU PEF, VŠB FAST v1 ú. 1, 2, VŠE vzor B ú. 10 и D5–D6 в формате VŠE |
| **2** Mocnina. Odmocnina | 12 с.: «лист бумаги до Луны» ($2^{42}$); цепочка E1–E10 с доказательствами (определение; правила; знак $(-a)^n$; формулы сокращённого умножения вкл. кубы; нулевой и отрицательный показатель; корень $n$-й степени; $\sqrt{a^2}=|a|$; правила корней; $a^{m/n}$; избавление от корня в знаменателе); пауза «биты и байты»; Najdi chybu; тактика; úlohy 1–16 (vlastní) + 17–20 реальные (FEL vzor 01 ú. 9; VUT FEKT 2024 v01 ú. 1; VUT FSI 2014 z. 4 ú. 2; FIT 2024 př. 3); výhled «вавилонский корень» (YBC 7289) | 9 с.: те же E1–E10 короче, упор на отрицательные и дробные показатели; úlohy 1–10 (vlastní) + 11–12 реальные (VŠE vzor B ú. 1; ČZU PEF př. 19). ДЗ: ČVUT D — FBMI př. 1, 7; VUT FEKT 2022 ú. 4; VUT FSI 2014 z. 5, 10; VŠB FAST v1 ú. 7; VŠE D — ČZU PEF 2017 ú. 16, VŠB FAST v2 ú. 7, FBMI př. 3, VUT FSI z. 10 и D5–D6 в формате VŠE |
| **13** Logaritmické rovnice a nerovnice | 11 с.: Ötzi и радиоуглерод, 3 блока (уравнения; частное, замена, логарифмирование; неравенства), pH-пауза, Najdi chybu, тактика, úlohy 1–16 (vlastní) + 17–20 реальные (FS 2026, FIT 2020, FIT 2023, MÚVS 2025/26) | 7 с.: правило 72, уравнения, неравенства и замена, «kolik let?», úlohy 1–10 (vlastní) + 11–12 реальные (VŠE vzor B, FMV) |
| **14** Goniometrické funkce | 15 с.: **все формулы выводятся** из определения D (точка на единичной окружности), теоремы Пифагора и симметрий окружности — цепочка \V1–\V20 с доказательствами и картой выводов; таблица значений тоже выводится; один ключевой вывод $\cos(x-y)$ даёт формулы сложения и двойного угла. Долгота дня в Праге, пауза «камертон», история слова «синус», úlohy 1–16 (vlastní) + 17–20 реальные (FIT 2026, 2025, 2018; FEL vzor 01) | 10 с.: та же идея без формул сложения — D, \V1–\V10 с доказательствами и картой; сезонные продажи, úlohy 1–10 (vlastní) + 11–12 реальные (VŠE vzor B, úlohy 3 и 6) |
| **15** Goniometrické rovnice a nerovnice | 11 с.: «когда день длится 12 часов», \V21–\V24 выводятся из окружности и формул лекции 14; замена, разложение, \V19/\V20, однородные уравнения; неравенства по дуге; пауза «стрелки часов»; úlohy 1–16 (vlastní) + 17–20 реальные (FEL vzor 01, VUT FEKT 2024, FJFI v2, FS 2026) | 7 с.: «когда продажи 60 тысяч», \V11–\V13, число и сумма решений на промежутке, замена и разложение, неравенства; úlohy 1–10 (vlastní) + 11–12 реальные (VŠE FMV, PEF ČZU) |
| **16** Komplexní čísla | 12 с.: Бомбелли и $x^3=15x+4$; определение D и цепочка K1–K10 с доказательствами (действия, степени $i$, сопряжённое и деление, модуль, квадратные уравнения, Виет); пауза «импеданс»; уравнения с $z$ и $\overline z$; úlohy 1–16 (vlastní) + 17–20 реальные (FEL vzor 01, FJFI v1, MÚVS 2025/26, FS 2026) | 7 с.: задача Кардано $x^2-10x+40=0$; D, K1–K7; úlohy 1–10 (vlastní) + 11–12 реальные (PEF ČZU 2017/18, VUT FSI 2014) |
| **17** Goniometrický tvar komplexního čísla. Moivreova věta | 12 с.: $(1+i)^{20}$ по спирали «поворот + растяжение»; цепочка K11–K15 с доказательствами (goniometrický tvar из D лекции 14; произведение — из \V16, \V17; частное и $\overline z$; Муавр по индукции, при $n=2$ даёт \V19, \V20; корни $z^n=w$ — правильный $n$-угольник); пауза «поворот спрайта»; Najdi chybu; úlohy 1–16 (vlastní) + 17–20 реальные (VUT FSI 2014 z. 2, 4, 6; VUT FAST 130); výhled $e^{i\pi}+1=0$ с доказательством через Муавра | 8 с.: $(1+i)^8$ по рисунку; K8–K11 (K9 без формул сложения — проверка на примере и рисунок); úlohy 1–10 (vlastní) + 11–12 реальные (VUT FSI 2014 z. 2, 4) |
| **18** Posloupnosti | 13 с.: «сколько спичек» ($3n+1$); новая цепочка P1–P7 (последовательность — функция на $\mathbb N$; рекуррентное задание; монотонность через $a_{n+1}-a_n$ и отношение; ограниченность; $s_n$ и $a_n=s_n-s_{n-1}$; приём Гаусса; суммы чётных и нечётных); «какой по счёту член» и «сколько членов»; пауза «Ханойская башня»; Najdi chybu; úlohy 1–16 (vlastní) + 17–20 реальные (FEL vzor 01 ú. 7; VUT FSI 2014 z. 1, 8, 4); výhled «Фибоначчи и золотое сечение» | 10 с.: те же P1–P7 короче; úlohy 1–10 (vlastní) + 11–12 реальные (VUT FSI 2014 z. 1, 8). ДЗ обеих линий: часть D — VUT FSI 2014 z. 9, 8, 6; у VŠE ещё D4–D6 в формате теста VŠE |
| **19** Aritmetická posloupnost | 13 с.: «номер Олимпиады»; цепочка продолжается P8–P12 (определение и $d$; $a_n=a_1+(n-1)d$ и $a_r=a_s+(r-s)d$; симметричные пары и среднее соседей; сумма; $s_n=\alpha n^2+\beta n$); «вставить числа»; «член или сумма»; пауза «магический квадрат»; Najdi chybu; úlohy 1–14 (vlastní) + 15–22 реальные (VUT FSI 2014, FEL vzor 01, FJFI v1, VUT FEKT 2022 a 2024, FBMI, FS 2026, FIT 2025); výhled «простые числа в ряд» | 10 с.: P8–P11 без P12, больше словесных задач; úlohy 1–10 (vlastní) + 11–13 реальные (VŠE FMV, PEF ČZU, VŠCHT). ДЗ ČVUT: D1–D8 реальные; ДЗ VŠE: D1–D3 реальные (PEF ČZU, MÚVS, VUT FSI), D4–D6 vlastní в формате VŠE |

В каждой лекции: Opakování прошлой темы, Objevné úlohy, Řešené příklady с вопросом «Почему?», Teď ty, Pozor, Najdi chybu, тактика, Shrnutí (карточка для сайта), Zkontroluj se, Slovníček (словарик для сайта), Klíč. В учительской версии дополнительно план урока по минутам и ключ к тестовым úlohám с коротким решением.

Для VŠE по теме 14 в банке всего две задачи кафедры (vzor B, úlohy 3 и 6) — обе в лекции; остальные задачи собственные и помечены «(vlastní úloha)».

## Перенос в папку курса

1. Скопировать папки `13_…` и `14_…` в `PEC/` (если там есть старые версии — сначала в `_archiv/` с датой).
2. В `Kurz_CVUT.tex` и `Kurz_VSE.tex` раскомментировать или добавить:
   ```
   \input{13_Logaritmicke_rovnice_a_nerovnice/Lekce_13_Logaritmicke_rovnice_a_nerovnice_CVUT}
   \input{14_Goniometricke_funkce/Lekce_14_Goniometricke_funkce_CVUT}
   ```
   (для VŠE — с суффиксом `_VSE`).
3. Запись в журнал README: «2026-11-29 — темы 13 и 14 (обе линии) написаны заново в вёрстке v2, ответы проверены `check_13.py`, `plug_13.py`, `check_14.py`. ДЗ к темам 13–14 ещё не написаны. На сайте не открыты».
4. Открыть темы на сайте — только по команде преподавателя (`"upto"` в `_Web/gen.py`).

## Стиль `pec2.sty`

Исходного `_Styl/pec.sty` в репозитории нет, поэтому стиль собран заново (файл назван `pec2.sty`, чтобы не затереть ваш `pec.sty`) по PDF лекции 12: цвета, рамки со «вкладками», шапка, шрифты Inter и Liberation Serif. Имена команд совпадают с теми, что читает `_Web/gen.py`:

| Что | Как в `.tex` | Кто читает |
|---|---|---|
| Карточка «Формулы» | `\begin{tabbox}[pecblue]{SHRNUTÍ NA JEDNÉ KARTĚ}` + две `minipage` | `cards.py: card_for` |
| Словарик | `\section{Slovníček}` + таблица `\toprule … \midrule … \bottomrule`, пары `cz & ru` | `cards.py: glossary_for` |
| Задачи | `\begin{uloha}{Úloha N: …}`, варианты `\opts{A}{B}{C}{D}{E}`, `\optsT`, `\optsL`, `\optsF`, `tvrzeni` | `keys.py` (для ДЗ) |
| Версия | `\pecnastav{CVUT\|VSE}{NN}` и затем `\pecnovyvzhled` | — |
| Формула с выводом | `\begin{vzorec}{V2}{z D a Pythagorovy věty}` … `\end{vzorec}`, затем `\begin{dukaz}` … `\end{dukaz}`; ссылка `\V{2}`, знак «равно по формуле» `\rovnaV{2}` | — |
| Студенческая версия | `\def\pecstudent{}` — блоки `ucitel` (план урока, ключ úloh) не печатаются | `gen.py: collect` берёт `*_student.pdf` |

Новые лекции подключают `../_Styl/pec2`. Если захотите перевести их на ваш `pec.sty`, проверьте окружения `priklad`, `tedty`, `objevna`, `vzorec`, `dukaz`, `ucitel` и команды `\peczahlavi`, `\pecduzahlavi`, `\cast` — их может не быть в оригинале.

## Сборка

Нужен XeLaTeX (TeX Live: `texlive-xetex`, `texlive-latex-extra`, `texlive-lang-cyrillic`, `texlive-pictures`) и шрифты Inter и Liberation.

```bash
cd drafts
./build.sh 13_Logaritmicke_rovnice_a_nerovnice/Lekce_13_Logaritmicke_rovnice_a_nerovnice_CVUT.tex
```

## Проверка ответов

```bash
pip install sympy
python3 drafts/01_Mnozina_Podmnozina/check_01.py                  # 119 из 119 (лекции и ДЗ)
python3 drafts/02_Mocnina_Odmocnina/check_02.py                   # 170 из 170 (лекции и ДЗ)
python3 drafts/13_Logaritmicke_rovnice_a_nerovnice/check_13.py   # 70 из 70
python3 drafts/13_Logaritmicke_rovnice_a_nerovnice/plug_13.py    # 48 из 48
python3 drafts/13_Logaritmicke_rovnice_a_nerovnice/check_du13.py # 76 из 76 (несколько минут)
python3 drafts/14_Goniometricke_funkce/check_14.py               # 185 из 185 (вкл. каждую формулу цепочки выводов)
python3 drafts/14_Goniometricke_funkce/check_du14.py             # 81 из 81
python3 drafts/15_Goniometricke_rovnice_a_nerovnice/check_15.py  # 211 из 211 (лекции и ДЗ; несколько минут)
python3 drafts/16_Komplexni_cisla/check_16.py                    # 196 из 196 (лекции и ДЗ)
python3 drafts/17_Goniometricky_tvar_komplexniho_cisla/check_17.py  # 364 из 364 (лекции и ДЗ)
python3 drafts/18_Posloupnosti/check_18.py                        # 363 из 363 (лекции и ДЗ)
python3 drafts/19_Aritmeticka_posloupnost/check_19.py            # 350 из 350 (лекции и ДЗ; нужна ветка origin/main для сверки с банком)
```
