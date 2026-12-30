import json
SKIN='#e0a87e'
def G(**k): d=dict(preset="GALIH",tas=None,polos=1); d.update(k); return d
K={"Andi":G(wajah="KEVIN",rambut="belah_tengah",warna_rambut="#111013",baju="#2f74d0",celana="#1c1d22",sepatu=SKIN,kaus_kaki=SKIN,kulit=SKIN,nyeker=1),
"Ucup":G(rambut="undercut",baju="#3f9a55",celana="#3b4a63",kulit="#c98e66"),
"Wati":dict(preset="LIA",rambut="ponytail",warna_rambut="#3a2a28",baju="#b8568a",dalaman="#f2d9c0",rok="#7a3f6a",kulit="#d9a37c",tas=None,polos=1),
"Darto":G(rambut="undercut",warna_rambut="#101012",baju="#f4f1ea",celana="#7a3b3b",rok="#7a3b3b",kulit="#b98460",sepatu="#17181c"),
"Rizky":G(wajah="KEVIN",rambut="belah_tengah",warna_rambut="#2a1d14",baju="#1c1d22",celana="#4a4f5c")}
C={'Andi':'#7cc4ff','Ucup':'#8fe08f','Bu Wati':'#ff9fd0','Pak Darto':'#ffd479','Rizky':'#d9b8ff','Narator':'#ffffff'}
ID={'Bu Wati':'Wati','Pak Darto':'Darto'}
S=[]
def A(n,x,z,arah=0,emo='netral',**k):
    d=dict(nama=n,x=x,z=z,arah=arah,emosi=emo,aksi='diam',**k)
    if n=='Ucup': d['lebar']=1.3
    if n=='Darto': d['topi']=1
    return d
def B(e,c,geser=None,zoom=.95):
    d=dict(tipe='bebas',e=e,c=c,zoom=zoom,fov=30)
    if geser: d['geser']=geser
    return d
def shot(dur,aktor,cam,lines=(),**kw):
    D=[]
    for ln in lines:
        mulai,who,text=ln[:3]; o=ln[3] if len(ln)>3 else {}
        w=text.split(); t=mulai
        for i in range(0,len(w),7):
            p=' '.join(w[i:i+7]); du=max(.9,len(p.split())/3.1+.3)
            D.append(dict(mulai=round(t,2),selesai=round(min(dur,t+du),2),nama=who,aktor=ID.get(who,who),teks=p,warna=C[who],**o)); t+=du
    for a,b in zip(D,D[1:]):
        if a['selesai']>b['mulai']:
            if a['selesai']-b['mulai']>.6: print('tumpang',len(S)+1,a['teks'],round(a['selesai']-b['mulai'],2))
            a['selesai']=b['mulai']
    S.append(dict(lokasi='gang',waktu='pagi',durasi=dur,aktor=aktor,kamera=cam,dialog=D,**kw))
def E(e,g=None): return dict(emo=e,**({'gaya':g} if g else {}))
PI=3.14159; L=-1.5708; R=1.5708
# 01
shot(7,[A('Wati',1.4,-2.5,-.6,bawa='sapu',gaya='pegang'),A('Ucup',-1.3,-7,.6),A('Rizky',.2,-9,0)],B([0,11,13],[0,.5,-6],geser=[0,-7.6,-3]),
 [(.3,'Narator',"Di sebuah gang kecil, hidup berjalan seperti biasa."),(3.4,'Narator',"Sampai suatu pagi… terjadi kehilangan yang mengguncang seluruh warga.")])
# 02 Andi keluar rumah (sisi kiri)
andi_teras=lambda **k:A('Andi',-2.0,1.2,R,**k)
shot(8,[A('Andi',-2.6,1.0,R,'senang',bawa='kopi',gaya='pegang',ke=[-1.6,1.3],waktu_gerak=[.3,2.4],arah_akhir=.9)],B([2.6,2.7,5.2],[-1.7,1.8,1.2]),
 [(4.2,'Andi',"Lho… sandal gue mana?",E('kaget','garuk'))])
