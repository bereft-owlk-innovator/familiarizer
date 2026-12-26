= Лестничные операторы
_По записям на с. 10–11 и 14–15. В формулах ниже шляпки у операторов опущены._

== Почему остаётся половина кванта
Положим $u=sqrt((m omega)/(2 ℏ))$, $v=1/sqrt(2m ℏ omega)$ и введём операторы уничтожения и рождения:
$ a=u x+i v p, quad a^dagger=u x-i v p. $
При умножении важен порядок. Из $[x,p]=x p-p x=i ℏ I$ следует
$ a^dagger a=u^2 x^2+v^2 p^2+i u v [x,p]=H/(ℏ omega)-1/2 I. $
Обратный порядок даёт прибавку вместо вычитания. Обозначим $N=a^dagger a$. Тогда $[a,a^dagger]=I$, а $H=ℏ omega(N+I/2)$.

== Как меняется номер уровня
Если $N | n chevron.r=n | n chevron.r$, то равенства $N a^dagger=a^dagger(N+I)$ и $N a=a(N-I)$ дают сдвиги на единицу. Длины образов следуют из скалярных произведений:
$ norm(a | n chevron.r)^2=chevron.l n | N | n chevron.r=n, quad norm(a^dagger | n chevron.r)^2=n+1. $
При стандартном выборе фаз получаем
$ a | n chevron.r=sqrt(n) | n-1 chevron.r quad (n>0), quad a^dagger | n chevron.r=sqrt(n+1) | n+1 chevron.r. $
#quote[Различайте $| 0 chevron.r$ и $0$. Вакуум имеет единичную норму и энергию $ℏ omega/2$. Результат действия $a | 0 chevron.r$ — нулевой вектор.]

== Состояние с заданной комплексной амплитудой
Ищем $a | alpha chevron.r=alpha | alpha chevron.r$. В разложении $| alpha chevron.r=sum_(n>=0) C_n | n chevron.r$ вклад слева при $| n chevron.r$ приходит с уровня $n+1$. Отсюда
$ sqrt(n+1) C_(n+1)=alpha C_n, quad C_n=C_0 alpha^n/sqrt(n!). $
При $s=abs(alpha)^2$ нормировка требует $1=abs(C_0)^2 sum_(n>=0) s^n/n! =abs(C_0)^2 e^s$. Выбирая положительное $C_0=e^(-s/2)$, получаем веса $P_n=e^(-s) s^n/n!$. Их среднее число квантов равно $s$.
