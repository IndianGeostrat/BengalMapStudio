# United Bengal constituency map

[Open the editor](https://indiangeostrat.github.io/IndianMapStudio/bengal-constituencies-1947.html) · [Edit a district map](https://indiangeostrat.github.io/IndianMapStudio/districts.html?preset=standard&province=United+Bengal)

This hypothetical assembly starts with 350 seats and no results. The 39 base areas come from the supplied United-Bengal-map.svg in Geostrat's district coordinates. The name Burdwan corrects the SVG label “Budwan”. Barisal uses the Bakarganj figure. Tipperah is distinct from Tripura State. The earlier two extended layouts remain available as legacy choices. Old scenario JSON files can be imported in Display.

## Census basis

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

Calcutta is the only city shown separately. Its default outline is the Calcutta district on the supplied map, weighted at 2,108,891. The inset enlarges the same constituency. Dacca and Chittagong retain their cities. Jamshedpur stays with Dhalbhum (Singhbhum on the legacy maps). On the standard 110-district import, the portion of modern Kolkata outside the census city votes with South 24 Parganas. This avoids a second city seat.

The optional **Include Calcutta’s urban belt** setting uses a weight of 3,265,595. It combines Calcutta district, Howrah city and Bally (429,689) and 727,015 from 24 Parganas. The latter combines Tollygunge, South Suburban, Garden Reach, Baranagar, Kamarhati, Barrackpore town and cantonment, Titagarh, Garulia, North Barrackpore, Panihati, Khardah, South Dum-Dum, Dum-Dum, North Dum-Dum, Naihati, Halisahar, Bhatpara and Kanchrapara. The corresponding weights are deducted from Howrah and 24 Parganas.

The wider footprint combines approximate local boundaries for Kolkata, Howrah, Bally Jagachha and Barrackpur I–II. The main map clips it to the selected territory. The inset shows the full outline. These hypothetical seats do not establish official constituency or municipal limits.

## Parties and results

New maps start with a blank result and 20 editable entries, including Independents. The party names, affiliations and leaders belong to an alternative history. CPI and CPB have separate entries. BLP is Bengal Labour Party and BLPB is the Bolshevik–Leninist Party of Bengal. Additional choices, including older regional lists, are available under **Parties → More parties**.

The sample presets divide the earlier fictional group totals between individual parties. They do not use the census to predict votes. The 1941 figures weight constituencies only. The original browser draft remains in its previous storage slot. When loading an old map with separate cities on a built-in geography, the editor combines reported vote shares using population weights. Keep the original JSON for the old city breakdown or any custom city results.

## Changing the map

Choose a province containing Calcutta in the district editor, make your edits and select **Use these districts for elections**. This transfers the current outlines and names locally to the election tab. Send again after a change. Alternatively import a labelled Geostrat square district SVG. Switching back to **United Bengal** restores the supplied geometry. Imported map shapes are saved with scenario JSON.

For changed boundaries, the editor estimates population by area overlap with the reference districts, using horizontal strips in studio coordinates. It sets aside Calcutta’s population before redistributing the remaining district weights. It treats near-complete coverage as complete to handle small coastline and boundary differences. Very narrow city-edge remnants are folded into the city display. This assumes uniform population within each source area. Check estimates in the District tab and enter better weights when available. Areas outside the crosswalk may have no weight and receive only the one-seat minimum.

The automatic allocation protects one seat for each constituency below quota, then distributes remaining seats proportionally using the largest remainders. The selected party formula operates inside each constituency. Manual inputs can change the assembly total. Vote shares are weighted by the population of reporting constituencies. Open dots indicate seats without a result. All preset votes, including those inherited from a parent district, are hypothetical.

## Sources

- [Census of India, 1941, Bengal, Part II](https://censusindia.gov.in/nada/index.php/catalog/28411/download/31593/49044_1941_TAB.pdf) — Imperial Tables I, IV and V and Provincial Table I.
- [Census of India, 1941, Assam, Vol. IX](https://censusindia.gov.in/nada/index.php/catalog/32418/download/35599/140417_1941.pdf) — district and subdivision totals.
- [Census of India, 1941, Bihar, Vol. VII](https://censusindia.gov.in/nada/index.php/catalog/32416/download/35597/20761_1941_TAB.pdf) — district, subdivision and town tables.
- [Census of India, 1941, India, Vol. I](https://censusindia.gov.in/nada/index.php/catalog/32422/download/35603/21325_1941_TAB.pdf) — city populations.
- Geostrat Map Studio district and local layers, including [India Geodata](https://github.com/yashveeeeeeer/india-geodata/tree/main/data/administrative) and [Bangladesh Bureau of Statistics / OCHA COD-AB Bangladesh](https://data.humdata.org/dataset/cod-ab-bgd) via [Bangladesh Atlas](https://github.com/rahmanziaur/bd/blob/main/data/geo/upazilas.geojson) ([CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/)). Local outlines were simplified, combined and projected into Geostrat coordinates.
