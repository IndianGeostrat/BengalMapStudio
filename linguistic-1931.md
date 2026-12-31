# Linguistic provinces from the 1931 mother-tongue returns

Open [United India · 1931](https://indiangeostrat.github.io/IndianMapStudio/districts.html?preset=1931) or [Extended United India · 1931](https://indiangeostrat.github.io/IndianMapStudio/districts.html?preset=1931&layout=extended). The original Linguistic and Standard layouts have separate boards. Choose **Explore 1931 census data** to look up a studio district, a period place name, or a leading language. Expand any result to see the evidence.

These are editable proposals on Indian Map Studio’s modern mesh. The census counted mother tongues. It did not draw the provinces shown here. Even a solid line uses approximate modern geography.

## How to read the map

- A solid boundary uses the leading named return in the matched area on each side.
- A dashed boundary touches at least one unit that retains its earlier assignment because the evidence cannot resolve a local boundary. The toggle hides those markings without changing the assignments.
- A plurality means the largest return accounted for half or less of the transcribed total. A difference of less than one percentage point between the first two returns was treated as inconclusive. That threshold is an editorial choice.
- Province names are studio labels. They can cover related named varieties, such as Marwari in Rajasthan. The evidence panel retains the transcribed language name. A province label does not imply a uniform language throughout the province.
- The source panel documents the starting reconstruction. Edits, split districts and new states do not produce new 1931 measurements.

## Method

1. Use Table XV, Part I for mother tongues. Exclude subsidiary languages and printed totals that duplicate constituent rows. Use the regional tables where available and the imperial entries for Delhi and Coorg.
2. Compare the studio units with the district correspondence in the transcription project. An initial 32 × 32 grid of points in each studio shape located candidate geographic groups in the source projection. Check split and grouped areas separately. Only the studio’s own outlines are drawn.
3. Where possible, use individual historical returns within a geographic group. For example, separate Sibsagar from Cachar and Sylhet, and distinguish Manbhum, Hazaribagh and Singhbhum. When several returns are listed together, they are candidates for the area, not a sum. Use the leading named language when the candidates support one province. Retain the old assignment where a modern boundary makes that inference unreliable.
4. Keep the original provinces where combined returns such as Hindustani do not distinguish local languages. The Burma tables report groups. The extra areas outside the usable census coverage also keep their existing assignments. Missing data never imply zero speakers.
5. Use the sum of transcribed leaf counts within each historical return as the denominator. The viewer shows the leading count and, when available, the runner-up. Calculated entries carry a dagger. Damaged scans, conflicting totals and gaps in the historical correspondence limit the evidence. A source area may appear under several modern districts. Never add the same return more than once.

## What changes

Both options reassign 109 existing administrative units relative to the earlier linguistic layouts. The core contains 1,032 units in 49 proposed provinces. The extended map contains 1,223 units in 79 proposed provinces. In the core, 675 units follow a leading return, including 566 whose prior assignment already agreed. The remaining 357 retain their prior assignment. The 191 additional units in the extended view retain earlier assignments as well.

| Historical area | Leading entry | How it affects the proposal |
| --- | --- | --- |
| Manipur State | Manipuri (Meithei), 279,181 of 445,606 | The state-level result guides the Manipur province. It cannot distinguish the valley from the hills. |
| Goalpara | Bengali, 476,433 of 882,748 | The historical district guides the matched units in the 1931 layout. The Standard map keeps its own Bengal boundary. |
| Tripura State | Bengali, 160,310 of 382,450 | A plurality guides the whole historical state. This is not evidence of a Bengali majority in every subdivision. |
| Montgomery | Lahnda or Western Punjabi, 535,356 of 999,772 | Okara, Pakpattan and Sahiwal follow the West Punjab grouping. |

## Records and sources

The file [linguistic-1931.js](linguistic-1931.js) contains the lookup tables used in the editor. Each district record gives the proposed province, decision category, source IDs and prior province. The internal Bengal ID is 14 in the shared data and 3 on the core map. Each source ID identifies the volume, area, leading entry, count, transcribed total, scan leaf, printed page, second entry, second count and transcription mark.

- [Census of India, 1931, Imperial Tables, Vol. I Part II](https://censusindia.gov.in/nada/index.php/catalog/31043), [Assam](https://censusindia.gov.in/nada/index.php/catalog/32442) and [Bengal and Sikkim](https://censusindia.gov.in/nada/index.php/catalog/32437). The viewer links to scans of the corresponding volumes.
- [Transcribed regional Table XV](https://kmlawson.github.io/playground-india-language/regional.html) and [methods, district relationships and qualifications](https://github.com/kmlawson/playground-india-language/blob/96ae2ccc6f54f929bd8913c63edd52966510a26a/docs/regional.md). The transcription and crosswalk are available under [CC0](https://github.com/kmlawson/playground-india-language/blob/96ae2ccc6f54f929bd8913c63edd52966510a26a/LICENSE). Revision `96ae2ccc6f54f929bd8913c63edd52966510a26a` supplies the facts in this version.
- The reference geography used in checking candidates is described in the transcription project’s licence, including Runfola et al. (2020), [geoBoundaries](https://doi.org/10.1371/journal.pone.0231866). No reference polygons are shipped with this layout. The editor’s **Sources & limits** lists the original studio mesh credits.
- District histories for [Kokrajhar](https://kokrajhar.assam.gov.in/about-us/history), [Bongaigaon](https://bongaigaon.assam.gov.in/sites/default/files/public_utility/districtcensushandbook_compressed_1.pdf) and [Dhanbad](https://censusindia.gov.in/nada/index.php/catalog/553/download/1860/DH_2011_2009_PART_B_DCHB_DHANBAD.pdf) help explain the use of earlier district returns.
