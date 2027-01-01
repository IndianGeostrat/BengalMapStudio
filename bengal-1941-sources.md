# United Bengal constituency map

[Open the editor](https://indiangeostrat.github.io/IndianMapStudio/bengal-constituencies-1947.html) · [Edit a district map](https://indiangeostrat.github.io/IndianMapStudio/districts.html?preset=standard&province=United+Bengal)

The [1947 election](https://indiangeostrat.github.io/IndianMapStudio/bengal-constituencies-1947.html?year=1947) starts with 700 seats. The [2026 election](https://indiangeostrat.github.io/IndianMapStudio/bengal-constituencies-1947.html?year=2026) starts with 3,000 seats. Both are hypothetical and open with blank results on first use. Each year saves its own draft. The original automatic 350-seat draft moves to 700 if it has no seat overrides or manual allocations. Explicitly imported files retain their own assembly size.

 The 39 base areas come from the supplied United-Bengal-map.svg in Geostrat's district coordinates. The name Burdwan corrects the SVG label “Budwan”. Barisal uses the Bakarganj figure. Tipperah is distinct from Tripura State. The earlier two extended layouts remain available as legacy choices. Old scenario JSON files can be imported in Display.

## 1947 census basis

The 28 districts of Bengal sum to 60,306,525 before metro separation. The table shows the population weights before transferring urban populations. These weights model representation, not measured turnout or votes.

| Map area | 1941 population weight | Reference area |
|---|---:|---|
| 24 Parganas | 3,536,386 | Bengal |
| Bankura | 1,289,640 | Bengal |
| Barisal | 3,549,010 | Bakarganj |
| Birbhum | 1,048,317 | Bengal |
| Bogra | 1,260,463 | Bengal |
| Burdwan | 1,890,732 | Bengal |
| Cachar Plains | 603,820 | Silchar 437,284 + Hailakandi 166,536 |
| Calcutta | 2,108,891 | Calcutta district before urban additions |
| Chittagong | 2,153,296 | Bengal |
| Chittagong Hill Tracts | 247,053 | Bengal |
| Cooch Behar | 640,842 | Cooch Behar State |
| Dacca | 4,222,143 | Bengal |
| Darjeeling | 376,369 | Bengal |
| Dhalbhum | 533,402 | Singhbhum, Dhalbhum subdivision |
| Dhubri | 715,924 | Goalpara, Dhubri Sadar subdivision |
| Dinajpur | 1,926,833 | Bengal |
| Faridpur | 2,888,803 | Bengal |
| Hooghly | 1,377,729 | Bengal |
| Howrah | 1,490,304 | Bengal |
| Jalpaiguri | 1,089,513 | Bengal |
| Jamtara | 271,888 | Santal Parganas, Jamtara subdivision |
| Jessore | 1,828,216 | Bengal |
| Khulna | 1,943,218 | Bengal |
| Malda | 1,232,618 | Bengal |
| Midnapore | 3,190,647 | Bengal |
| Murshidabad | 1,640,530 | Bengal |
| Mymensingh | 6,023,758 | Bengal |
| Nadia | 1,759,846 | Bengal |
| Noakhali | 2,217,402 | Bengal |
| Pabna | 1,705,072 | Bengal |
| Pakur | 279,339 | Santal Parganas, Pakaur subdivision |
| Purulia | 1,449,248 | Manbhum Sadr subdivision |
| Rajshahi | 1,571,750 | Bengal |
| Rangpur | 2,877,847 | Bengal |
| Saraikela | 154,844 | Seraikela State |
| Sylhet | 3,116,602 | Assam |
| Tipperah | 3,860,139 | Tippera |
| Tripura | 513,010 | Tripura State |

Rohang uses an editable proxy of approximately 230,000 for Maungdaw and Buthidaung together. The available township figures are about 140,000 and 90,000 in **1931**. This estimate is separate from Census of India 1941. [J. P. Leider, The Chittagonians in Colonial Arakan, pp. 43–45 of the PDF](https://www.networkmyanmar.org/ESW/Files/PS_40%2C_Chapter_6%2C_Leider_Chittagonians.pdf#page=43).

## Calcutta city district

Calcutta is the only city shown separately. In 2026 the editor uses the Kolkata district polygon from the 110-district map, labelled Calcutta. In 1947 its default outline is the Calcutta district on the supplied map, weighted at 2,108,891. The inset enlarges the same constituency. Dacca and Chittagong retain their cities. Jamshedpur stays with Dhalbhum (Singhbhum on the legacy maps). In a 1947 scenario using the standard 110-district import, the portion of modern Kolkata outside the census city votes with South 24 Parganas. This avoids a second city seat.

The optional 1947 setting **Include Calcutta’s urban belt** uses a weight of 3,265,595. It combines Calcutta district, Howrah city and Bally (429,689) and 727,015 from 24 Parganas. The latter combines Tollygunge, South Suburban, Garden Reach, Baranagar, Kamarhati, Barrackpore town and cantonment, Titagarh, Garulia, North Barrackpore, Panihati, Khardah, South Dum-Dum, Dum-Dum, North Dum-Dum, Naihati, Halisahar, Bhatpara and Kanchrapara. The corresponding weights are deducted from Howrah and 24 Parganas.

The wider footprint combines approximate local boundaries for Kolkata, Howrah, Bally Jagachha and Barrackpur I–II. The main map clips it to the selected territory. The inset shows the full outline. These hypothetical seats do not establish official constituency or municipal limits.

## Parties and results

New maps start with a blank result and 20 editable entries, including Independents. The party names, affiliations and leaders belong to an alternative history. CPI and CPB have separate entries. BLP is Bengal Labour Party and BLPB is the Bolshevik–Leninist Party of Bengal. Additional choices, including older regional lists, are available under **Parties → More parties**.

The sample presets divide the earlier fictional group totals between individual parties. They do not use the census to predict votes. The population data determines representation and weights the reported vote shares. The original browser draft remains in its previous storage slot. When loading an old map with separate cities on a built-in geography, the editor combines reported vote shares using population weights. Keep the original JSON for the old city breakdown or any custom city results.

## Changing the map

Choose a province containing Calcutta in the district editor, make your edits and select **Use these districts for elections**. This transfers the current outlines and names locally to the election tab. Send again after a change. Alternatively import a labelled Geostrat square district SVG. Switching back to **United Bengal** restores the default geometry for that year. Imported map shapes are saved with scenario JSON.

For changed boundaries, the editor estimates population by area overlap with that year's reference districts, using horizontal strips in studio coordinates. It sets aside Calcutta’s population before redistributing the remaining district weights. It treats near-complete coverage as complete to handle small coastline and boundary differences. Very narrow city-edge remnants are folded into the city display. This assumes uniform population within each source area. Check estimates in the District tab and enter better weights when available. Areas outside the crosswalk may have no weight and receive only the one-seat minimum.

The automatic allocation protects one seat for each constituency below quota, then distributes remaining seats proportionally using the largest remainders. The selected party formula operates inside each constituency. Manual inputs can change the assembly total. Vote shares are weighted by the population of reporting constituencies. Open dots indicate seats without a result. All preset votes, including those inherited from a parent district, are hypothetical.

## Sources

- [Census of India, 1941, Bengal, Part II](https://censusindia.gov.in/nada/index.php/catalog/28411/download/31593/49044_1941_TAB.pdf) — Imperial Tables I, IV and V and Provincial Table I.
- [Census of India, 1941, Assam, Vol. IX](https://censusindia.gov.in/nada/index.php/catalog/32418/download/35599/140417_1941.pdf) — district and subdivision totals.
- [Census of India, 1941, Bihar, Vol. VII](https://censusindia.gov.in/nada/index.php/catalog/32416/download/35597/20761_1941_TAB.pdf) — district, subdivision and town tables.
- [Census of India, 1941, India, Vol. I](https://censusindia.gov.in/nada/index.php/catalog/32422/download/35603/21325_1941_TAB.pdf) — city populations.
- Geostrat Map Studio district and local layers, including [India Geodata](https://github.com/yashveeeeeeer/india-geodata/tree/main/data/administrative) and [Bangladesh Bureau of Statistics / OCHA COD-AB Bangladesh](https://data.humdata.org/dataset/cod-ab-bgd) via [Bangladesh Atlas](https://github.com/rahmanziaur/bd/blob/main/data/geo/upazilas.geojson) ([CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/)). Local outlines were simplified, combined and projected into Geostrat coordinates.

## 2026 population estimates

The default is Geostrat Map Studio’s standard United Bengal map with 110 district and township areas. It has an estimated population of **296,930,000** and **3,000 seats**. These figures model the population in the mapped territory using real-world demographic data. They do not predict migration or birth rates under an alternative political history. Use **District** to edit an estimate. **Results → District seats CSV** exports the current weights and allocations. **Display → District seats → Seat counts** prints numbers in place of dots.

| Part of the map | Areas | Estimated population | Seats |
|---|---:|---:|---:|
| West Bengal | 23 | 98,579,000 | 996 |
| Bangladesh | 64 | 177,817,000 | 1,796 |
| Assam | 8 | 8,696,000 | 87 |
| Rakhine | 2 | 318,000 | 3 |
| Jharkhand | 5 | 7,261,000 | 75 |
| Tripura | 8 | 4,259,000 | 43 |
| **Total** | **110** | **296,930,000** | **3,000** |

### How to reproduce the estimates

- **Bangladesh** uses 2011 and 2022 district populations. Multiply each 2022 count by the ratio of 2022 to 2011 raised to the power 4/11. Scale the 64 results together to the 2026 national projection of 177,818,044. The 2022 baseline totals 165,158,616. Dhaka and Nilphamari use 14,734,025 and 2,092,567 respectively. Fast-growing urban districts have greater uncertainty.
- **India** uses 2011 populations adjusted to the editor's boundaries. For each district multiply its 2011 base by (1 + the 2001–11 district growth rate as a fraction) raised to 0.75. The exponent carries half the historical growth differential forward over 15 years to moderate the effect of older trends. Districts created after 2011 use their parent district trend.
- **West Bengal and Tripura** are scaled to projected state totals of 100,522,000 and 4,260,000. The West Bengal calculation includes all 3,007,134 residents of undivided Uttar Dinajpur when fitting the state, then retains only the 1,337,239 baseline in the map. Siliguri is included in Darjeeling. Kalimpong is separate.
- **Assam and Jharkhand** have only partial coverage. Scale each district trend by the corresponding state projection divided by the state's 2011 population and by its historical trend factor raised to 0.75. The projection pairs are 31,205,576 to 36,717,000 for Assam and 32,988,134 to 40,958,000 for Jharkhand. Their 2001–11 growth rates are 17.07% and 22.42%. Bongaigaon's 344,708 base excludes Boitamari and Srijangram, in line with the editor outline. Saraikela excludes Kuchai and Kharsawan. Chas and Chandankiyari use their combined subdistrict population.
- **Maungdaw and Buthidaung** carry forward the approximate 2019 township figures of 112,000 and 206,000 as placeholders. Conflict and displacement make the number of residents in 2026 especially uncertain. These are the two lowest-confidence weights. Replace them in the District tab if better figures are available.
- Round to the nearest thousand before seat allocation. Each district has at least one seat. After fixing any below-quota district at one, recalculate quotas among remaining districts. Allocate whole quotas and distribute leftover seats in descending order of fractional remainder. The same apportionment rule applies to both years.

### Sources for 2026

- [Census of India data tables](https://censusindia.gov.in/census.website/data/census) and the [National Health Profile 2022, table 1.1.3](https://cbhidghs.mohfw.gov.in/sites/default/files/2024-09/national-health-profile-2022.pdf#page=48) for population baselines and state controls. [Tripura projection and pooling method](https://populationindia.com/states/tripura/).
- Census growth tables for [West Bengal](https://www.shyaminstitute.in/pre-demog_india.pdf#page=157), [Assam](https://www.census2011.co.in/census/state/districtlist/assam.html), [Jharkhand](https://www.census2011.co.in/census/state/districtlist/jharkhand.html) and [Tripura](https://www.census2011.co.in/census/state/districtlist/tripura.html). West Bengal uses preliminary decadal rates and final 2011 population bases.
- [Bangladesh Bureau of Statistics, 2022 census](https://bbs.portal.gov.bd/site/page/b432a7e5-8b4d-4dac-a76c-a9be4e85828c), [district table](https://www.mediabangladesh.net/largest-districts-in-bangladesh-by-population/), [district cross-check](https://www.scribd.com/document/744921450/District-wise-Population-1) and [UN World Population Prospects 2024](https://population.un.org/wpp/) as [tabulated for Bangladesh](https://statisticstimes.com/demographics/country/bangladesh-population.php).
- [International Crisis Group, Breaking Away, note 1](https://progressivevoicemyanmar.org/wp-content/uploads/2024/08/Breaking-Away-The-Battle-for-Myanmars-Rakhine-State-%E2%80%A6.pdf#page=10) for the 2019 township profiles.
- [Map data and calculation](bengal-2026-map.js) includes the input weights, parent growth rates and district paths. The party preset crosswalk only affects fictional vote examples.

### Default 2026 district allocation

| District | 2011 population | 2022 count or 2001–11 growth | 2026 estimate | Seats |
|---|---:|---:|---:|---:|
| Alipurduar | 1,491,250 | 13.77% | 1,638,000 | 17 |
| Bagerhat | 1,476,090 | 1,613,079 | 1,705,000 | 17 |
| Bandarban | 388,335 | 481,109 | 532,000 | 5 |
| Bankura | 3,596,674 | 12.64% | 3,922,000 | 40 |
| Barguna | 892,781 | 1,010,530 | 1,082,000 | 11 |
| Barishal | 2,324,310 | 2,570,450 | 2,728,000 | 28 |
| Bhola | 1,776,795 | 1,932,514 | 2,039,000 | 21 |
| Birbhum | 3,502,404 | 16.15% | 3,908,000 | 39 |
| Bogura | 3,400,874 | 3,734,300 | 3,953,000 | 40 |
| Bongaigaon | 344,708 | 20.59% | 415,000 | 4 |
| Brahmanbaria | 2,840,498 | 3,306,559 | 3,575,000 | 36 |
| Buthidaung | — | 2019 proxy | 206,000 | 2 |
| Cachar | 1,736,617 | 20.19% | 2,084,000 | 21 |
| Chandpur | 2,416,018 | 2,635,748 | 2,784,000 | 28 |
| Chapainawabganj | 1,647,521 | 1,835,527 | 1,953,000 | 20 |
| Chas & Chandankiyari | 1,043,640 | 16.01% | 1,245,000 | 13 |
| Chattogram | 7,616,352 | 9,169,464 | 10,037,000 | 101 |
| Chirang | 482,162 | 11.34% | 546,000 | 5 |
| Chuadanga | 1,129,015 | 1,234,066 | 1,304,000 | 13 |
| Cooch Behar | 2,819,086 | 13.86% | 3,099,000 | 31 |
| Cox's Bazar | 2,289,990 | 2,823,265 | 3,117,000 | 31 |
| Cumilla | 5,387,288 | 6,212,216 | 6,694,000 | 68 |
| Dakshin Dinajpur | 1,676,276 | 11.16% | 1,810,000 | 18 |
| Darjeeling | 1,595,181 | 14.47% | 1,761,000 | 18 |
| Dhaka | 12,043,977 | 14,734,025 | 16,222,000 | 164 |
| Dhalai | 378,230 | 22.85% | 462,000 | 5 |
| Dhubri | 1,394,144 | 24.44% | 1,717,000 | 17 |
| Dinajpur | 2,990,128 | 3,315,238 | 3,522,000 | 36 |
| East Singhbhum | 2,293,919 | 15.68% | 2,730,000 | 28 |
| Faridpur | 1,912,969 | 2,162,876 | 2,314,000 | 23 |
| Feni | 1,437,371 | 1,648,896 | 1,773,000 | 18 |
| Gaibandha | 2,379,255 | 2,562,232 | 2,693,000 | 27 |
| Gazipur | 3,403,912 | 5,263,474 | 6,310,000 | 64 |
| Gomati | 441,538 | 14.15% | 510,000 | 5 |
| Gopalganj | 1,172,415 | 1,295,053 | 1,374,000 | 14 |
| Habiganj | 2,089,001 | 2,358,886 | 2,523,000 | 25 |
| Hailakandi | 659,296 | 21.45% | 797,000 | 8 |
| Hooghly | 5,519,145 | 9.49% | 5,892,000 | 59 |
| Howrah | 4,850,029 | 13.31% | 5,312,000 | 54 |
| Jalpaiguri | 2,381,596 | 13.77% | 2,616,000 | 26 |
| Jamalpur | 2,292,674 | 2,499,737 | 2,639,000 | 27 |
| Jamtara | 791,042 | 21.12% | 974,000 | 10 |
| Jashore | 2,764,547 | 3,076,849 | 3,273,000 | 33 |
| Jhalokati | 682,669 | 661,161 | 669,000 | 7 |
| Jhargram | 1,136,548 | 14.44% | 1,254,000 | 13 |
| Jhenaidah | 1,771,304 | 2,005,849 | 2,147,000 | 22 |
| Joypurhat | 913,768 | 956,430 | 995,000 | 10 |
| Kalimpong | 251,642 | 14.47% | 278,000 | 3 |
| Khagrachhari | 613,917 | 714,119 | 772,000 | 8 |
| Khowai | 327,564 | 12.57% | 374,000 | 4 |
| Khulna | 2,318,527 | 2,613,385 | 2,793,000 | 28 |
| Kishoreganj | 2,911,907 | 3,267,630 | 3,486,000 | 35 |
| Kokrajhar | 887,142 | 5.21% | 963,000 | 10 |
| Calcutta | 4,496,694 | -1.88% | 4,421,000 | 45 |
| Kurigram | 2,069,273 | 2,329,161 | 2,488,000 | 25 |
| Kushtia | 1,946,838 | 2,149,692 | 2,280,000 | 23 |
| Lakshmipur | 1,729,188 | 1,938,111 | 2,067,000 | 21 |
| Lalmonirhat | 1,256,099 | 1,428,406 | 1,531,000 | 15 |
| Madaripur | 1,165,952 | 1,293,027 | 1,374,000 | 14 |
| Magura | 918,419 | 1,033,115 | 1,103,000 | 11 |
| Malda | 3,988,845 | 21.50% | 4,604,000 | 46 |
| Manikganj | 1,392,867 | 1,558,024 | 1,660,000 | 17 |
| Maulvibazar | 1,919,062 | 2,123,445 | 2,254,000 | 23 |
| Maungdaw | — | 2019 proxy | 112,000 | 1 |
| Meherpur | 655,392 | 705,356 | 741,000 | 7 |
| Munshiganj | 1,445,660 | 1,625,418 | 1,735,000 | 17 |
| Murshidabad | 7,103,807 | 21.07% | 8,177,000 | 83 |
| Mymensingh | 5,110,272 | 5,899,052 | 6,359,000 | 64 |
| Nadia | 5,167,600 | 12.24% | 5,620,000 | 57 |
| Naogaon | 2,600,157 | 2,784,598 | 2,921,000 | 29 |
| Narail | 721,668 | 788,673 | 833,000 | 8 |
| Narayanganj | 2,948,217 | 3,909,138 | 4,432,000 | 45 |
| Narsingdi | 2,224,944 | 2,584,452 | 2,792,000 | 28 |
| Natore | 1,706,673 | 1,859,921 | 1,963,000 | 20 |
| Netrakona | 2,229,642 | 2,324,856 | 2,415,000 | 24 |
| Nilphamari | 1,834,231 | 2,092,567 | 2,246,000 | 23 |
| Noakhali | 3,108,083 | 3,625,252 | 3,923,000 | 40 |
| North 24 Parganas | 10,009,781 | 12.86% | 10,931,000 | 110 |
| North Tripura | 417,441 | 17.44% | 492,000 | 5 |
| Pabna | 2,523,179 | 2,909,622 | 3,135,000 | 32 |
| Pakur | 900,422 | 28.33% | 1,158,000 | 12 |
| Panchagarh | 987,644 | 1,179,843 | 1,288,000 | 13 |
| Paschim Bardhaman | 2,882,031 | 12.01% | 3,129,000 | 32 |
| Paschim Medinipur | 4,776,909 | 14.44% | 5,271,000 | 53 |
| Patuakhali | 1,535,854 | 1,727,254 | 1,844,000 | 19 |
| Pirojpur | 1,113,257 | 1,198,193 | 1,259,000 | 13 |
| Purba Bardhaman | 4,835,532 | 12.01% | 5,251,000 | 53 |
| Purba Medinipur | 5,095,875 | 15.32% | 5,655,000 | 57 |
| Purulia | 2,930,115 | 15.43% | 3,254,000 | 33 |
| Rajbari | 1,049,778 | 1,189,821 | 1,274,000 | 13 |
| Rajshahi | 2,595,197 | 2,915,013 | 3,111,000 | 31 |
| Rangamati | 595,979 | 647,587 | 683,000 | 7 |
| Rangpur | 2,881,086 | 3,169,615 | 3,358,000 | 34 |
| Saraikela | 912,094 | 25.47% | 1,154,000 | 12 |
| Satkhira | 1,985,959 | 2,196,581 | 2,331,000 | 24 |
| Sepahijala | 479,975 | 12.57% | 549,000 | 5 |
| Shariatpur | 1,155,824 | 1,294,561 | 1,380,000 | 14 |
| Sherpur | 1,358,325 | 1,501,853 | 1,594,000 | 16 |
| Sirajganj | 3,097,489 | 3,357,708 | 3,538,000 | 36 |
| South 24 Parganas | 8,161,961 | 18.05% | 9,219,000 | 93 |
| South Salmara Mancachar | 555,114 | 24.44% | 684,000 | 7 |
| South Tripura | 430,751 | 14.15% | 497,000 | 5 |
| Sribhumi | 1,228,686 | 21.90% | 1,490,000 | 15 |
| Sunamganj | 2,467,968 | 2,695,495 | 2,848,000 | 29 |
| Sylhet | 3,434,188 | 3,857,037 | 4,117,000 | 42 |
| Tangail | 3,605,083 | 4,037,608 | 4,305,000 | 43 |
| Thakurgaon | 1,390,042 | 1,533,894 | 1,627,000 | 16 |
| Unakoti | 276,506 | 17.44% | 326,000 | 3 |
| Uttar Dinajpur (remainder) | 1,337,239 | 22.90% | 1,557,000 | 16 |
| West Tripura | 918,200 | 12.57% | 1,049,000 | 11 |
