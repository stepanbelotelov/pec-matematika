<!--
ЧЕРНОВИК СОДЕРЖАНИЯ · Lekce 13 · LINIE VŠE
Структура повторяет Lekce 12 VŠE (PDF, 7 страниц, 90 минут). Текст переносится в исходный шаблон 1:1.
Метки [БЛОК: …] — элементы шаблона. Ответы проверены: drafts/lekce-13/check_13.py, plug_13.py.
-->

# Lekce 13 Logaritmické rovnice a nerovnice

**TÉMA 13 z 35 · PROSINEC · LINIE VŠE · 90 MINUT**

Подзаголовок: Уравнения и неравенства с логарифмом, условия и проверка корней, «через сколько лет?» одной формулой

---

## [БЛОК: ДЛЯ НАЧАЛА] ПРАВИЛО 72

[РИСУНОК справа: столбики «за сколько лет вклад удвоится» при 2, 4, 6, 8 % — точное значение и оценка 72/p: 35,0 / 36; 17,7 / 18; 11,9 / 12; 9,0 / 9. Подпись: «правило 72 ошибается меньше чем на полгода».]

Банкиры считают в уме: **вклад удвоится примерно за $72:p$ лет**, где $p$ — процент годовых. Откуда это и насколько точно?

Вопросы к группе (сначала угадайте):

1) Вклад под 4 % годовых. Через сколько лет он удвоится?
A) 8 лет  B) 18 лет  C) 25 лет  D) 50 лет
2) Кредитная карта, 24 % годовых, долг не гасим. Через сколько лет он вырастет вдвое?

**Разбор.** 1) $1{,}04^n=2$ ⇒ $n=\dfrac{\log2}{\log1{,}04}\approx17{,}7$ — 18 лет (B); правило 72 даёт $72:4=18$. 2) $72:24=3$ года; точно $\frac{\log2}{\log1{,}24}\approx3{,}2$.

**Вывод.** «Через сколько лет?» — это уравнение с неизвестным в показателе, его решает логарифм. Сегодня — уравнения и неравенства, где неизвестное **под** логарифмом: главное в них — условия и проверка.

## [БЛОК: ЗАЧЕМ ЭТО НУЖНО НА ЭКЗАМЕНЕ VŠE]

1. В пробном тесте B кафедры математики VŠE — логарифмическое уравнение (úloha 4): это úloha 11 этого листа.
2. Во vzorovém testu FMV (příklad 7, 150 bodů) — квадратное неравенство относительно $\log_3x$: úloha 12.
3. Финансы: «через сколько лет» — $n=\dfrac{\log k}{\log(1+i)}$. Справочник формул кафедры на экзамене есть, но условия и проверку корней он за вас не сделает.

## [БЛОК: OPAKOVÁNÍ LEKCE 12] (4 минуты, по памяти)

a) $\log_264$  b) $\log0{,}001$  c) $\log_63+\log_612$  d) definiční obor $\ln(3-x)$
e) Za kolik celých let se vklad zdvojnásobí při 5 % ročně?

**Как работать с листом.** Objevná úloha — решаем до теории. Řešený příklad — читаем и отвечаем на вопрос *Почему?* Teď ty — задача-близнец сразу после примера, ответы в конце. Najdi chybu — ищем ошибку в чужом решении. Úlohy — формат теста.

---

## 1. Blok I Logaritmické rovnice

### [Objevná úloha A] Zpátky k definici (решите ДО теории)

Najděte $x$: a) $\log_2x=4$; b) $\log x=3$; c) $\log_3(x+1)=2$.
d) Kolik řešení má rovnice $\log(x^2)=2$? A rovnice $2\log x=2$?

**Метод.** Для $a>0$, $a\ne1$: $\log_a f=c \iff f=a^c$; $\log_a f=\log_a g \iff f=g$ ($f>0$).
**Порядок:** 1) **podmínky** — каждый аргумент $>0$ (выписать до преобразований); 2) решить; 3) **zkouška** — проверить корни по условиям. Свойства $\log f+\log g=\log(fg)$ расширяют область — отсюда «лишние корни».

### [Řešený příklad 1] rovnice