# 03 pencarian
shot(8,[A('Andi',-1.6,1.6,.4,'takut',bawa=None,gaya='garuk')],B([.4,1.0,7.2],[-1.6,1.3,1.6],geser=[.3,.3,0]),
 [(2.6,'Andi',"Tadi gue taruh di sini. Masa jalan sendiri?",E('skeptis','bahu'))],)
# 04 Ucup lewat
duo=[A('Andi',-.8,.6,.55,'takut'),A('Ucup',1.0,.3,-.6,'netral',bawa='gorengan',gaya='makan')]
u=A('Ucup',1.1,-3.2,0,bawa='gorengan',gaya='makan',ke=[1.0,.3],waktu_gerak=[0,2.6],arah_akhir=-.7)
shot(12,[A('Andi',-.8,.6,.7,'takut'),u],B([0,2.9,9.6],[0,1.7,.2]),
 [(2.7,'Andi',"Cup, lihat sandal gue nggak?",E('takut','tunjuk')),(4.9,'Ucup',"Sandal yang mana?",E('netral')),(6.4,'Andi',"Ya sandal gue!",E('marah','bahu')),(7.9,'Ucup',"Ya mana gue tahu, sandal lo banyak.",E('skeptis','makan'))])
# 05 Rizky di warung
rz=A('Rizky',3.0,-3.0,-.5,bawa='hp',gaya='pegang')
shot(9,[rz,A('Andi',1.3,-2.4,1.9,'sedih')],B([-1.6,2.6,1.6],[2.4,1.8,-2.8]),
 [(1.2,'Rizky',"Eh, sandal Andi hilang?",E('kaget')),(3.2,'Andi',"Iya. Kenapa?",E('skeptis')),(5.2,'Rizky',"Wah, ini berita besar.",E('senang','rekam'))])
# 06 video pertama
shot(9,[A('Rizky',.3,1.6,PI,'senang',bawa='hp',gaya='rekam'),A('Andi',0,-.8,0,'marah',gaya='tunjuk')],B([1.1,2.9,6.2],[0,1.8,-.6]),
 [(.4,'Rizky',"Breaking news! Telah terjadi kehilangan sandal di Gang Melati!",E('senang')),(4,'Andi',"Apaan sih, Riz! Jangan direkam!",E('marah','tunjuk')),(6.2,'Rizky',"Korban belum bisa memberikan keterangan!",E('senang'))],layar='rec')
# 07 Bu Wati
shot(9,[A('Wati',3.0,-4.2,L,'netral',bawa='sapu',ke=[1.3,-2.8],waktu_gerak=[0,2.4],arah_akhir=-.4,gaya='pegang'),A('Andi',-.6,-2.0,1.8,'sedih')],B([.2,3,5.6],[.6,1.7,-3],geser=[0,-.2,-.6]),
 [(2.5,'Bu Wati',"Siapa yang kehilangan?",E('kaget','tunjuk')),(4.1,'Andi',"Sandal saya, Bu.",E('sedih','garuk')),(5.7,'Bu Wati',"Astaga! Sandal sekarang juga jadi sasaran pencurian?",E('kaget','jidat'))])
# 08 salah paham
shot(8,[A('Wati',1.3,-2.8,-.2,'takut',gaya='pinggang'),A('Ucup',-.5,-3.6,.6,'skeptis',bawa='gorengan',gaya='makan')],B([.9,2.6,3.4],[.8,1.8,-3.1]),
 [(.3,'Bu Wati',"Kalau begini, kita harus waspada. Besok bisa jadi sandal saya!",E('takut','tunjuk')),(4.3,'Ucup',"Bu, sandal Ibu kan masih ada.",E('skeptis','bahu')),(6.2,'Bu Wati',"Justru itu! Jangan hilang!",E('marah','pinggang'))],sandal=[[2.0,.06,-2.2,.4,'#d85a8a'],[2.35,.06,-2.3,.4,'#d85a8a']])
# 09 rapat
def geng(**o):
    base={'Wati':A('Wati',1.5,-.8,-.5,gaya='pinggang'),'Andi':A('Andi',-1.4,-.2,.55,'sedih'),'Ucup':A('Ucup',-.2,-1.6,0,bawa='gorengan',gaya='makan'),'Rizky':A('Rizky',1.7,.9,-1.0,bawa='hp',gaya='rekam')}
    for k,v in o.items(): base[k]=v
    return list(base.values())
