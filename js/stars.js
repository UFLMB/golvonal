// PITCH11 – Kézzel beállított sztárok: magyar válogatott (mai játékosok + legendák) és Ronaldo egyedi megjelenése
// A megjelenés stilizált: testmagasság, alkat, haj, szakáll, láb, mozdulatok. Az értékszámok saját becslések.
{const P=(role,pos,num,name,club,[pac,sho,pas,dri,def,phy,gk,ovr],look,legend=false)=>({role,name,num,legend,pos,club,st:{pac,sho,pas,dri,def,phy,gk,ovr},look});
ROSTER.push({n:'Hungary',s:'HUN',c:0xc92a37,sh:0xf2f2f2,so:0x1f7a45,num:0xffffff,tri:1,ovr:86,roster:[
 P('GK','GK',1,'Gulácsi','',[60,30,76,45,38,76,87,86],{h:1.91,bd:1.03,sk:0,hs:0,hc:1,bp:1,bt:0,foot:1}),
 P('D','LB',11,'Kerkez','Liverpool',[89,66,78,81,80,78,20,84],{h:1.8,bd:0.97,sk:1,hs:10,hc:1,bp:1,bt:1,foot:0,cel:'Airplane'}),
 P('D','CB',6,'Orbán','RB Leipzig',[68,58,70,62,86,84,20,85],{h:1.86,bd:1.1,sk:0,hs:7,hc:1,bp:2,bt:0,foot:1,cel:'Fist Pump'}),
 P('D','CB',4,'Szalai','',[70,45,68,58,80,83,20,80],{h:1.92,bd:1.06,sk:0,hs:9,hc:2,bp:1,bt:3,foot:0}),
 P('D','RB',7,'Négo','',[80,68,76,76,77,75,20,79],{h:1.81,bd:0.98,sk:4,hs:1,hc:0,bp:1,bt:1,foot:1}),
 P('M','CM',13,'Schäfer','Union Berlin',[78,72,78,77,77,82,20,81],{h:1.8,bd:1.01,sk:0,hs:7,hc:2,bp:1,bt:0,foot:1}),
 P('M','CM',8,'Nagy Á.','',[70,62,80,78,79,72,20,79],{h:1.78,bd:0.95,sk:0,hs:9,hc:1,bp:2,bt:5,foot:1}),
 P('M','CAM',10,'Szoboszlai','Liverpool',[84,88,89,86,76,83,20,89],{h:1.87,bd:0.98,sk:0,hs:7,hc:1,bp:1,bt:1,foot:1,cap:true,cel:'Sky Point'}),
 P('F','LW',9,'Puskás','Legend',[84,97,91,92,45,80,20,93],{h:1.72,bd:1.14,sk:0,hs:8,hc:0,bp:0,bt:0,foot:0,cel:'Arms Up'},true),
 P('F','ST',19,'Varga','AEK Athens',[77,84,70,75,45,82,20,82],{h:1.8,bd:1.03,sk:0,hs:9,hc:2,bp:1,bt:4,foot:1,cel:'Heart'}),
 P('F','RW',20,'Sallai','Galatasaray',[85,81,78,84,62,80,20,83],{h:1.82,bd:1,sk:1,hs:9,hc:0,bp:2,bt:2,foot:1,cel:'Knee Slide'})],
bench:[
 P('GK','GK',12,'Király','Legend',[55,28,70,42,36,78,85,84],{h:1.91,bd:1.07,sk:0,hs:1,hc:1,bp:1,bt:0,foot:1,pants:0x8b8f94},true),
 P('F','LW',21,'Dzsudzsák','Legend',[88,85,83,87,42,72,20,85],{h:1.79,bd:0.97,sk:1,hs:9,hc:0,bp:1,bt:1,foot:0,cel:'Knee Slide'},true),
 P('M','CAM',5,'Gera','Legend',[78,81,81,84,66,78,20,84],{h:1.83,bd:0.97,sk:0,hs:9,hc:1,bp:1,bt:0,foot:1,cel:'Backflip'},true),
 P('F','ST',23,'Kocsis','Legend',[80,94,80,85,44,82,20,90],{h:1.77,bd:1.02,sk:0,hs:8,hc:1,bp:0,bt:0,foot:1,cel:'Arms Up'},true),
 P('M','CM',17,'Styles','West Bromwich',[76,68,77,77,75,75,20,79],{h:1.67,bd:0.95,sk:0,hs:7,hc:5,bp:1,bt:3,foot:0}),
 P('D','RB',14,'Bolla','Rapid Wien',[84,66,74,76,74,76,20,77],{h:1.79,bd:0.98,sk:0,hs:7,hc:2,bp:0,bt:2,foot:1}),
 P('GK','GK',22,'Dibusz','Ferencváros',[58,28,70,42,36,76,83,82],{h:1.88,bd:1.04,sk:0,hs:9,hc:1,bp:2,bt:0,foot:1})]});
for(const c of ROSTER)for(const p of[...c.roster,...(c.bench||[])])if(p.name==='Ronaldo'&&p.club==='Al Nassr')p.look={h:1.87,bd:1.04,sk:1,hs:9,hc:0,bp:0,bt:1,foot:1,cel:'Jump Spin',fk:'power'}}
