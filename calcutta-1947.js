/* Calcutta on the eve of Partition. Generalized drawing, not a cadastral survey.
 * 1941 census, table I(viii) in the 1951 West Bengal census, printed pp.82–83
 * for ward identity. Pre-change diagram in Ein Blick in die Geschichte Kalkuttas,
 * p.19, for spatial relationships, adjusted to the later roster (esp. 23–27).
 * Keep existing river / district vertices. Coordinates are local map units.
 */
const Calcutta47=(()=>{
 const names=['','Shampukur','Kumartuli','Bartola','Sukea Street','Jorabagan','Jorasanko','Barabazar','Colootola','Muchipara','Bowbazar','Puddapukur','Waterloo Street','Fenwick Bazar','Taltola','Kalinga','Park Street','Baman Bustee','Tangra','Entally','Beniapukur','Ballygunge','Bhowanipur','Kalighat','Alipore','Ekbalpur','Watganj & Hastings','Tollygunge','Beliaghata','Maniktola','Belgachia','Satpukur','Cossipur','Fort William & Maidan'];
 const city=569,south=568,north=570,howrah=565;
 const local=p=>{let [x,y]=xy(p);return [x-6200,y-3690]};
 const point=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)?(y+3690)*10000+x+6200:
  -(Math.round((6200+x)*10000)*100000000+Math.round((3690+y)*10000));
 function draw(board,wards){
  const mesh=geometryFor(board),start=board.A.length;
  const cut={name:'Calcutta · 1947',id:city,start,count:wards?34:2,kind:'calcutta',drop:[],add:[]};
  const id=n=>n===0?start:n>=500?n:!wards||n===1?city:start+n-1;
  const arc=(a,b,...pts)=>{
   if(id(a)===id(b))return;
   const path=pts.map(p=>typeof p==='number'?p:point(...p));
   const unique=path.filter((p,i)=>!i||p!==path[i-1]);
   if(unique.length>1)cut.add.push([id(a),id(b),unique])
  };
  // A neighbouring district may already be split. Walk its shared pieces
  // in the same order as the original city edge and keep each local owner.
  const sides=new Map();
  const owner=i=>board.cuts?.find(c=>i>=c.start&&i<c.start+c.count-1)?.id??i;
  mesh.forEach(([a,b,ps],idx)=>{
   if(a!==city&&b!==city)return;
   const other=a===city?b:a,side=owner(other);
   if(!sides.has(side))sides.set(side,[]);
   sides.get(side).push({other,ps,idx})
  });
  function border(peer,events){
   const original=baseEdges(board).find(([a,b])=>a===city&&b===peer||b===city&&a===peer)[2];
   const remaining=sides.get(peer)||[];
   let pos=local(original[0])[1]<local(original.at(-1))[1]?original[0]:original.at(-1);
   let at=0,ends=[];
   while(remaining.length){
    const j=remaining.findIndex(({ps})=>ps[0]===pos||ps.at(-1)===pos);
    if(j<0)throw Error('The local outlines no longer meet the city boundary.');
    const {other,ps:source,idx}=remaining.splice(j,1)[0];
    const ps=source[0]===pos?source:source.slice().reverse();
    cut.drop.push(idx);
    let pieces=[pos];
    for(let i=1;i<ps.length;i++){
     const [x,y]=local(ps[i-1]),[u,v]=local(ps[i]);
     while(at<events.length-1){
      const [n,axis,c]=events[at];
      const t=axis==='x'?(c-x)/(u-x):(c-y)/(v-y);
      if(!(t>=0&&t<=1))break;
      const p=point(x+t*(u-x),y+t*(v-y));
      arc(n,other,...pieces,p);ends.push(p);pieces=[p];at++
     }
     pieces.push(ps[i])
    }
    arc(events[at][0],other,...pieces);pos=ps.at(-1)
   }
   if(at!==events.length-1)throw Error('The river or eastern boundary has been edited.');
   return ends
  }
  const [r32,r2,r5,r7,r12,r33,west]=border(howrah,[
   [32,'y',5.83],[2,'y',9.1],[5,'y',11.17],[7,'y',12.63],[12,'y',13.98],[33,'y',17.32],[26,'x',25.75],[0]
  ]);
  const [top,e31,e30,e29,east]=border(north,[
   [32,'x',43.02],[31,'y',6.35],[30,'y',8.68],[29,'y',13.92],[28,'y',16.58],[0]
  ]);
  border(south,[[0]]);
  // West, southern suburban limit, Tolly's Nullah, then the eastern fringe.
  arc(26,0,west,[25.5,18.82],[24.89,20.58],[24.76,21.7],[25.62,22.51]);
  arc(25,0,[25.62,22.51],[27.32,24.42],[29.68,26.3]);
  arc(24,0,[29.68,26.3],[30.91,26.59],[31.73,27.13],[32.5,27.27],[33.48,27.93],[34.77,28.31]);
  arc(27,0,[34.77,28.31],[35.51,28.25],[35.88,27.28],[37.48,27.18],[39.88,26.8],[41.11,26.4],[41.94,25.83],[42.14,23.5],[42.46,22.47]);
  arc(21,0,[42.46,22.47],[42.85,21.69],[43.3,21.46],[44.55,21.81],[45.34,21.24]);
  arc(18,0,[45.34,21.24],[46.69,20.93],[47.06,19.44],[47.48,18.92],[48.39,19.01],[48.56,18.62],[48.96,18.12],[49.62,18.25],[49.87,17.7],[49.67,17.29],[49.55,16.69]);
  arc(28,0,[49.55,16.69],[49.69,16.57],east);
  // Northern wards. The only unnumbered polygon is the Maidan / fort.
  arc(32,31,top,[43,3.02],[43.22,3.91],[43.03,4.26],[42.8,4.48]);
  arc(31,30,[42.8,4.48],[44.29,4.81],[45.31,5.43],e31);
  arc(32,30,[42.8,4.48],[42.17,5.14]);
  arc(32,2,r32,[39.28,5.32]);
  arc(32,1,[39.28,5.32],[40.3,5.1],[41.05,4.89],[42.17,5.14]);
  arc(1,30,[42.17,5.14],[42.31,6.03],[42.08,6.46],[42.5,7.17],[42.77,8.27]);
  arc(30,29,[42.77,8.27],[43.73,8.27],[44.53,8.42],[45.71,8.36],e30);
  arc(1,29,[42.77,8.27],[43.2,9.15]);
  arc(2,1,[39.28,5.32],[39.65,6.13],[39.41,7.09],[38.99,8.07],[38.24,9.04]);
  arc(1,3,[38.24,9.04],[41.71,9.56],[42.37,9.42],[42.46,9.02],[43.2,9.15]);
  arc(2,3,[38.24,9.04],[37.73,9.72]);
  arc(2,5,r2,[36.75,9.29],[37.73,9.72]);
  arc(3,5,[37.73,9.72],[38.58,9.91]);
  arc(3,6,[38.58,9.91],[39.92,10.26]);
  arc(3,4,[39.92,10.26],[41.58,11.05],[42.88,11.32]);
  arc(3,29,[43.2,9.15],[43.13,10.51],[42.88,11.32]);
  arc(5,6,[38.58,9.91],[38.24,10.9],[37.73,11.72]);
  arc(5,7,r5,[36.72,11.3],[37.73,11.72]);
  arc(6,8,[37.73,11.72],[38.14,11.77],[39.09,12.08]);
  arc(6,4,[39.92,10.26],[39.75,11.05],[39.09,12.08]);
  arc(4,9,[39.09,12.08],[40.75,12.55],[42.55,12.73]);
  arc(4,29,[42.88,11.32],[42.55,12.73]);
  arc(29,28,[42.55,12.73],[44.11,13.24],[46.6,13.75],e29);
  // Central business and residential wards.
  arc(7,8,[37.73,11.72],[37.1,12.45],[36.97,13.35]);
  arc(7,12,r7,[35.65,12.95],[35.64,13.15],[36.97,13.35]);
  arc(8,9,[39.09,12.08],[38.29,13.91]);
  arc(8,10,[36.97,13.35],[38.29,13.91]);
  arc(9,28,[42.55,12.73],[42.48,13.66],[43.23,14.57]);
  arc(9,19,[43.23,14.57],[42.52,14.77],[41.78,15.18],[40.21,14.87]);
  arc(9,11,[40.21,14.87],[38.29,13.91]);
  arc(10,11,[38.29,13.91],[37.88,15.44]);
  arc(10,12,[36.97,13.35],[36.4,14.91]);
  arc(10,13,[36.4,14.91],[37.88,15.44]);
  arc(11,14,[37.88,15.44],[39.05,15.74],[39.96,15.68]);
  arc(11,19,[39.96,15.68],[40.21,14.87]);
  arc(12,33,r12,[34.02,14.08],[34.76,14.92],[35.42,14.73],[36.4,14.91]);
  arc(13,33,[36.4,14.91],[36.01,16.62]);
  arc(13,14,[37.88,15.44],[37.4,17.16]);
  arc(13,16,[36.01,16.62],[36.49,16.59],[37.08,17.12],[37.4,17.16]);
  arc(14,19,[39.96,15.68],[39.57,16.77]);
  arc(14,15,[37.4,17.16],[38.22,17.02],[38.99,17.39],[39.57,16.77]);
  arc(15,16,[37.4,17.16],[36.99,18.83]);
  arc(15,20,[39.57,16.77],[38.68,18.85]);
  arc(16,33,[36.01,16.62],[35.72,17.76],[35.41,18.72]);
  arc(16,17,[35.41,18.72],[36.99,18.83]);
  arc(15,17,[36.99,18.83],[38.68,18.85]);
  arc(17,20,[38.68,18.85],[38.5,19.82]);
  arc(17,33,[35.41,18.72],[35.29,19.62]);
  arc(17,22,[35.29,19.62],[37.26,19.77]);
  arc(17,21,[37.26,19.77],[38.5,19.82]);
  // East. Keep a single copy of every shared segment for dissolution.
  arc(28,19,[43.23,14.57],[43.82,15.36],[44.06,16]);
  arc(28,18,[44.06,16],[46.22,16.25],[48.56,16.53],[49.55,16.69]);
  arc(19,18,[44.06,16],[43.45,17.21],[42.96,17.61],[42.29,17.75]);
  arc(19,20,[39.57,16.77],[40.38,17.49],[41.02,17.73],[42.29,17.75]);
  arc(18,20,[42.29,17.75],[42.3,18.71],[42.17,20.17]);
  arc(18,21,[42.17,20.17],[43.88,19.98],[44.79,20.32],[45.34,21.24]);
  arc(20,21,[38.5,19.82],[39.55,19.44],[39.94,19.74],[40.36,20.1],[42.17,20.17]);
  // Fort, docks, suburbs and the two sides of Tolly's Nullah.
  arc(26,33,r33,[31.04,17.88],[30.48,18.74]);
  arc(26,24,[30.48,18.74],[30.36,19.07]);
  arc(26,25,[30.36,19.07],[29.45,19.79],[28.63,20.04],[26.81,20.1]);
  arc(26,25,[26.81,20.1],[26.32,21.31],[25.62,22.51]);
  arc(25,24,[30.36,19.07],[30.23,21.55],[29.68,26.3]);
  arc(33,24,[30.48,18.74],[31.6,19.07],[32.28,19.94]);
  arc(33,22,[32.28,19.94],[33.99,19.65],[35.29,19.62]);
  arc(22,24,[32.28,19.94],[32.41,20.58],[33.02,21.11],[33.99,21.49],[34.46,22.07],[34.36,22.92]);
  arc(22,21,[37.26,19.77],[36.97,21.79],[36.76,22.95]);
  arc(22,23,[34.36,22.92],[35.81,22.89],[36.76,22.95]);
  arc(23,21,[36.76,22.95],[36.65,23.72]);
  arc(23,24,[34.36,22.92],[34.04,23.76],[34.24,24.36],[34.19,25.78]);
  arc(23,27,[34.19,25.78],[35.42,25.65],[36.17,25.23],[36.13,24.03],[36.65,23.72]);
  arc(24,27,[34.19,25.78],[34.35,26.78],[34.77,28.31]);
  arc(27,21,[36.65,23.72],[39.09,23.49],[40.22,22.83],[42.46,22.47]);
  return cut
 }

 const modeOf=k=>/[CW]$/.test(k)?k.slice(-1):'';
 const root=k=>k.replace(/[CW]$/,'');
 // Compact copy of the editor's 52 India Geodata rows from detail/subdistricts-{0,1,2}.json.
 // Keep the same precision and clip with sliceDistrict. This also works on a
 // synchronous reset, without loading the three nationwide reference layers.
 // Approximate groupings follow the subdivision list in Census of India 1961,
 // West Bengal & Sikkim, General Report I-A, district 8. These are later outlines.
 const parganas='24 Parganas';
 const groups=[
  ['Alipore Sadar','#f1e6cc',[
   ["Baruipur",18730,11219,18876,11328,["wzc@e_U?EJMPEF[EKJCALLBFIFSJa@?EZDBDT?HFFGFFVAP@DMHFFHAFPLAN@HJARLCNLLBHCF@HCDOCOFKNAHKBCJK@ANQECJUCOMQACOGJMCACJQOa@OBGKIJISCFY@GHMMCA"]],
   ["Basanti",18895,11251,19120,11561,["a|c@{hUKH@ROTOJKTAJND\\?HD?LCHOPIZUZALFRCLMFQBEDSHQ@SJSGIHUKIFHHFRIFSFQAI?D[N_@IMF_@AQMCBSGGI@MNE?ILOKCGKBIIGACIGIKACVGBIMOBCOOEGKGc@EKCILIR@AKb@OCEJCLJNADOSU@IKQOMEO?KFKHCDBP?JGRFVT?JHJXBRFJGBQJ@LGDI?KTKDGBMFGBOJMIKEOHY\\OHKJW?UDGLIFDTHNAFCHD@NCd@GJ?JDBGLEV?ZFb@HVCb@@P"]],
   ["Bhangar - I",18793,11139,18913,11236,["qzc@a}TBCF@NCJ@DJZJ?BEVVHDF@NL@RLNVDXBNEF_@IW@ADM?ESMAIFKEO@a@LEBs@PGABKGQDCAKHMHCCUFUNICOL?Ja@L?BICG"]],
   ["Bhangar - II",18786,11070,18907,11159,["wuc@uwTEHFPAPFDJNAHI@KICIKGSDCIMDALQRMVDLIBIVSGIIIBEABWKEMACMK?EIDQIG@MIEMSr@QDC`@MNAJDHGL@DRL?@EVA^H"]],
   ["Bishnupur - I",18648,11183,18739,11286,["}lc@s|TEJANMGKFCJF@CJFBCHS?S@CJIBEIMAEO@SGC?YEKSF@SMIBSAOAIBGCIMMBOFDTCL?FFN?NDDER?NCFBJEHDCHKJKBCLKFPPBIXAHFFPMB?X"]],
   ["Bishnupur - II",18612,11195,18681,11286,["}jc@wzTM@KEU?EC?KGEBKHG?IOC?YLCGQIGY@CHQQJGBMJCJKBILDHMJHBKLBJHVFCD@LGJDB@PDD?TIHC`@B@KT?F"]],
   ["Budge Budge - I",18558,11161,18639,11215,["uic@sxTKKI@GJEMO?EJMQBMJ@@IFKDO?GHDHEJ@DKJHJ?JGGE@IPEL?PTHV@HCHKFOBW@MDSR"]],
   ["Budge Budge - II",18540,11197,18623,11277,["ygc@}{TM?QDAHFDKFK?KIEJKAIDIEJUCABa@HI?UEEAQECFKAMBEHCPJFABJDCNF`@?BCPH\\FILGHUNMFKL?T"]],
   ["Canning - I",18834,11267,18941,11422,["y~c@i`UDEPCLGBMGS@MT[H[NQBI?MIE]?OE@KJUNKNUASJI@PCLFHBXCPLFBPRJHIJDHH?JFJXHNV?DK`@GRGHMC@MKBDJGZQDKL?D[AOG_@BGWCEKAI@S?"]],
   ["Canning - II",18818,11163,19001,11286,["y~c@i`UR?HAJ@BDFV^CNFZ@B@CHCVEB?LNLBFCHM?K`@M?BNOHGTBTIBILIASMKOAGGGQGAKDCAQMGI?OI@MKKKAUKFGIWQCHGGSIIHGTJHIRFRKPARI","mzc@e}TCMFKBQR?LOBGHRHKFJNCN`@KP@BEHGC?PENGA@M?C[KEKKAOBGA"]],
   ["Canning & Baruipur",18850,11233,18881,11266,["szc@c_ULLFIXAMNS?CPGJBLCBOM?MDCBWBI"]],
   ["Gosaba",18933,11371,19202,11855,["{id@ueUKGQ?ID]ICM@]CQKMOIKKEMJEJOBSGk@M]W]EQCa@Da@Fe@FCN?TEHBNLNHFLSX?NNBJQ@JFFPDAHVPT?FQCIRQFTCPH@DG?a@EM@]?Y@EVGD@P?LCRDNPFDRAJS@ESYQEGEGM@MFMNi@COIYHS@QCIIKi@C?KNOFSDS?WAYIUISEQTQ?Kd@JNLS\\CTFRCPDNNHTGROJBWLELDJ^BAGWEAETKDMCGKEg@ROCBg@?SLID?\\LNCHE\\ZRPHf@Lf@?HMZGTAPPr@BHCTSl@ARAVGNAp@APSJKLAJV@IXDNHJKLCNGFCLEFUJ?JEHMFKACPKFSGYCIK?KWUSGKFQ?ECIBGJ?JDNNLJPAHRTENO@MKKBBDc@N@JSAMHBH","kdd@s`VCC_@KK?SSICEGK[?KRMJC`@@PLNFBd@Gj@","}`d@w~UYFIQFOEQ[_@CGDMTIBGTEN?DCTDLFHXEb@GH?P?LNVVX@LGj@GM?SKS]YQQGA","chd@orUQI{@[u@c@IIDSAYN[DYIg@]e@QKI[GICUOSKQ?_@LMRSVC@JZTDEOM?MLQ`@??RVA`@PRXEVKXD^NLRLKVANJNFAGYJMAUMOKCESFc@DKFa@D?PRPHFJDb@JJ@LATKd@B\\DFRJV@DDEJA\\BV@NGPON?PDXLLPHFTKCMKKGM?SHQC[JCFOK","wjd@ipUE@OLGETQFMCOSIIGGOHYTDPJVLTDLHHJDVAHMHIN?RM?MECIUE@KEG"]],
   ["Jaynagar - I",18750,11318,18870,11407,["{rc@sgUIFDD@PED?TO^ORAP@VELQAW@GGGFIGU?CE[EOWYIGK?KIIKEBKNUBILBP@DCXPFIFFF?HDHENFFHLAHYJQRO@GJELH"]],
   ["Jaynagar - II",18747,11369,18846,11533,["urc@khUEVMIKDAFSNKPIXM@GIOGIDIEG?GGGHYQIOCQ?OJO?GXBEg@?i@FKAM[KGK@MBg@GGP]NDNB@DNDFJXHLADD@PGVQAYJJPALHHGJ@HFHCN^@LE@JUBJVCFVCHFf@?"]],
   ["Kultali",18800,11360,18922,11860,["iwc@ooUOCOEQ\\FFCf@ALFJZJ@LGJ?h@Df@YC?FKN?NBPHNEBQAMCCHOTCJIHSKCQMGBQCYGIBMAQAQBc@IWGc@?[DWFML?PIPUH@B?LQASHEJNFDJABIAYGO?UEIICIMHEXJ@KGGAQHI@WNEFHVPDF?JIXKLBRENHLRTAHKNQH","owc@saVMCGKFMI_@KGPMP?RHJFAJJADFCb@CNGLKGSI","e|c@e~UAOJDEZMDDQBE","}zc@k{UNENFE^BFPTQHEM@KCGMGYKAEFIJC","a{c@uxUMAIQE[?UBITa@NHAFYLCFBLRDTLAZCHS@","wzc@g_VK[BGJARPRLLDH?LFJPBHEH@^DHFT?TDFH^APKVa@`@QCSUCIJIDKAKGIGS@MAMQM?IEMUSFSNKCOGM","qyc@mtUC??a@JMFWHBIT@NBL?LIBKA","eyc@ssUKBEO@KP@FCBKI[@GHSEIFIFNFDDTMFAHBJKN@NHJCDWI","w|c@urU[GPg@BQAIBGBq@BM@g@NDLFL@PALDJVCVELIJM^Q\\SRENOC","myc@{pUI@QIGGEMKO?KHQPOLADPLLLD@\\DJBNANOBIQEC","{zc@koUDYAOSc@HCHBDLBDTL?VCFKHIAIB"]],
   ["Sonar pur",18707,11143,18839,11257,["mwc@a}TLBFKBNP@NLTBBKPD@OJABKJC@IJONGNBBE@NCRLHARRGDJ?XFBARDNGCKDCGMEIPMDUNGACHDH@LEBALGLMGGKS?GPWEDGCOEYOWSMMAAOEGWIDWALF@DO?QFBDI"]],
   ["Thakurpukur Mahestola",18603,11124,18685,11226,["_jc@exTKHMDY@EBEJJR?DG@SIGKUJQE@QAMK?GKEYH?JKVFEKKK@UBIGCBKGABKJGLF@ODKNB?HIFCJFD?JDBT?JDLAENGJAHKACLLPDKN?DLFKHAJJIL"]]
  ]],
  ['Barasat','#e5e2fa',[
   ["Amdanga",18753,10847,18847,10978,["}xc@oeTH]COBIEIFUHCDEAQH@Ba@DUJM@ODIPGJJJ@?QFURLDCVBFRLTI@GD?LI?CH?HCJQPCDDXSRQD]AKV@FH?BNGDJLQHCCOB[QI?"]],
   ["Barasat - I",18758,10952,18875,11023,["wsc@ulTWCEBSMGT?PKAKKQFEHOCGKKVEESIIJKBMGCOBECKAMKMFI@KGK@EL@?DLDFEFSCMFEJ@@LXC@GJA?HJJV@JIHD?NP?PDBKJ@FZFF@NIHAF"]],
   ["Barasat - II",18767,11000,18902,11079,["ayc@{rTZBBEN@`@FFHRBFRLR?LHRH@J\\KACJQEQ??OIEKHWAKK?IK@AFYBAMKAGDBLGRGDME?EMAEGK?A]CIBg@EEGNK?IEAGDIJDDCEOD@PEVSHCHHRF"]],
   ["Deganga",18868,10929,18970,11075,["y{c@qrTDNEBKEEH@FHDJ?FODDCf@BH@\\J?DFADFJAJGHJL@LQ?ERKBOKK?APQECMG@EHEA[BFJQJWFGHG@ERG?CUBQ?Y@KNMHUJ]DKMGD[Eg@GAAGDSKCDGRETDHHDKCOH?JHLDDGR@@HH?"]],
   ["Habra - I",18856,10873,19002,10973,["gzc@ylTBJCDBNLFDFAJc@IENOGILAJG?Mb@EJMDCZGLKMYAKFOBAHI?IDOAEEIBICILICO?DENCDKCKIGFKPJDGAKDMMOHGP]BTF?DSFAFIVGPKGKZCD@DIFABLPD@QJ?NJJCDSP?"]],
   ["Habra - II",18817,10856,18915,10964,["awc@wkTANKLETC`@IA@PEDIBGTDHCHBNI\\KAAIUECBUEMGII?IIGMCQFGMB[LEDKLc@F?@KHMNFDOb@H@KEGJCHKRHDDJWFJNB"]],
   ["Rajarhat",18739,11039,18849,11147,["wuc@uwTVDVDJLXXJZDLHP?VQ@GDOC@LIJ[JGRFBILMSGSSCGIa@GOACD[CHWHCEMLWPS@MLEBHREJFBHJHHA@IKOGE@QGQDI"]]
  ]],
  ['Barrackpore','#c6e6d9',[
   ["Barrackpur - I",18712,10831,18819,10953,["opc@ekTEf@GDM@CB@LDLAJOLQBIFCJ?LFZM^?JGNKAa@IMBIUY@UJGE@IPIKMFECOI?AGJW\\@PERSEYBEPQBK?IBIH??MFEHAXAHBRGJ@LH"]],
   ["Barrackpur - II",18699,10947,18783,11079,["}tc@}pTHMGCFSZKHKAMNBFEPA@F^?J`@DH?HCRIV?NDTAt@TNJLBHAHIDMHMIKASFICY@MUGS@GHIAOGGG[K]IAIS?M"]]
  ]],
  ['Basirhat','#cde4f1',[
   ["Baduria",18948,10896,19083,11024,["s`d@wjTQ\\IFLNEL@JEFQKWKGBGIMEJIKEGGDIAQKDIQKBMI@GTY@MIKG?ERGIIFG?@MGEKACKYEDKKGF]FEFFHBPSJBNALEDJVBDIHJF@NKDHLBAJL@PEPBHHPEHFK\\ITOLAJ?XCP"]],
   ["Basirhat - I",19023,10990,19115,11095,["{hd@esTJGIGDMHEH@FFPANCH@DGFDLAFEJDV@BC@FCRIPKIIPI@CNHLBHPC@XED@JK?GFO@KCQRICGGGDG\\JFEJKEIEAMYOKCGM?GPOBUJEBIFCEMCYIC"]],
   ["Basirhat - II",18945,11001,19048,11102,["_`d@krTJBER@FF@Df@EZLFEJIGQDIIQCQDMA@KMCEIOJGAIKEHWCEKMDFGJ?AKDEAYQBCIIMBOHAHQJHHQBSAGEMLCJFBFHGHF@PPTV?FF@JTCFF"]],
   ["Haroa",18869,11061,19002,11156,["izc@isTWRQDEAI?AISAEFMEKII?BNEJIIUESDEFGGUBAKGGW?QUAQ?KLGFKP?GHJ@LGJLJ@DGAON?FMBYDGLGAILGFMV@FPCJF@LRHDALHFEPDHJ?BLL@JDCVD@"]],
   ["Hasnabad",19007,11074,19123,11185,["wdd@exTPFP?NRG@EEKNHJ?PBNPZIFCGKGMBDLCBWAKEGDM@GEEFIAOBQ@GGIAIDELHFKFQ@ECDORO@IAQ?UGGQCGQE[C_@JBBJDDNBHKNG?c@BMHBJELHBGNH@HRLBHTF@D"]],
   ["Hingalganj",19069,11149,19205,11433,["{gd@u|TLFBFEN@LHHBTDFCFMIKDICCL?b@OFIJOCEECKKCGUSQ@SDKAIIG?ILEBGNKIMKIEGNSIMBGAMB_@EEMBOMOUDGNDNE?MQMMGFOGEMFEAAa@MSUSIMAMJS?MGQEGG@MNIEBOTKXSDLJJNHJLBPA\\BL\\HHEP?JFDJFb@FJNDBNK\\@XGV?VKRHJAHd@BDLIV@LFB"]],
   ["Minakhan",18910,11094,19036,11231,["a}c@exTWAGLMF@HMFEFCXGLO?@NEFKAKMMFKAFIQ?GJMF?JIGQ[CO?QIKJODDFAOSQ?QGTSJBPADFJBJCIUL@TFXQRa@CSG?COOCGYDKJ@JJALNHH?LF@PEB@JPFFF@FJNRLH@@JEB"]],
   ["Sandeshkhali - I",18959,11155,19086,11255,["ibd@m~TPBHVGFTJEJFXNBBNF?BRS`@YPUGMAHTKBKCEGQ@KCURAEUGCISMAIOIEGCUIIAMDOCGMGFSLEHKEOLBHN@JARLHJ@FCNRN@HOGCFOTUGSP@RG"]],
   ["Sandeshkhali - II",19010,11213,19112,11339,["ocd@g~TFRUTGNFBINOAOSGBKAMI@SAKIOMCDNIJMDGRGCAMHWEMe@C@IIKJS?WFWAYJ]NCHLFCBWJ@FHBHF@HHJCBFNJHMD?LOHAFFCRLB@PG^HLO^EZH?"]],
   ["Swarupnagar",18988,10870,19119,10993,["}ad@khTGJHFBJEJOBEDUCEJK@CMECOFIFGGW?IGWJGCAMMKG@EGO@MAWi@Hi@B[H@FGHA?KNCAMH@HQKEDSCKJDXDBJJ@FDALF?HGFHDSF?HJALUXAFLHJCHPJE@PEHFFJDKHLDFHFCVJ"]]
  ]],
  ['Bongaon','#f6ddcf',[
   ["Bagda",18939,10619,19131,10722,["qfd@a}S@FMLDNDBL?HDCZVDH?RM@JJG@IJBBGTINCLHBF^ABMF@AJD@HGVDBGBHCRQ@?HIPDB?ZH\\GHU@GEU?@FSFKM@OEEc@ACFBPCNEBSIFKCCOLIQQDS?GEWBGBICEOAMIFCGOGG?UJCDKFKEFMIKHSDDN?FOJANKDQ?WLA@QH?FMNOF@"]],
   ["Bongaon",18917,10680,19071,10839,["ied@uaT@JRAFIH@\\EHHL?BIJ?RGFYXF@MDKNFJ?@KDGXSPDAJDVEVMH@RORFTETKJND@HHZI@EJID@JOXFLCFWEIFEA@KGACL_@@CGMIOBUHCFKCAHKFAKSLI?WEB[IEM?ECEOLMAGTMEMHEAWGE?]KIBQHGEWZD"]],
   ["Gaighata",18913,10789,19078,10890,["sbd@ufTN?HBHMHBHCDDN@HEH?@INCJGX@JLCDBPJJ?REBCNSHYREFAJK?OGEJALYGGXSFK?CHM?II]DIAGHS@AKKK?UGENKDQEOMDECGFQC@SFCEKSE?IJAEKBIVKHFV?FFHGNGDBBLJADKTB"]]
  ]],
  ['Diamond Harbour','#e2ebc8',[
   ["Diamond Harbour - I",18568,11328,18660,11400,["ogc@}eU?HIBSb@KGYC?MYAGKK@GVANH@FNDVS?c@MK?IE?QDC?[CECWCKBGH@BEJ?@MV?XDHKX`@XJH?\\B"]],
   ["Diamond Harbour - II",18526,11311,18630,11375,["uec@wcUFH?PG\\UGS?EDKCKIGDOA?EOAIEW@KIEWGOIA@OFWJAFJX@?LXBJFRc@HC?ITJT?NAR@BFSXEV"]],
   ["Diamond Harbour & Kakdwip",18596,11512,18660,11570,["emc@{pUAMBINEx@FFQRPLF@FEFHP@PWXEQWAGGGQE?GZGBETMBDUEMBKAKOO"]],
   ["Falta",18539,11257,18661,11335,["uec@}aUK^BVAZHNAF]GQICBa@?OGEBCKG@QKIBWGKIMCCJKIQM@WEMBEI]@GNCJ?b@LR?JHVAHDN@?DN@FEJHJBDER?TF"]],
   ["Kakdwip",18580,11394,18692,11839,["kjc@ogUIJYEW?GCI@YEK?@E@YHa@CI@c@KCAMGEYF?QCC?_@@GJ@BKFGDKCKDO?IIGCQLALJJCDSNN@JCJDLETLCDUFCF[D?FPFFV@DPUb@ENAPGVA^H^?LDFB`@FT","gic@uoUAQIQDGAGMGSQGPy@GODCHAG?QFMI_@@MNMHKCMGEQAWDKAGEAQFCZCNITQBOC[OUMMJI@OFKAGOCG[Yc@AQ?KFWDMFW@WMGSUTYVG\\@JJFNG?ALR^NHCHONCLDRAJFJZ?FF?LK@KHAJHR?JANAt@BPFHFTCJBTDHX\\@FLRALEJCR@RDHRXCPSLGJ","gjc@kvUAUFBBJID","{ic@svUNRCHQQDK"]],
   ["Magrahat - I",18644,11278,18725,11404,["wlc@mcUOBAFH\\CDDLAVPLILMEIEKDGCOBS?BYEUAs@CKHG?GWCMBAOSM@MIE@]LAPB@FENDHFAHFT@VEAYKGM?BWAQTDH?J?XDHAFBALK?CDIACFBJBVBD?ZEB?PHD"]],
   ["Magrahat - II",18690,11278,18771,11386,["}rc@sfUBDZADDNGA\\HDALRL@NLCVB?FIFBJ@r@DTCXEDOEO?GGM?UBGESMK@AI@OQM@GGIIGAW@QNSN_@?UDE"]],
   ["Mandirbazar",18665,11363,18755,11469,["gqc@qfUOFEE[@CEAQEEHGDWVANEDMFFFGJ[@]H?@IFSPFXGFD@LJBAb@BHI`@AXADI?UE@PCVL?JF@XWDUAIGG@EIDOAGQCM@"]],
   ["Mathurapur - I",18675,11414,18804,11530,["coc@qkUQGGRAHI?A\\KZGFGGELODW@g@?IGWBBGKWTCAKMD_@ABOGIAIFKb@HXRH?JKPAVFLCCGK?CGLEEIDGH@@IOCKC?IJAAIWKFMTNHGKM@MTGDCJMLE\\@^FENBJEJGFCJKAAF?^BB?P"]],
   ["Mathurapur - II",18719,11447,18821,11605,["}pc@_oUEBUFALJLIFUOGLVJ@HK@?HJBNBAHIAEFDHMDBFJ?BFMBWGQ@KJI?YSc@III@MKQXKP@FWAQEEM@YIGKOEAEPIJO@ISUIMDOCSJMHYDENHXFDBBF@@@@L?HEJBDA@E@KFKF?NLDJAFWPJV?TVP@F[JMNABNNTMFANI@V"]],
   ["Namkhana",18600,11620,18740,11804,["ync@quUIFM@M?UKAOBOEUGECSUIJK@SVAPG@E@UE]LI@NF?AQFEPHATJhANHJg@LLNTBZCNUPOH[BGB@P","wnc@g|UYCSOIWHSGSFMAEFSNGJKJBBHAVGZC\\FVDNCF","kjc@g|UCBCCNSBIOQQCGCAW@ODIHILOHj@DLBNDJ@POLKL","}qc@syUEGDI?KBGNAFC@KCGKCO@GE@GJK`@SHFLX?DKJFj@EHi@HIC","mnc@ezUC[FSHCDDFTE\\E`@KQCU"]],
   ["Patharpratima",18648,11519,18810,11815,["gmc@iqU@LERKBMKM@BPHF?H_@G]AMDKLAWOHG@ULOO@CLOZKAGWQ?UKWVQ@GEKOMG?GJAJEDQEGHI?CAAEEGUEIUG]?SRCHMJCHI?QOMDCLLRCBLHBRQXMTHBRFDDTCN@NTJL?LAHGFDJ@VEP@FDBLIJOLALH^GL?P@F","csc@i{UEIKWRMBICQBIASEKMIEO?IXKFKAQL?@HHDBLKLFJALFf@?VSRGTBJDDJ@PCDDQDIHCTGC@ICKGAIK","msc@owUCAAIEEM@QOG??IDUDeAAQMYGQFMFc@Ji@LEAVDJT\\?t@KFEHFTFBJRJD@DANPRFNc@`@OJ","{uc@mvUG?MSAMRQX@NN?BSJIPG?"]],
   ["Sagar",18487,11570,18618,11850,["ojc@c|UBCNIJ@IRQPGQBG","wbc@ybV?KFE@PI?","eic@uaVOC@EC[KWL@HDFNF`@IB","chc@uuUK[KIEUFSCSAk@AODK@QFIFW?SPIEG?]AEDQHEJCh@F@JNGNBXJDJCXBFCLE@G`@@LKVGBIt@GFANQ`@CRMTEDENMNEEOY","cgc@crUIAQQHQLEJN@PIH"]]
  ]]
 ];
 const groupByName=new Map(),localRows=[];
 for(const [group,color,rows] of groups)for(const [name,...shape] of rows){
  groupByName.set(name,{group,color});
  localRows.push([name,parganas,'West Bengal',...shape])
 }
 const districtUnits=(b,id)=>{
  const cut=b.cuts?.find(c=>c.id===id);
  return cut?[id,...Array.from({length:cut.count-1},(_,i)=>cut.start+i)]:[id]
 };
 function splitParganas(b){
  const shapes=build(b,'D');
  for(const id of [south,north]){
   const existing=b.cuts?.some(c=>c.id===id);
   if(!existing){
    const result=sliceDistrict(b,id,shapes[id],localRows,'subdistricts');
    result.cut.name=parganas;
    installCut(b,result)
   }
   for(const i of districtUnits(b,id)){
    const d=b.D[b.A[i]],entry=groupByName.get(d.n);
    d.origin=entry?parganas+' · '+entry.group:parganas;
    d.division??='Presidency';
    if(!existing){d.c=entry?.color||'#f1e6cc';if(d.n==='Sonar pur')d.n='Sonarpur'}
   }
  }
 }
 function suburbs(b,id,p){
  b.A[id]=id;
  b.D[id]={p,n:'Calcutta suburbs',origin:parganas+' · Alipore Sadar',level:'subdistricts',division:'Presidency',c:groups[0][1]}
 }
 function make(original,era){
  const b=JSON.parse(JSON.stringify(original)),wards=era==='W';
  const ids=[south,north,city],p=b.D[city]?.p;
  const intact=i=>b.A[i]===i&&b.D[i]?.p===p&&b.A.filter(d=>d===i).length===1;
  if(!p||!intact(city)||!splitAllowed(b,city)||
     [south,north].some(i=>!districtUnits(b,i).every(intact)))
    throw Error('Calcutta and the 24 Parganas areas must be unmerged and in one province.');
  splitParganas(b);
  const cut=draw(b,wards),s=cut.start;
  (b.cuts??=[]).push(cut);
  // The outside of the old city is part of the district, never an extra ward.
  suburbs(b,s,p);
  b.pin.D=b.pin.D.filter(i=>!ids.includes(i));b.fold=b.fold.filter(i=>i!==p);
  b.D[city]={p,n:'Calcutta',division:'Presidency',c:'#f5ab57'};
  if(wards){
   const swatches=['#ffcb72','#88d4bf','#b7b1fa','#80c9f1','#f9a194','#b8de80','#f1acd4'];
   for(let n=1;n<=33;n++){
    const i=n===1?city:s+n-1;b.A[i]=i;
    const used=new Set(cut.add.filter(([a,d])=>a===i||d===i).map(([a,d])=>b.D[i===d?a:d]?.c));
    let c=swatches.slice(n%7).concat(swatches).find(v=>!used.has(v))||'#fde5b4';
    b.D[i]={p,n:n===33?names[n]:String(n).padStart(2,'0')+' '+names[n],division:'Calcutta',origin:'Calcutta · 1947',level:n===33?'precinct':'wards',c:n===33?'#e6ede4':c}
   }
  }
  return b
 }
 
 const byEra={'':'Present day',C:'City limits',W:'32 wards'};
 const markup=`
 <div id="calc47">
  <div class="row between"><b>Calcutta · 1947</b><button type="button" class="link" id="calFit">Locate city</button></div>
  <div role="group" aria-label="Calcutta boundaries" class="calSwitch">
   <button id="calNow">Present day</button><button id="calCity">City limits</button><button id="calWards">32 wards</button>
  </div>
  <div id="calActive" hidden>
   <select id="calJump" aria-label="Zoom to a Calcutta ward"></select>
   <div id="parTools" class="row" style="margin-top:7px">
    <button type="button" class="link" id="parFit" title="Fit all 24 Parganas subdivisions">24 Parganas</button>
    <select id="parJump" style="flex:1;margin:0" aria-label="Zoom to a 24 Parganas subdivision"></select>
   </div>
   <button type="button" id="parExpand" hidden style="margin-top:7px;font-size:12px">Split 24 Parganas into local areas</button>
   <p class="hint" id="calText"></p>
   <button id="calExport" style="width:100%;font-size:12px;padding:6px">Export visible area · PNG</button>
   <details><summary>Reconstruction &amp; sources</summary>
    <p>The city follows a generalized pre-Partition ward layout adjusted to the 1941 census list and the river on this map. Lines are approximate and unsuitable for identifying properties. Other district outlines retain the editor’s base geography.</p>
    <p>Garden Reach, Behala, Jadavpur and the outer Tollygunge municipality return to undivided 24 Parganas. Ward 27 remains inside Calcutta. Fort William &amp; Maidan is a separate precinct. Port and canal returns have no separate land shapes here.</p>
    <p>24 Parganas uses the editor’s <a href="https://github.com/yashveeeeeeer/india-geodata" target="_blank" rel="noopener">India Geodata</a> outlines. The colours group local areas approximately by <a href="https://censusindia.gov.in/nada/index.php/catalog/30674/download/33855/42933_1961_GEN.pdf#page=55" target="_blank" rel="noopener">census subdivision ↗</a>. These later boundaries give context for the 1947 city. Calcutta suburbs covers the remaining area outside the city limits.</p>
    <p>Each view keeps its own edits in the project. The historical views start without modern figures for the changed districts. Use the province view to enter data.</p>
    <a href="https://dspace.gipe.ac.in/xmlui/bitstream/handle/10973/37906/GIPE-028116.pdf?isAllowed=y&amp;sequence=3#page=106" target="_blank" rel="noopener">1941 ward table ↗</a> ·
    <a href="https://neofelis-verlag.de/media/pdf/10/0b/0e/9783958080140_leseprobeEPgn7zuh7yBFX.pdf#page=17" target="_blank" rel="noopener">Earlier ward diagram ↗</a> · <a href="https://lalib.wb.gov.in/Elibrary_VirtualPath/2/2_488.pdf#page=198" target="_blank" rel="noopener">Ward descriptions ↗</a>
   </details>
  </div>
  <p id="calAlert" role="status" hidden></p>
 </div>`;
 const tabs={'':'calNow',C:'calCity',W:'calWards'};
 function mount(){
  $('history47').insertAdjacentHTML('afterend',markup);
  for(let [v,t] of Object.entries(tabs))$(t).onclick=()=>change(v);
  $('calExport').onclick=()=>imageFile(true,false,false,true);
  $('calFit').onclick=()=>zoomTo();
  $('parFit').onclick=()=>locateParganas();
  $('parJump').onchange=e=>{const group=e.target.value;e.target.value='';if(group)locateParganas(group)};
  $('parExpand').onclick=expandSaved;
  $('calJump').onchange=()=>zoomTo(+$('calJump').value);
 }
 function members(){
  const c=m.cuts?.find(c=>c.kind==='calcutta');
  if(!c)return [m.A[city]];
  return [...new Set([m.A[city],...m.A.slice(c.start+1,c.start+c.count-1)])].filter(i=>m.D[i])
 }
 function parganasUnits(){
  const c=m.cuts.find(c=>c.kind==='calcutta');
  const parts=[...districtUnits(m,south),...districtUnits(m,north),c.start];
  return [...new Set(parts.map(i=>m.A[i]))].filter(i=>m.D[i])
 }
 function locateParganas(group=''){
  const ids=parganasUnits().filter(i=>G.D[i]&&visibleProvince(m.D[i].p)&&
   (!group||m.D[i].origin===parganas+' · '+group));
  if(!ids.length){warn('Show the province containing 24 Parganas first.');return}
  if(solo&&ids.some(i=>m.D[i].p!==solo))switchScope(0);
  localOff();$('names').checked=true;pickMode('D');
  $('calJump').value='';$('calAlert').hidden=true;focusOn(ids)
 }
 // Projects saved before local outlines were added keep their single district
 // until the user chooses to split it. The change is undoable.
 function expandSaved(){
  try{
   const b=JSON.parse(JSON.stringify(m)),s=b.cuts.find(c=>c.kind==='calcutta').start;
   if(b.A[south]!==south||b.A[north]!==south||b.A[s]!==south||
      b.A.filter(i=>i===south).length!==3)throw Error();
   const p=b.D[south].p;
   b.A[north]=north;b.D[north]={p,n:parganas,division:'Presidency'};
   suburbs(b,s,p);splitParganas(b);
   if(!valid(b,key)||Object.keys(build(b,'D')).length!==Object.keys(b.D).length)throw Error();
   build(b,'S');
   checkpoint();m=boards[key].m=b;chosen=[];render();locateParganas()
  }catch{warn('Could not split this edited district. Try a fresh Calcutta view.')}
 }
 function sync(){
  const v=modeOf(key);
  for(const [e,t] of Object.entries(tabs))$(t).setAttribute('aria-pressed',String(v===e));
  $('calActive').hidden=!v;$('calAlert').hidden=true;
  if(!v)return;
  $('calJump').hidden=v!=='W';
  const legacy=m.A[north]===south&&m.A[south]===south&&!m.cuts.some(c=>c.id===south);
  $('parExpand').hidden=!legacy;$('parTools').hidden=legacy;
  const visibleGroups=new Set(parganasUnits().map(i=>m.D[i].origin));
  const choices=groups.filter(([group])=>visibleGroups.has(parganas+' · '+group));
  $('parJump').hidden=!choices.length;
  $('parJump').innerHTML='<option value="">Find subdivision…</option>'+choices.map(([n])=>'<option>'+esc(n)+'</option>').join('');
  $('calText').textContent=legacy?'Saved district outline. Splitting clears its district value.': 'Approximate outlines. Select 24 Parganas for all six subdivisions. Zoom in for local names.'+(v==='W'?' Choose a ward to see its name.':'');
  const selected=$('calJump').value;
  $('calJump').innerHTML='<option value="">All wards · Fit Calcutta</option>'+members().map(i=>'<option value="'+i+'">'+esc(m.D[i].n)+'</option>').join('');
  if(members().includes(+selected))$('calJump').value=selected
 }
 function warn(message){$('calAlert').hidden=false;$('calAlert').textContent=message}
 function zoomTo(id=0){
  const cityIds=members().filter(i=>G.D[i]);
  const ids=id&&cityIds.includes(id)?[id]:cityIds;
  if(!ids.length||!ids.some(i=>visibleProvince(m.D[i].p))){warn('Show the province containing Calcutta first.');return}
  if(solo&&ids.some(i=>m.D[i].p!==solo))switchScope(0);
  localOff();$('names').checked=true;pickMode('D');
  $('calJump').value=id?String(id):'';$('calAlert').hidden=true;
  const gs=ids.map(i=>G.D[i]),x=Math.min(...gs.map(g=>g.x0)),y=Math.min(...gs.map(g=>g.y0)),
   w=Math.max(...gs.map(g=>g.x1))-x,h=Math.max(...gs.map(g=>g.y1))-y;
  autoFit=false;cx=x+w/2;cy=y+h/2;
  const narrow=!id&&modeOf(key)==='C'&&canvas.clientWidth<canvas.clientHeight;
  if(narrow)cx+=3.8;
  const scale=id?.61:modeOf(key)==='W'?.88:modeOf(key)==='C'?(narrow?.49:.55):.7;
  z=scale*baseUnit()/Math.max(w/Math.max(1,canvas.clientWidth-24),h/Math.max(1,canvas.clientHeight-62));
  view()
 }
 function change(era){
  if(!Object.hasOwn(byEra,era))return;
  if(modeOf(key)===era){zoomTo();return}
  const base=root(key),dest=base+era;
  try{
   if(!boards[dest]){
    const original=boards[base]?.m||getBase(base),b=era?make(original,era):original;
    if(!valid(b,base))throw Error('Save the current project and try a fresh Calcutta view.');
    build(b,'D');build(b,'S');boards[dest]={m:b,past:[],next:[]}
   }
  }catch(e){warn(e.message);return}
  endAction();localOff();exploreLevel='P';chosen=[];autoFit=false;$('find').value='';
  key=dest;m=boards[key].m;
  if(solo&&!m.S[solo]){solo=0;scopeReturn=null}
  mode='D';$('lines').checked=true;$('names').checked=true;
  render();zoomTo()
 }
 // At city scale some neighbouring labels would fall outside the viewport.
 // Only move a label to a clear point inside its own visible polygon.
 const anchors={
  'Howrah':[6229.8,3699.6], '24 Parganas':[6245.3,3717.2],
  'Calcutta suburbs':[6243,3720], 'Thakurpukur Mahestola':[6222,3719],
  'Rajarhat':[6253,3697], 'Barrackpur - II':[6245,3689],
  'Sonarpur':[6253.25,3729], 'Sonar pur':[6253.25,3729]
 };
 function nearby(i,g,p){
  if(!modeOf(key)||z<68||Math.abs(cx-6237)>24||Math.abs(cy-3705)>24)return p;
  const n=m.D[i]?.n;
  if(!Object.hasOwn(anchors,n))return p;
  const w=canvas.clientWidth*unit/2,h=canvas.clientHeight*unit/2;
  const overZoom=p.x>cx+w-115*unit&&p.y>cy+h-218*unit;
  if(!overZoom&&Math.abs(cx-p.x)<w-45*unit&&Math.abs(cy-p.y)<h-16*unit)return p;
  const [x,y]=anchors[n],d=Math.min(distance(g,x,y),w-Math.abs(cx-x),h-Math.abs(cy-y));
  return d>1?{x,y,d}:p
 }
 // In a district overview the 52 individual names are too small to read.
 // Label each subdivision once. Zooming in restores the local names.
 const centres={
  'Alipore Sadar':[6298,3785],Barasat:[6286,3657],Barrackpore:[6257,3623],
  Basirhat:[6338,3711],Bongaon:[6328,3591],'Diamond Harbour':[6232,3857]
 };
 function overview(){
  if(!modeOf(key)||mode!=='D'||unit<.35||unit>2.2||solo)return null;
  const w=canvas.clientWidth*unit/2,h=canvas.clientHeight*unit/2;
  if(cx-w>6232||cx+w<6338||cy-h>3591||cy+h<3857)return null;
  const out=new Map(),areas=parganasUnits();
  for(const [name] of groups){
   const ids=areas.filter(i=>m.D[i].origin===parganas+' · '+name&&visibleProvince(m.D[i].p));
   if(!ids.length||ids.some(i=>m.pin.D.includes(i)))continue;
   const [x,y]=centres[name];
   const anchor=ids.find(i=>distance(G.D[i],x,y)>=0);
   if(!anchor)continue;
   for(const i of ids)out.set(i,i===anchor?{x,y,name}:null)
  }
  return out
 }
 function label(k,g,name,unit,measure){
  if(!m.D[k]?.level||m.D[k].level!=='wards')return name;
  const code=name.match(/^([0-9]{2}) /);
  if(!code)return name;
  const layout=fitLabel(g,name,'',measure);
  return layout.cap/unit<9?code[1]:name
 }
 function description(doc){
  if(modeOf(key))doc.insertAdjacentHTML('afterbegin','<desc>Calcutta, circa 1947. Approximate reconstruction from the 1941 census ward roster and an earlier ward diagram. Later suburban additions included in the undivided 24 Parganas. Subdivision outlines use later local boundaries and approximate census groupings. Other boundaries retain base geography.</desc>')
 }
 function consistent(k,b){
  const list=(b.cuts||[]).filter(c=>c.kind==='calcutta'),v=modeOf(k);
  return !v?!list.length:list.length===1&&list[0].id===city&&list[0].count===(v==='W'?34:2)
 }
 return {overview,nearby,consistent,make,root,modeOf,mount,change,zoomTo,sync,label,description}
})();