a) $\log_2(x-1)=3$: $x-1=8$, $x=9$.
b) $\log(x+3)+\log x=1$. Podmínky: $x>0$. $\log\big(x(x+3)\big)=1$ ⇒ $x^2+3x-10=0$ ⇒ $x=2$ nebo $x=-5$ ✗. **K = {2}.**
c) $\log_3(2x-1)=\log_3(x+4)$: $2x-1=x+4$, $x=5$; $2\cdot5-1>0$ ✓.

**Почему?** почему в b) корень $x=-5$ не подходит, хотя $(-5)\cdot(-2)=10$?

### [Teď ty 1] (сразу после примера; ответ — на с. 7)

Vyřešte: a) $\log_5(3x-1)=2$; b) $\log_4(x+2)-\log_4(x-1)=1$; c) $\log_2(x^2-x)=1$; d) $\log x+\log(x-3)=1$.

### [БЛОК: ВНИМАНИЕ] ЧЕТЫРЕ ЛОВУШКИ

- Условия — **до** преобразований: после $\log f+\log g=\log(fg)$ их не видно.
- $2\log x$ существует только при $x>0$, а $\log x^2$ — при любом $x\ne0$.
- $\dfrac{\log f}{\log g}\ne\log\dfrac fg$.
- Основание меньше 1 меняет знак неравенства: $\log_{1/2}x>\log_{1/2}3 \iff 0<x<3$.

## Matematická pauza

### [БЛОК] ЛИМОН, ВОДА И ОКЕАН: ШКАЛА pH

[РИСУНОК справа: шкала pH 0–14: лимонный сок ≈ 2, кофе ≈ 5, вода 7, морская вода ≈ 8,1, мыло ≈ 10. Подпись: «−1 по шкале = ×10».]

Кислотность измеряют числом $\mathrm{pH}=-\log[\mathrm H^+]$ — это логарифм концентрации ионов водорода. У воды pH 7, у лимонного сока около 2. С начала промышленной эпохи pH океана снизился примерно с 8,2 до 8,1.
Вопросы классу (вдвоём, 3 минуты): 1) Во сколько раз ионов водорода в лимонном соке больше, чем в воде? 2) pH упал на 0,1 — на сколько процентов выросла кислотность? ($10^{0{,}1}\approx1{,}26$)

---

## 2. Blok II Nerovnice a substituce

**Правило.** $a>1$: $\log_a f>\log_a g \iff f>g>0$. $0<a<1$: $\log_a f>\log_a g \iff 0<f<g$. Число записываем как логарифм: $3=\log_28$. Повторяется $\log x$ — замена $t=\log x$.

### [Řešený příklad 2] nerovnice

a) $\log_2(x-1)<3$: $0<x-1<8$ ⇒ $x\in(1;9)$.
b) $\log_{1/3}(x-1)\ge-2$: основание $<1$, знак меняется: $0<x-1\le\left(\frac13\right)^{-2}=9$ ⇒ $x\in(1;10\rangle$.

**Почему?** почему в b) нужно писать $0<x-1$, а не только $x-1\le9$?

### [Řešený příklad 3] substituce

a) $\log^2x-2\log x-3=0$. Podmínky: $x>0$. $t=\log x$: $t^2-2t-3=0$, $t=3$ nebo $t=-1$ ⇒ $x=1000$, $x=\frac1{10}$.
b) $\log^2x-2\log x-3\ge0$: $t\le-1$ nebo $t\ge3$ ⇒ $x\in\left(0;\frac1{10}\right\rangle\cup\langle1000;\infty)$.

**Почему?** почему в b) левый конец промежутка — $0$, а не $-\infty$?

### [Teď ty 2]

a) $\log_3(x+2)>2$; b) $\log_{1/2}(x-3)>-2$; c) $\log^2x-3\log x+2=0$; d) $\log_2^2x-\log_2x-2>0$.

---

## 3. Blok III Kolik let? Logaritmus ve financích

$(1+i)^n=k$ ⇒ $n=\dfrac{\log k}{\log(1+i)}$. Результат — не всегда целое число лет: ответ «через сколько **целых** лет» — округляем **вверх**.

### [Řešený příklad 4] kdy vklad přesáhne 150 000 Kč?

Vklad 100 000 Kč, úrok 3 % ročně. $100\,000\cdot1{,}03^n\ge150\,000$ ⇒ $1{,}03^n\ge1{,}5$ ⇒ $n\ge\dfrac{\log1{,}5}{\log1{,}03}\approx13{,}7$ ⇒ **14 let**.

