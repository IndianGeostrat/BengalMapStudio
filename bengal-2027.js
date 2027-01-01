// Project the editor's 110 census baselines, then fit them to the supplied historical map.
// Split fractions come from readMap(defaults,false,2026).shares in bengal-1941-map.js.
// Use studio polygon identity, never the party sample keys, to assign district populations.
window.Bengal2027=(()=>{
'use strict';
const areas=window.Bengal2026;
const portions={
  602: {"jalpaiguri":1}, // Alipurduar
  953: {"khulna":1}, // Bagerhat
  954: {"cht":1}, // Bandarban
  562: {"bankura":1}, // Bankura
  955: {"bakarganj":1}, // Barguna
  956: {"bakarganj":1}, // Barishal
  957: {"bakarganj":1}, // Bhola
  578: {"birbhum":1}, // Birbhum
  958: {"bogra":1}, // Bogura
  672: {"dhubri":1}, // Bongaigaon
  959: {"tippera":1}, // Brahmanbaria
  951: {"rohang":1}, // Buthidaung
  709: {"cachar_plains":1}, // Cachar
  960: {"tippera":1}, // Chandpur
  997: {"malda":1}, // Chapainawabganj
  786: {"purulia":1}, // Chas & Chandankiyari
  961: {"chittagong":0.9250732,"noakhali":0.0749268}, // Chattogram
  673: {"dhubri":1}, // Chirang
  962: {"nadia":1}, // Chuadanga
  603: {"cooch_behar":1}, // Cooch Behar
  964: {"chittagong":1}, // Cox's Bazar
  963: {"tippera":1}, // Cumilla
  574: {"dinajpur":1}, // Dakshin Dinajpur
  594: {"darjeeling":1}, // Darjeeling
  965: {"dacca":1}, // Dhaka
  715: {"tripura":1}, // Dhalai
  601: {"dhubri":1}, // Dhubri
  966: {"dinajpur":1}, // Dinajpur
  560: {"purulia":0.1428198,"dhalbhum":0.8571802}, // East Singhbhum
  967: {"faridpur":1}, // Faridpur
  968: {"noakhali":1}, // Feni
  969: {"rangpur":1}, // Gaibandha
  970: {"dacca":1}, // Gazipur
  728: {"tripura":1}, // Gomati
  971: {"faridpur":1}, // Gopalganj
  972: {"sylhet":1}, // Habiganj
  711: {"cachar_plains":1}, // Hailakandi
  564: {"hooghly":1}, // Hooghly
  565: {"howrah":1}, // Howrah
  599: {"jalpaiguri":1}, // Jalpaiguri
  973: {"mymensingh":1}, // Jamalpur
  581: {"jamtara":1}, // Jamtara
  974: {"jessore":1}, // Jashore
  975: {"bakarganj":1}, // Jhalokati
  559: {"midnapore":1}, // Jhargram
  976: {"jessore":1}, // Jhenaidah
  977: {"bogra":1}, // Joypurhat
  605: {"darjeeling":1}, // Kalimpong
  978: {"cht":1}, // Khagrachhari
  727: {"tripura":1}, // Khowai
  979: {"khulna":1}, // Khulna
  980: {"mymensingh":1}, // Kishoreganj
  674: {"dhubri":1}, // Kokrajhar
  981: {"rangpur":1}, // Kurigram
  982: {"nadia":1}, // Kushtia
  983: {"noakhali":1}, // Lakshmipur
  984: {"rangpur":1}, // Lalmonirhat
  985: {"faridpur":1}, // Madaripur
  986: {"jessore":1}, // Magura
  577: {"malda":1}, // Malda
  987: {"dacca":1}, // Manikganj
  988: {"sylhet":1}, // Maulvibazar
  952: {"rohang":1}, // Maungdaw
  989: {"nadia":1}, // Meherpur
  990: {"dacca":1}, // Munshiganj
  572: {"murshidabad":1}, // Murshidabad
  991: {"mymensingh":1}, // Mymensingh
  571: {"nadia":1}, // Nadia
  992: {"rajshahi":1}, // Naogaon
  993: {"jessore":1}, // Narail
  994: {"dacca":1}, // Narayanganj
  995: {"dacca":1}, // Narsingdi
  996: {"rajshahi":1}, // Natore
  998: {"mymensingh":1}, // Netrakona
  999: {"rangpur":1}, // Nilphamari
  1000: {"noakhali":1}, // Noakhali
  570: {"jessore":0.2063846,"24_parganas":0.7936154}, // North 24 Parganas
  714: {"tripura":1}, // North Tripura
  1001: {"pabna":1}, // Pabna
  579: {"pakur":1}, // Pakur
  1002: {"jalpaiguri":1}, // Panchagarh
  561: {"burdwan":1}, // Paschim Bardhaman
  566: {"midnapore":1}, // Paschim Medinipur
  1003: {"bakarganj":1}, // Patuakhali
  1004: {"bakarganj":1}, // Pirojpur
  563: {"burdwan":1}, // Purba Bardhaman
  567: {"midnapore":1}, // Purba Medinipur
  552: {"purulia":1}, // Purulia
  1005: {"faridpur":1}, // Rajbari
  1006: {"rajshahi":1}, // Rajshahi
  1007: {"cht":1}, // Rangamati
  1008: {"rangpur":1}, // Rangpur
  787: {"purulia":0.4973704,"saraikela":0.5026296}, // Saraikela
  1009: {"khulna":1}, // Satkhira
  730: {"tripura":1}, // Sepahijala
  1010: {"faridpur":1}, // Shariatpur
  1011: {"mymensingh":1}, // Sherpur
  1012: {"pabna":1}, // Sirajganj
  568: {"24_parganas":1}, // South 24 Parganas
  600: {"dhubri":1}, // South Salmara Mancachar
  729: {"tripura":1}, // South Tripura
  710: {"sylhet":1}, // Sribhumi
  1013: {"sylhet":1}, // Sunamganj
  1014: {"sylhet":1}, // Sylhet
  1015: {"mymensingh":1}, // Tangail
  1016: {"dinajpur":1}, // Thakurgaon
  716: {"tripura":1}, // Unakoti
  598: {"dinajpur":1}, // Uttar Dinajpur (remainder)
  726: {"tripura":1}, // West Tripura
  569: {"calcutta":0.4293088,"24_parganas":0.5706912}, // Calcutta
};
const controls={
 'West Bengal':[91276115,100851000,13.84],
 'Tripura':[3673917,4294000,14.84],
 'Assam':[31205576,37012000,17.07],
 'Jharkhand':[32988134,41408000,22.42]
};
const sum=xs=>xs.reduce((s,x)=>s+x,0);
const bdTrend=d=>d.count22*Math.pow(d.count22/d.base,5/11);
const indianTrend=d=>d.base*Math.pow(1+d.growth/100,.8);
const fit={
 Bangladesh:179930175/sum(areas.filter(d=>d.region==='Bangladesh').map(bdTrend)),
 'West Bengal':controls['West Bengal'][1]/(sum(areas.filter(d=>d.region==='West Bengal').map(indianTrend))+indianTrend({base:3007134-1337239,growth:22.9})),
 Tripura:controls.Tripura[1]/sum(areas.filter(d=>d.region==='Tripura').map(indianTrend))
};
function estimate(d){
 if(d.proxy)return d.proxy;
 if(d.count22)return bdTrend(d)*fit.Bangladesh;
 const [base,target,growth]=controls[d.region];
 return indianTrend(d)*(fit[d.region]||target/base/Math.pow(1+growth/100,.8));
}
const result={};
for(const d of areas){
 const parts=portions[d.studio],pop=estimate(d);
 if(!parts||Math.abs(sum(Object.values(parts))-1)>.00001)throw Error('Missing allocation for '+d.name);
 for(const [id,share] of Object.entries(parts))result[id]=(result[id]||0)+pop*share;
}
if(Object.keys(result).length!==39)throw Error('Incomplete 2027 layout');
return Object.fromEntries(Object.entries(result).map(([id,pop])=>[id,Math.round(pop/1000)*1000]));
})();