pd=A('Darto',0,-6,0,'senang',bawa='kaca',gaya='pegang',ke=[.3,.2],waktu_gerak=[0,2.2],arah_akhir=0)
shot(8,geng(Darto=pd),B([0,4.2,12],[0,1.5,-.8]),
 [(.3,'Pak Darto',"Tenang! Saya pengalaman menyelidiki kasus.",E('senang')),(2.5,'Ucup',"Kasus apa, Pak?",E('skeptis')),(3.5,'Pak Darto',"Remote TV saya hilang tiga hari.",E('netral','dagu')),(5.3,'Andi',"Ketemunya di mana?",E('netral')),(6.7,'Pak Darto',"Di tangan saya.",E('senang'))])
# 10 jejak
shot(10,[A('Darto',-.1,.2,.2,'senang',bawa='kaca',gaya='tunjuk',tanah=True),A('Ucup',1.5,-.6,-.7,'skeptis',bawa='gorengan',gaya='makan')],B([.3,3.4,8],[.4,1.2,.6]),
 [(1,'Pak Darto',"Lihat! Ada jejak kaki!",E('kaget','tunjuk')),(3.6,'Ucup',"Itu jejak kaki Bapak sendiri.",E('skeptis','bahu')),(6.4,'Pak Darto',"Jangan ganggu penyelidikan!",E('marah','pinggang'))],jejak=[-.3,.9])
# 11 Ucup dicurigai
semua=[A('Ucup',0,.6,0,'kaget',bawa='gorengan',gaya='pegang'),A('Andi',-1.6,-.6,1.1,'skeptis',gaya='tunjuk'),A('Darto',1.6,-.7,-1.1,'skeptis',bawa='kaca',gaya='dagu'),A('Wati',-.9,-2,.3,'skeptis',gaya='pinggang'),A('Rizky',.9,-2,-.3,'senang',bawa='hp',gaya='rekam')]
shot(9,semua,B([0,3,10],[0,1.6,-.4],zoom=.85),
 [(.5,'Andi',"Jangan-jangan lo yang ambil?",E('marah','tunjuk')),(2.4,'Ucup',"Ngapain gue nyuri? Ukurannya nggak muat!",E('kaget','bahu')),(4.9,'Pak Darto',"Pelaku biasanya yang tidak dicurigai.",E('skeptis','dagu')),(7.2,'Ucup',"Saya belum sarapan!",E('sedih','bahu'))])
# 12 interogasi
it=[A('Ucup',0,0,0,'takut',kasur=True,y=-.1,bawa='gorengan',gaya='pegang'),A('Darto',1.35,1.0,-2.3,'marah',bawa='senter',gaya='tunjuk'),A('Andi',-1.7,-.7,1.0,'marah',gaya='pinggang')]
shot(13,it,B([-.6,2.8,8.6],[0,1.55,0]),
 [(.4,'Pak Darto',"Jam berapa terakhir kamu melihat sandal itu?",E('marah','tunjuk')),(3.4,'Ucup',"Saya nggak lihat!",E('takut','bahu')),(5.4,'Pak Darto',"Jawab pertanyaannya!",E('marah','tunjuk')),(8,'Ucup',"Lah, pertanyaannya aja salah!",E('skeptis','bahu'))],kursi=[0,-.1])
# 13 penemuan
shot(9,[A('Rizky',1.4,-.2,1.4,'kaget',bawa='sandal',gaya='pegang'),A('Andi',-1.6,-1.8,.9,'kaget',ke=[-.1,-.7],waktu_gerak=[3.4,5.6],arah_akhir=1.2),A('Ucup',-1.2,-3.4,0,ke=[-.2,-2],waktu_gerak=[3.6,6.4])],B([-.8,1.7,6.4],[.8,1.3,-.4]),
 [(2.2,'Rizky',"WOI! KETEMU!",E('kaget'))])