**Почему?** почему знак неравенства не меняется, когда делим на $\log1{,}03$? А что было бы при делении на $\log0{,}97$?

### [Teď ty 3]

a) Za kolik let ztratí peníze polovinu kupní síly při inflaci 5 % ročně? (Hledáme $n$: $1{,}05^n\ge2$.)
b) Investice roste o 8 % ročně. Za kolik celých let se ztrojnásobí? ($\log3\approx0{,}477$, $\log1{,}08\approx0{,}0334$)

### [БЛОК: NAJDI CHYBU] (у каждого — одна ошибка; найдите и исправьте)

**Petr:** «$\log_2x+\log_2(x-3)=2$ ⇒ $x(x-3)=4$ ⇒ $x=4$ nebo $x=-1$.»
**Jana:** «$\log_{1/2}(x-1)>1$ ⇒ $x-1>\frac12$ ⇒ $x>\frac32$.»
**Lukáš:** «$2\log x=\log9$ ⇒ $\log x^2=\log9$ ⇒ $x=\pm3$.»

### [БЛОК: ★ ТАКТИКА ТЕСТА] ЛОГАРИФМИЧЕСКОЕ УРАВНЕНИЕ ЗА 2 МИНУТЫ

1. Условия: аргументы $>0$. 2. Один логарифм с каждой стороны (свойства). 3. $\log x$ повторяется — замена $t$. 4. Неравенство: основание $<1$ — знак меняется. 5. Проверка корней — вариант «s cizím kořenem» почти всегда есть среди ответов. Не уверены — подставьте варианты в условия: это быстрее, чем решать.

---

## 4. Úlohy

**Úloha 1** — Definice
Řešením rovnice $\log_2(x-3)=4$ je
A) 7  B) 19  C) 11  D) 16  E) jiná odpověď

**Úloha 2** — Součet logaritmů
Řešením rovnice $\log_3x+\log_3(x-8)=2$ je
A) 9 a −1  B) 9  C) −1  D) 10  E) rovnice nemá řešení

**Úloha 3** — Rozdíl logaritmů
Řešením rovnice $\log_2(x+7)-\log_2x=3$ je
A) 1  B) 7  C) $\frac18$  D) 3  E) jiná odpověď

**Úloha 4** — Dvojnásobek logaritmu
Množina řešení rovnice $2\log x=\log(2x+3)$ je
A) {−1; 3}  B) {−1}  C) {3}  D) {1}  E) ∅

**Úloha 5** — Rovnost logaritmů
Řešením rovnice $\log(x+1)=\log(3x-5)$ je
A) 2  B) 3  C) −1  D) 6  E) rovnice nemá řešení

**Úloha 6** — Nerovnice
Množina řešení nerovnice $\log_2(x+3)>3$ je
A) $(5;\infty)$  B) $(-3;5)$  C) $(-3;\infty)$  D) $(8;\infty)$  E) jiná odpověď

**Úloha 7** — Základ menší než 1
Množina řešení nerovnice $\log_{1/3}(x-1)\ge-2$ je
A) $\langle10;\infty)$  B) $(1;10\rangle$  C) $(-\infty;10\rangle$  D) $(1;9\rangle$  E) jiná odpověď

**Úloha 8** — Substituce
Součin všech řešení rovnice $\log_2^2x-5\log_2x+6=0$ je
A) 5  B) 6  C) 12  D) 32  E) 64

**Úloha 9** — Kvadratická nerovnice v logaritmu
Množina řešení nerovnice $\log_3^2x-\log_3x-2<0$ je
A) $(-1;2)$  B) $\left(\frac13;9\right)$  C) $(0;9)$  D) $(3;9)$  E) jiná odpověď

**Úloha 10** — Kolik let?
Vklad se úročí 4 % ročně. Za kolik celých let se poprvé zdvojnásobí?
A) 16  B) 17  C) 18  D) 25  E) 50

### Úlohy z reálných přijímacích testů VŠE

(Условия — дословно из пробных тестов кафедры математики VŠE.)

**Úloha 11** — VŠE, vzor přijímacích zkoušek B (úloha 4)
Všechna řešení rovnice $\log_3(x+2)-\log_3(x+1)=1$ leží v intervalu
a) $\langle-1;1\rangle$  b) $(1;\infty)$  c) $(-\infty;-1)$  d) rovnice nemá řešení  e) jiná odpověď

