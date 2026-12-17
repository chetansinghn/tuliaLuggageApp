// Predefined Nairobi locations used for search, maps and dummy bookings.
export const PLACES = [
  ['jkia1a','JKIA Terminal 1A','Airport','Airport North Rd, Embakasi','NBO','Embakasi',-1.3305,36.9255],
  ['jkia1e','JKIA Terminal 1E Arrivals','Airport','Tower Rd, Embakasi','NBO','Embakasi',-1.3322,36.9232],
  ['wilson','Wilson Airport','Airport','Langata Rd','WIL',"Lang'ata",-1.3196,36.8146],
  ['sgr','Nairobi SGR Terminus','Other','Syokimau, off Mombasa Rd','SGR','Syokimau',-1.3770,36.9240],
  ['sankara','Sankara Nairobi','Hotel','5 Woodvale Grove, Westlands','WST','Westlands',-1.2636,36.8030],
  ['kempinski','Villa Rosa Kempinski','Hotel','Chiromo Rd, Westlands','CHR','Westlands',-1.2697,36.8077],
  ['serena','Nairobi Serena Hotel','Hotel','Processional Way, CBD','CBD','Nairobi CBD',-1.2877,36.8133],
  ['stanley','Sarova Stanley','Hotel','Kenyatta Ave & Kimathi St','CBD','Nairobi CBD',-1.2845,36.8219],
  ['radisson','Radisson Blu Upper Hill','Hotel','Elgon Rd, Upper Hill','UPH','Upper Hill',-1.2989,36.8148],
  ['trademark','Trademark Hotel','Hotel','Limuru Rd, Gigiri','GIG','Gigiri',-1.2290,36.8046],
  ['kicc','KICC','Other','Harambee Ave, CBD','CBD','Nairobi CBD',-1.2886,36.8232],
  ['cbd','Kenyatta Avenue','Other','Kenyatta Ave, Nairobi CBD','CBD','Nairobi CBD',-1.2853,36.8190],
  ['westlands','Westlands Square','Office','Ring Rd Parklands, Westlands','WST','Westlands',-1.2655,36.8041],
  ['sarit','Sarit Centre','Other','Karuna Rd, Westlands','WST','Westlands',-1.2609,36.8022],
  ['riverside','14 Riverside Drive','Office','Riverside Dr','RIV','Riverside',-1.2712,36.7964],
  ['upperhill','Upper Hill Business Park','Office','Mara Rd, Upper Hill','UPH','Upper Hill',-1.2975,36.8135],
  ['yaya','Yaya Centre','Other','Argwings Kodhek Rd, Kilimani','KLM','Kilimani',-1.2931,36.7878],
  ['kilimani','Kirichwa Gardens Apartments','Residence','Kirichwa Rd, Kilimani','KLM','Kilimani',-1.2962,36.7822],
  ['lavington','Lavington Mall','Other','James Gichuru Rd, Lavington','LAV','Lavington',-1.2810,36.7683],
  ['junction','The Junction Mall','Other','Ngong Rd','NGR','Dagoretti Corner',-1.2985,36.7625],
  ['karen','The Hub Karen','Other','Dagoretti Rd, Karen','KRN','Karen',-1.3203,36.7043],
  ['karenres','Marula Lane Residence','Residence','Marula Ln, Karen','KRN','Karen',-1.3290,36.7160],
  ['un','UN Office at Nairobi','Office','United Nations Ave, Gigiri','GIG','Gigiri',-1.2336,36.8170],
  ['villagemkt','Village Market','Other','Limuru Rd, Gigiri','GIG','Gigiri',-1.2296,36.8040],
  ['tworivers','Two Rivers Mall','Other','Limuru Rd, Ruaka','TWR','Runda',-1.2113,36.7953],
  ['gardencity','Garden City Mall','Other','Thika Rd, Roysambu','GDN','Roysambu',-1.2326,36.8786],
].map(([id,name,type,addr,code,area,lat,lng]) => ({ id,name,type,addr,code,area,lat,lng }))

export const FACILITIES = [
  { id:'hubw', hub:true, name:'Tulia Vault Westlands', type:'Other', addr:'Mpaka Rd, Westlands', code:'VLT', area:'Westlands', lat:-1.2618, lng:36.8052, photo:'vault', hours:'Open 24 hours', cams:42, temp:'21°C', phone:'+254 709 550 110', cap:78 },
  { id:'huba', hub:true, name:'Tulia Vault Airport', type:'Other', addr:'Airport South Rd, Embakasi', code:'VLT', area:'Embakasi', lat:-1.3470, lng:36.9040, photo:'racks', hours:'Open 24 hours', cams:64, temp:'22°C', phone:'+254 709 550 120', cap:61 },
  { id:'hubu', hub:true, name:'Tulia Vault Upper Hill', type:'Other', addr:'Kilimanjaro Ave, Upper Hill', code:'VLT', area:'Upper Hill', lat:-1.2997, lng:36.8158, photo:'dock', hours:'Open 24 hours', cams:36, temp:'21°C', phone:'+254 709 550 130', cap:44 },
]
export const ALL = [...PLACES, ...FACILITIES]
export const place = (id) => ({ ...ALL.find((p) => p.id === id) })
export const AREAS = [
  ['Westlands',-1.2668,36.8108],['Nairobi CBD',-1.2862,36.8255],['Upper Hill',-1.3005,36.8120],['Kilimani',-1.2895,36.7835],['Karen',-1.3250,36.7130],
  ['Gigiri',-1.2350,36.8120],['Riverside',-1.2735,36.7935],['Lavington',-1.2790,36.7730],['Kileleshwa',-1.2830,36.7850],['Parklands',-1.2600,36.8180],
  ["Lang'ata",-1.3350,36.7700],['Embakasi',-1.3180,36.8980],['Runda',-1.2180,36.8180],['Muthaiga',-1.2520,36.8370],['South C',-1.3200,36.8290],
  ['Eastleigh',-1.2740,36.8500],['Industrial Area',-1.3050,36.8500],['Roysambu',-1.2200,36.8850],['Kasarani',-1.2250,36.9050],['Buruburu',-1.2880,36.8760],
  ['Donholm',-1.2990,36.8900],['Syokimau',-1.3650,36.9350],['Kangemi',-1.2640,36.7480],['Loresho',-1.2500,36.7560],['Dagoretti',-1.2950,36.7300],
  ['Kibera',-1.3130,36.7870],['Utawala',-1.2900,36.9620],['Ruaka',-1.2060,36.7800],['Nairobi National Park',-1.3620,36.8420],['Karura Forest',-1.2400,36.8300],['JKIA',-1.3220,36.9290],
]
export const nearestArea = (lat,lng) => AREAS.map(([n,a,b])=>[n,(a-lat)**2+(b-lng)**2]).sort((x,y)=>x[1]-y[1])[0][0]