# 14 bukan punya gue
shot(9,[A('Andi',-.5,0,.25,'skeptis',bawa='sandal',gaya='pegang'),A('Ucup',1.1,-.5,-.6,'senang',bawa='gorengan',gaya='makan')],B([0,2.3,6.4],[.2,1.5,-.2]),
 [(2,'Andi',"Lah, ini bukan punya gue!",E('kaget','pegang')),(4.8,'Ucup',"Selamat. Kita menemukan sandal orang lain.",E('senang','bahu'))])
# 15 CCTV
shot(10,[A('Rizky',-.3,.6,0,'kaget',bawa='hp',gaya='pegang'),A('Darto',.9,-.5,-.5,'kaget',bawa='kaca',gaya='tunjuk'),A('Andi',-1.4,-.4,.6,'kaget')],B([0,2.7,8],[0,1.7,0]),
 [(1,'Rizky',"Eh, tunggu. Ada orang lewat tadi pagi.",E('kaget')),(4,'Pak Darto',"Zoom! Zoom gambarnya!",E('marah','tunjuk')),(6,'Rizky',"Ini bukan film, Pak. Kameranya buram!",E('skeptis'))])
# 16 rekaman lalu semua menoleh
shot(4,[A('Darto',-1.0,1.4,1.57,ke=[1.0,1.4],waktu_gerak=[0,3.4],arah_akhir=1.57)],B([1.6,4.6,7.6],[0,1.2,1.2]),
 [(1,'Rizky',"Lihat orangnya… pakai sarung.",E('kaget'))],layar='cctv')
shot(8,[A('Darto',0,.2,0,'takut',gaya='bahu',ke=[.2,-2.6],waktu_gerak=[6.3,8]),A('Andi',-1.4,.9,1.6,'skeptis',gaya='tunjuk'),A('Rizky',1.4,1.0,-1.6,'skeptis',bawa='hp',gaya='rekam')],B([0,3,9.4],[0,1.7,-.2]),
 [(.3,'Pak Darto',"Lho, kok lihat saya semua?",E('takut','bahu')),(2.5,'Andi',"Pak, sarungnya sama.",E('skeptis','tunjuk')),(4.3,'Pak Darto',"Yang pakai sarung bukan cuma saya!",E('marah','bahu'))])
# 17 Plak
shot(7,geng(Darto=A('Darto',.2,.4,0,'netral',gaya='dagu'),Andi=A('Andi',-1.0,.6,.2,'kaget')),B([-.3,2.8,9],[0,1.6,-.2]),[],teks=[dict(mulai=2.2,selesai=4.5,teks="PLAK!",y=420,besar=140,warna='#ffd23f')])
# 18 kucing
shot(7,[A('Andi',-.6,.8,-.4,'kaget')],B([1.3,1.5,7],[-.8,1.2,1.2]),
 [(4.6,'Andi',"LAH… KUCING?!",E('kaget','tunjuk'))],kucing=dict(x=-2.4,z=-.6,ke=[-.9,1.6],mulai=.3,lama=3.6,gigit=1,lepas=1,hadap=.3))
# 19 reaksi
dep=[[-.55,.06,2.35,1.2]]
rk=[A('Ucup',.1,-.2,0,'senang',gaya='bahu'),A('Rizky',1.5,.5,-.7,'senang',bawa='hp',gaya='rekam'),A('Wati',-1.3,-.9,.5,'sedih',gaya='jidat'),A('Darto',1.1,-1.6,-.2,'netral',gaya='dagu'),A('Andi',-1.5,.8,.8,'marah')]
shot(7,rk,B([0,3.2,10.4],[0,1.5,-.4],zoom=.88),
 [(.2,'Ucup',"Kita interogasi manusia, pelakunya oren!",E('senang','bahu')),(2.8,'Pak Darto',"Saya sebenarnya sudah menduga.",E('senang','dagu')),(5,'Ucup',"Pak, tadi Bapak nuduh saya!",E('marah','tunjuk'))],sandal=dep)
# 20 punchline
shot(5,[A('Andi',-.5,1.4,.1,'skeptis',bawa='sandal',gaya='pegang'),A('Ucup',1.2,.2,-.6,'senang')],B([0,2.2,8.2],[0,1.3,1.6]),
 [(.3,'Andi',"Lah… sebelahnya mana?",E('kaget')),(3,'Ucup',"Dia punya koleksi!",E('senang','bahu'))],kucing=dict(x=-2.6,z=1.2,ke=[-1.0,3.0],mulai=1.3,lama=1.7,gigit=1,hadap=.2))
