#!/bin/bash
# Сборка лекции: учительская версия + студенческая (×2 каждая), как в CLAUDE_CODE.md.
# Использование: ./build.sh 13_Logaritmicke_rovnice_a_nerovnice/Lekce_13_..._CVUT.tex [...]
set -e
for f in "$@"; do
  d=$(dirname "$f"); X=$(basename "$f" .tex)
  ( cd "$d"
    for i in 1 2; do xelatex -interaction=nonstopmode -halt-on-error "$X.tex" > /dev/null; done
    for i in 1 2; do xelatex -interaction=nonstopmode -halt-on-error -jobname="${X}_student" "\def\pecstudent{}\input{$X.tex}" > /dev/null; done
    rm -f "$X".{aux,log,out} "${X}_student".{aux,log,out}
    echo "$d/$X.pdf ($(pdfinfo "$X.pdf" | awk '/Pages/{print $2}') s.), ${X}_student.pdf ($(pdfinfo "${X}_student.pdf" | awk '/Pages/{print $2}') s.)" )
done
