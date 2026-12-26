// PITCH11 – Kézzel beállított sztárok: aktív magyar játékosok (saját tervezésű mezben) és Ronaldo egyedi megjelenése
// A megjelenés stilizált: testmagasság, alkat, haj, szakáll, láb, mozdulatok. Az értékszámok saját becslések.
{const P=(role,pos,num,name,club,[pac,sho,pas,dri,def,phy,gk,ovr],look,legend=false)=>({role,name,num,legend,pos,club,st:{pac,sho,pas,dri,def,phy,gk,ovr},look});
ROSTER.push({n:'Danube Red',s:'DAN',c:0xc22a33,sh:0x176b40,so:0xf2f2f2,num:0xffffff,band:[0xf4f4f4,0x1b7d4b],ovr:83,roster:[
 P('GK','GK',1,'Gulácsi','Villarreal',[60,30,76,45,38,76,87,86],{h:1.91,bd:1.03,sk:0,hs:0,hc:1,bp:1,bt:0,foot:1}),
 P('D','LB',11,'Kerkez','Liverpool',[89,66,78,81,80,78,20,84],{h:1.8,bd:0.97,sk:1,hs:10,hc:1,bp:1,bt:1,foot:0,cel:'Airplane'}),
 P('D','CB',6,'Orbán','RB Leipzig',[68,58,70,62,86,84,20,85],{h:1.86,bd:1.1,sk:0,hs:7,hc:1,bp:2,bt:0,foot:1,cel:'Fist Pump'}),
 P('D','CB',4,'Szalai','',[70,45,68,58,80,83,20,80],{h:1.92,bd:1.06,sk:0,hs:9,hc:2,bp:1,bt:3,foot:0}),
 P('D','RB',7,'Négo','Omonia',[80,68,76,76,77,75,20,79],{h:1.81,bd:0.98,sk:4,hs:1,hc:0,bp:1,bt:1,foot:1}),
 P('M','CM',13,'Schäfer','Union Berlin',[78,72,78,77,77,82,20,81],{h:1.8,bd:1.01,sk:0,hs:7,hc:2,bp:1,bt:0,foot:1}),
 P('M','CM',8,'Nagy Á.','Ferencváros',[70,62,80,78,79,72,20,79],{h:1.78,bd:0.95,sk:0,hs:9,hc:1,bp:2,bt:5,foot:1}),
 P('M','CAM',10,'Szoboszlai','Liverpool',[84,88,89,86,76,83,20,89],{h:1.87,bd:0.98,sk:0,hs:7,hc:1,bp:1,bt:1,foot:1,cap:true,cel:'Sky Point'}),
 P('F','LW',9,'Dzsudzsák','Debrecen',[88,85,83,87,42,72,20,85],{h:1.79,bd:0.97,sk:1,hs:9,hc:0,bp:1,bt:1,foot:0,cel:'Knee Slide'}),
 P('F','ST',19,'Varga','AEK Athens',[77,84,70,75,45,82,20,82],{h:1.8,bd:1.03,sk:0,hs:9,hc:2,bp:1,bt:4,foot:1,cel:'Heart'}),
 P('F','RW',20,'Sallai','Galatasaray',[85,81,78,84,62,80,20,83],{h:1.82,bd:1,sk:1,hs:9,hc:0,bp:2,bt:2,foot:1,cel:'Knee Slide'})],
bench:[
 P('GK','GK',12,'Tóth B.','Blackburn',[58,28,70,42,36,76,80,79],{h:1.9,bd:1.02,sk:0,hs:7,hc:2,bp:1,bt:0,foot:1}),
 P('M','CAM',16,'Gazdag','',[76,79,78,79,58,72,20,79],{h:1.77,bd:0.96,sk:0,hs:9,hc:1,bp:1,bt:3,foot:1}),
 P('M','CM',21,'Tóth A.','Bournemouth',[79,72,79,80,72,75,20,80],{h:1.83,bd:0.96,sk:0,hs:7,hc:1,bp:0,bt:1,foot:1}),
 P('M','CM',17,'Styles','West Bromwich',[76,68,77,77,75,75,20,79],{h:1.67,bd:0.95,sk:0,hs:7,hc:5,bp:1,bt:3,foot:0}),
 P('D','RB',14,'Bolla','Rapid Wien',[84,66,74,76,74,76,20,77],{h:1.79,bd:0.98,sk:0,hs:7,hc:2,bp:0,bt:2,foot:1}),
 P('M','CDM',18,'Nikitscher','',[72,64,74,72,78,79,20,78],{h:1.8,bd:1.02,sk:0,hs:9,hc:2,bp:1,bt:0,foot:1}),
 P('GK','GK',22,'Dibusz','Ferencváros',[58,28,70,42,36,76,83,82],{h:1.88,bd:1.04,sk:0,hs:9,hc:1,bp:2,bt:0,foot:1})]});
for(const c of ROSTER)for(const p of[...c.roster,...(c.bench||[])])if(p.name==='Ronaldo'&&p.club==='Al Nassr')p.look={h:1.87,bd:1.04,sk:1,hs:9,hc:0,bp:0,bt:1,foot:1,cel:'Jump Spin',fk:'power'}}
// Ismert játékosok alapvonásai (bőrszín, frizura, hajszín, szakáll) – stilizált, nem arcmás. Sorrend: sk hs hc bp
{const T={'Courtois':'0021','Cucurella':'1A11','Konaté':'5902','Rüdiger':'4902','Dumfries':'4611','Modrić':'0A20','Bellingham':'3901','Bernardo':'1912','Vini Jr.':'5900','Mbappé':'4901','Güler':'1A10',
'Oliver Kahn':'0830','R. Carlos':'3100','Beckenbauer':'0A20','Cannavaro':'2011','Cafu':'3100','Steven Gerrard':'0020','Frank Lampard':'0010','Okocha':'5900','Garrincha':'3000','Michael Owen':'0020','Van Nistelrooy':'0811',
'Donnarumma':'1812','Mendes':'3900','Marquinhos':'2901','Pacho':'5900','Hakimi':'3911','Vitinha':'1911','Lee':'1700','Neves':'1A10','D. Doué':'4901','Barcola':'4900','Dembélé':'5901',
'Ter Stegen':'0831','Cubarsí':'0020','Christensen':'0831','R. Araújo':'3902','Rodri':'1711','F. de Jong':'0831','Fermín':'1920','Raphinha':'2901','Lewandowski':'1711','Lamine Yamal':'3A31',
'Gvardiol':'0701','Rúben':'1812','Walker':'3901','Cherki':'2712','De Bruyne':'0951','Enzo':'1901','Doku':'5900','Haaland':'0840','Foden':'0920',
'Alisson':'1812','Robertson':'0921','Virgil':'3802','Mac Allister':'0051','Wirtz':'0A20','Gravenberch':'4900','Gakpo':'3900','Díaz':'3A02','Núñez':'1802','M. Salah':'3502',
'Fofana':'5900','Nico':'0021','Zakaria':'5901','Adams':'3911','Oyarzabal':'1711','Olise':'3A10','Robinson':'4902','Laporte':'0922','Upamecano':'5902','Palmer':'0920','Reijnders':'1711','Kanté':'5100','Abde':'3901','Isak':'4900','Sarr':'5900',
'Trossard':'0021','Lookman':'5901','Llorente':'0A21','Sommer':'0721','Dimarco':'1911','Akanji':'4902','Bastoni':'0021','Stones':'0721','Barella':'1911','Çalhanoğlu':'1712','Lautaro':'2902','Thuram':'5902',
'Lo Celso':'1812','Caicedo':'5900','Messi':'1722','Mancini':'1812','Milenković':'0811','Laimer':'0921','Raya':'1712','Calafiori':'1812','Gabriel':'3912','Saliba':'5901','Ødegaard':'0830','Eze':'5901','Rice':'0921','Saka':'5901','Havertz':'0011','Tierney':'0920',
'Maguire':'0020','Yoro':'5900','B. Fernandes':'1012','Casemiro':'2912','Rashford':'4901','Diallo':'5900','Cunha':'2902','Porro':'1911','Van de Ven':'0830','Davies':'0020','Maddison':'0921','Kulusevski':'0822','Bissouma':'5932','Richarlison':'3901',
'Vicario':'0812','Bremer':'4902','Locatelli':'1A11','McKennie':'3901','Pogba':'5902','Conceição':'2900','Kolo Muani':'5901','Yildiz':'1A10','Vlahović':'0912','M. Maignan':'5902','Hernández':'2902','Estupiñán':'5902','Pulisic':'0011','Leão':'5902','G. Ramos':'1912'};
for(const t of ROSTER)for(const p of[...t.roster,...(t.bench||[])]){const v=T[p.name];if(v&&p.look.hs==null){p.look.sk=+v[0];p.look.hs=parseInt(v[1],16);p.look.hc=+v[2];p.look.bp=+v[3]}}}