# 21 rumah Pak Darto (kanan)
jejer=[[2.35-.0,.08,.2+i*.42,1.57,c] for i,c in enumerate(['#2f7fd0','#d85a8a','#17181c','#4aa66a','#c8362f','#e9e2d0','#7a4f86'])]
shot(4,[A('Darto',2.7,1.9,L,'takut',gaya='bahu'),A('Rizky',-.2,.9,1.4,'kaget',bawa='hp',gaya='rekam')],B([-5.2,3.4,4.8],[2.2,1.2,1.6]),
 [(.1,'Rizky',"Pak… itu sandal siapa?"),(1.6,'Pak Darto',"RAHASIA NEGARA!",E('marah','bahu'))],sandal=jejer,akhir=3.0,motorZ=6)

def fit(i,e,c,geser=None): S[i]['kamera']=B(e,c,geser,.96)
fit(3,[0,3.1,13.5],[0,1.6,.3])
fit(4,[-3.6,2.9,1.2],[2.3,1.8,-2.8]); S[4]['aktor'][1].update(x=1.0,z=-3.9,arah=1.2)
fit(5,[-1.6,2.9,7],[.2,1.7,-.4]); S[5]['aktor'][0].update(x=1.0,z=1.4,arah=-2.7)
fit(6,[0,3.2,9],[.4,1.6,-2.6])
fit(7,[.4,2.9,7.6],[.5,1.6,-3.1])
fit(9,[.4,3.8,10.5],[.6,1.1,.2])
fit(11,[0,3.2,13],[0,1.5,0])
fit(12,[-.3,2.4,10.5],[.3,1.4,-.6]); S[12]['aktor'][0].update(arah=-.2)
fit(13,[.2,2.5,9],[.3,1.5,-.2])
fit(14,[0,2.9,11.5],[-.1,1.7,0])
fit(16,[0,3,12.5],[0,1.6,-.2])
fit(17,[-.1,2.9,12],[.1,1.6,.1])
fit(18,[.2,1.8,10.5],[-1.2,1.2,1.2])
fit(19,[0,3.4,13.5],[0,1.4,-.3])
fit(20,[-.4,2.4,11],[-.4,1.2,1.8])
fit(21,[-6.2,3.6,5.2],[2.4,1.0,1.5]); S[21]['aktor'][1].update(x=.6,z=-1.0,arah=.8)

# fokus lembut untuk close-up
for i in (1,2,4,5,6,7,9,13,20,21): S[i]['dof']=3.5
# shot 1: lebih banyak rumah dan warga
fit(0,[0,8,15],[0,1.6,-5],[0,-4.6,-3.5]); S[0]['aktor']=[A('Wati',1.2,-3.5,-.5,bawa='sapu',gaya='pegang'),A('Ucup',-1.0,-6,.4),A('Rizky',.6,-8,0)]
# shot 12: semua masuk bingkai
S[11]['aktor'][1].update(x=1.1,z=.8); S[11]['aktor'][2].update(x=-1.2); fit(11,[0,3.1,13.5],[0,1.45,0])
# kucing lebih jelas
S[18]['aktor'][0].update(x=.5,z=.5,arah=-.6); S[18]['kucing'].update(x=-2.0,z=.2,ke=[-.5,1.9],hadap=.5); fit(18,[.5,1.9,9.5],[-.2,.9,1.3])
S[20]['kucing'].update(x=-2.4,z=1.6,ke=[-.55,2.9],mulai=.9,lama=1.8); fit(20,[-.2,2.6,12],[-.2,1.1,2])
S[20]['kucing'].update(ke=[-1.45,2.7])
assert abs(sum(s['durasi'] for s in S)-180)<.01,sum(s['durasi'] for s in S)
for s in S:
    for a in s['aktor']:
        if a.get('bawa') is None: a.pop('bawa',None)
json.dump(dict(judul='gang1',fps=30,karakter=K,adegan=S),open('cerita.json','w'),ensure_ascii=False)
print(len(S),sum(s['durasi'] for s in S))
