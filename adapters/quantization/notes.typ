#set document(title: "Теория квантования · шесть глав")
#set text(lang: "ru", font: "Libertinus Serif", size: 12pt, fill: rgb("#192d42"))
#set page(paper: "a4", margin: (x: 23mm, y: 23mm), numbering: "1 / 1",
  header: [#text(9pt, weight: "bold", fill: rgb("#167764"))[ТЕОРИЯ КВАНТОВАНИЯ] #h(1fr) #text(9pt)[Конспект к фобиям]])
#set par(leading: 0.68em)
#set heading(numbering: "I.")
#show heading.where(level: 1): set text(size: 23pt)
#show heading.where(level: 2): set heading(numbering: none)
#show heading.where(level: 2): set text(size: 15pt, fill: rgb("#167764"))
#show quote: it => block(fill: rgb("#edf6f4"), inset: 11pt, radius: 4pt, width: 100%, it.body)

#include "quantum-states/notes.typ"
#pagebreak()
#include "representations/notes.typ"
#pagebreak()
#include "oscillator/notes.typ"
#pagebreak()
#include "ladder-operators/notes.typ"
#pagebreak()
#include "uncertainty/notes.typ"
#pagebreak()
#include "relativistic-energy/notes.typ"