**Úloha 12** — VŠE, vzorový test z matematiky – FMV (příklad 7, 150 bodů)
Množina všech reálných čísel, pro která platí $\log_3^2x+\log_3x-2\ge0$, je rovna množině
a) $\left(0,\frac19\right\rangle\cup\langle3,\infty)$  b) $\left(\frac19,3\right)$  c) $\left(-\infty,\frac19\right\rangle\cup\langle3,\infty)$  d) $\langle3,\infty)$  e) jiná odpověď

Zdroje: VŠE — vzory přijímacích zkoušek A, B a vzorový test FMV (vse.cz). Pravidlo 72: L. Pacioli, Summa de arithmetica (1494).

---

## 5. Shrnutí

### [БЛОК: ВСЯ ТЕМА НА ОДНОЙ КАРТОЧКЕ] (← для сайта: карточка «Формулы»)

- $\log_a f=c \iff f=a^c$; $\log_a f=\log_a g \iff f=g>0$
- Сначала **условия**, в конце **проверка**
- $\log f+\log g=\log(fg)$ — только при $f,g>0$; $2\log x$ — только при $x>0$
- $t=\log x$ — квадратное уравнение по $t$
- $a>1$: знак сохраняется; $0<a<1$: знак меняется
- «Через сколько лет»: $n=\dfrac{\log k}{\log(1+i)}$, округляем вверх

### [БЛОК: ZKONTROLUJ SE] Я УМЕЮ…

□ решать $\log_a f=c$, $\log f=\log g$ — пример 1 → úlohy 1, 5
□ собирать сумму/разность и отсеивать лишние корни — пример 1 → úlohy 2–4, 11
□ решать неравенства — пример 2 → úlohy 6, 7
□ применять замену $t=\log x$ — пример 3 → úlohy 8, 9, 12
□ считать «через сколько лет» — пример 4 → úloha 10

Domácí úkol k tématu 13 dostanete na samostatném listu. Příště: téma 14 „Goniometrické funkce“.

### [БЛОК: SLOVNÍČEK] (← для сайта: словарик темы)

| Česky | По-русски |
|---|---|
| logaritmická rovnice / nerovnice | логарифмическое уравнение / неравенство |
| podmínky | условия (область допустимых значений) |
| zkouška | проверка |
| cizí kořen | посторонний корень |
| substituce | замена переменной |
| množina řešení | множество решений |
| úroková míra | процентная ставка |
| zdvojnásobit se / ztrojnásobit se | удвоиться / утроиться |
| kupní síla | покупательная способность |
| jiná odpověď | другой ответ |

---

## Klíč pro samokontrolu

Ответы только к заданиям для самопроверки. Ответы к úlohám 1–12 разбираем на занятии.

**Opakování** a) 6; b) −3; c) $\log_636=2$; d) $(-\infty;3)$; e) $n=\frac{\log2}{\log1{,}05}\approx14{,}2$ ⇒ 15 let.
**Objevná A** a) 16; b) 1000; c) 8; d) $\log(x^2)=2$: $x=\pm10$ — два решения; $2\log x=2$: только $x=10$.
**Teď ty 1** a) $\frac{26}3$; b) 2; c) 2 a −1 (оба подходят: $x^2-x=2>0$); d) 5 ($-2$ ✗).
**Matematická pauza** 1) в $10^5=100\,000$ раз; 2) на 26 %.
**Teď ty 2** a) $(7;\infty)$; b) $(3;7)$; c) 10; 100; d) $\left(0;\frac12\right)\cup(4;\infty)$.
**Teď ty 3** a) $\frac{\log2}{\log1{,}05}\approx14{,}2$ ⇒ 15 let; b) $\frac{0{,}477}{0{,}0334}\approx14{,}3$ ⇒ 15 let.
**Najdi chybu** Petr: $x=-1$ не входит в условия ($x>3$): K = {4}. Jana: основание $<1$: $0<x-1<\frac12$, $x\in\left(1;\frac32\right)$. Lukáš: $2\log x$ требует $x>0$ ⇒ только $x=3$.

<!-- ДЛЯ ПРЕПОДАВАТЕЛЯ (не печатать): ключ úloh 1–12 — 1 B, 2 B, 3 A, 4 C, 5 B, 6 A, 7 B, 8 D, 9 B, 10 C, 11 a, 12 a. -->
