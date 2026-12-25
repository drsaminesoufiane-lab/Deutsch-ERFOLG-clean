"""Original vector illustrations for ÖSD B2 image-discussion practice."""
from pathlib import Path
from random import Random
out=Path('public/exam-center/b2/oesd-scenes')
out.mkdir(parents=True,exist_ok=True)
def rect(x,y,w,h,c,r=0):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>'
def circle(x,y,r,c):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def line(x,y,X,Y,c,w=5):return f'<path d="M{x} {y}L{X} {Y}" stroke="{c}" stroke-width="{w}" stroke-linecap="round" fill="none"/>'
def person(x,y,shirt,skin='#b97851',scale=1):
 return f'<g transform="translate({x} {y}) scale({scale})">'+circle(0,-52,13,skin)+rect(-15,-37,30,50,shirt,9)+line(-10,12,-16,52,'#34465c',9)+line(10,12,17,52,'#34465c',9)+line(-12,-27,-29,4,skin,8)+line(12,-27,30,-3,skin,8)+'</g>'
def plant(x,y):
 return rect(x-14,y,28,25,'#ad7651',4)+line(x,y,x,y-44,'#44835c',4)+circle(x-9,y-29,11,'#549970')+circle(x+9,y-39,12,'#397d56')
def wheel(x,y):return circle(x,y,22,'#33465b')+circle(x,y,16,'#d9e5e4')
def bicycle(x,y):
 return wheel(x,y)+wheel(x+72,y)+line(x,y,x+31,y-32,'#d35d42',4)+line(x+31,y-32,x+45,y,'#d35d42',4)+line(x+45,y,x,y,'#d35d42',4)+line(x+31,y-32,x+62,y-32,'#d35d42',4)+line(x+62,y-32,x+72,y,'#d35d42',4)+line(x+59,y-40,x+66,y-40,'#33465b',4)
def building(x,y,w,h,c):
 s=rect(x,y,w,h,c,3)
 for yy in range(y+15,y+h-15,29):
  for xx in range(x+12,x+w-13,26):s+=rect(xx,yy,15,18,'#b9dce6',2)
 return s
def table(x,y):return rect(x,y,110,9,'#a4744f',3)+rect(x+8,y+9,6,36,'#72523d')+rect(x+95,y+9,6,36,'#72523d')
def book(x,y):return rect(x,y,24,7,'#cf684d',2)+rect(x+2,y+7,24,5,'#f5e9c8',1)
scenes=[
 ('outdoor',lambda:building(24,62,120,160,'#c69c73')+building(150,82,95,140,'#a4aeb5')+rect(0,220,640,100,'#d5bf9f')+rect(280,147,285,12,'#a7734c')+rect(285,159,10,62,'#7c614d')+rect(550,159,10,62,'#7c614d')+rect(310,123,45,24,'#a98f76')+rect(372,118,48,29,'#b59c81')+person(273,208,'#5575a5')+person(484,212,'#b85d49')+plant(602,212)),
 ('inside',lambda:rect(0,205,640,115,'#d6c5ac')+rect(34,28,200,135,'#8aaebf',4)+rect(40,34,188,122,'#c5e3eb')+line(134,34,134,156,'#8aaebf')+table(285,180)+table(435,180)+person(307,175,'#497c86')+person(476,175,'#b35d4b')+plant(598,199)),
 ('inside',lambda:rect(0,204,640,116,'#c5b5a3')+rect(28,35,584,145,'#cad5d3')+rect(58,72,110,110,'#7b9ba3')+rect(185,72,110,110,'#7b9ba3')+rect(312,72,110,110,'#7b9ba3')+rect(439,72,110,110,'#7b9ba3')+table(227,204)+person(218,220,'#566ca7')+person(380,221,'#c47b45')+plant(596,201)),
 ('inside',lambda:rect(0,207,640,113,'#cdb695')+rect(38,45,560,124,'#425b76',5)+rect(50,55,536,101,'#86acc2')+table(175,203)+table(381,204)+person(196,209,'#a35c76')+person(434,209,'#437d88')+book(224,193)+book(460,192)),
 ('outdoor',lambda:rect(0,206,640,114,'#b9c6a0')+rect(40,154,560,55,'#8fa881',6)+plant(80,179)+plant(170,179)+plant(540,179)+person(310,213,'#a66445')+person(405,216,'#527f6d')+rect(340,203,35,22,'#98744f',4)),
 ('outdoor',lambda:building(25,65,105,148,'#9eacb9')+building(137,88,105,125,'#c6a685')+rect(0,213,640,107,'#c4c5c2')+rect(276,136,250,75,'#7198b7',12)+rect(287,145,225,29,'#bddce8',5)+wheel(316,211)+wheel(483,211)+person(575,210,'#a65e50')),
 ('inside',lambda:rect(0,210,640,110,'#c4b39e')+rect(35,42,570,138,'#d0b89c',5)+rect(52,58,145,95,'#7c9caa')+rect(246,58,145,95,'#a6b9a5')+rect(437,58,145,95,'#ab846d')+person(120,224,'#547f9a')+person(350,226,'#ac6653')+person(505,226,'#73884b')),
 ('outdoor',lambda:building(15,54,130,157,'#b5a08d')+building(153,73,120,138,'#a5b1b8')+rect(0,211,640,109,'#b8c1b4')+bicycle(292,231)+person(407,207,'#5c81ab')+plant(562,207)),
 ('inside',lambda:rect(0,205,640,115,'#c8b59e')+rect(30,32,580,145,'#8a9aa6')+rect(45,45,174,116,'#d6c8ab')+rect(232,45,174,116,'#c5d9de')+rect(420,45,174,116,'#c9ae96')+table(250,205)+book(285,192)+person(225,220,'#537a65')+person(408,222,'#8d6089')),
 ('inside',lambda:rect(0,205,640,115,'#c6b9a4')+rect(35,32,190,126,'#8eacbb',4)+rect(43,40,174,110,'#c5dfeb')+table(270,197)+table(425,197)+person(265,212,'#587aaf')+person(377,212,'#ad6650')+person(502,212,'#70905d')+book(301,185)+plant(591,198))
]
for i,(kind,draw) in enumerate(scenes,1):
 bg=rect(0,0,640,320,'#d8e8eb' if kind=='outdoor' else '#eee5d6')
 svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320" role="img">'+bg+draw()+'</svg>'
 (out/f'm{i:02}.svg').write_text(svg+'\n')
