# Source registry and verification notes

The machine-readable registry is [data/source-registry.json](../data/source-registry.json). It records provenance, reference period, product identity, licensing notes and unresolved limits. The source list below describes what each source can and cannot establish.

| Source | What was checked | What it supports | What it does not establish |
|---|---|---|---|
| [WBPCB / CSIR-NEERI Haldia report (March 2025)](https://www.wbpcb.gov.in/files/We-07-2025-07-48-23SA_EI_CC_Haldia_WBPCB_2025.pdf) | PDF metadata, Table 3.1, Table 4.1, Fig. 4.1 and monitoring methods; local SHA-256 in registry | Report-era station names, listed coordinates, monitoring methods and temporary study sites | Current operation, present-day status, coordinate survey accuracy or a current legal municipal boundary |
| [NITI Aayog / CSIR-NEERI Haldia report (December 2024)](https://www.niti.gov.in/node/1508) | Annexure B1, page B1-9 | Priyambada Housing Estate appears as a named WBPCB regulatory monitoring station | Coordinates or current operation |
| [Yadav et al. (2023), DOI 10.1007/s12524-022-01649-x](https://doi.org/10.1007/s12524-022-01649-x) | Primary article full text retrieved through [Europe PMC](https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9825091/fullTextXML) | Historical network geography and five additional urban campaign observations | A present-day permanent network; “309 days” describes validation at one accessible listed Bhawanipur location, not every campaign site |
| [WorldPop India 2020 UN-adjusted, metadata 36811](https://hub.worldpop.org/geodata/summary?id=36811) | Product metadata and downloaded raster inspected; filename, CRS, units and checksum in registry | A modelled 2020 population count surface, 30 arc-second cells, EPSG:4326, CC BY 4.0 | Exact current population or exposure; the suggested metadata ID 49674 is Angola, not India |
| [India Geodata AMRUT ULB boundaries](https://yashveeeeeeer.github.io/india-geodata/datasets/urban-wards/) | Downloaded distribution and Haldia feature inspected | A reproducible alternative Haldia study-domain polygon, WGS84 | Authoritative current legal municipal extent; the catalog lists CC0 but original-source redistribution terms need confirmation |
| [CPCB draft conceptual guidelines](https://cpcb.nic.in/displaypdf.php?id=c291cmNlYXBwb3J0aW9ubWVudHN0dWRpZXMucGRm#page=53) | Secondary contextual reference in supplied research; not used to assert Haldia-specific results | Context for neighbourhood-scale monitoring design | Validation of AIRTRACE's 1 km cells or Haldia coverage assumptions |

## Unverified items

WBPCB portal leads `dxaqms-107`, `dxaqms-111`, `dxaqms-112` and `dxaqms-115` still lack a verified coordinate crosswalk and dated operational evidence. Official municipal geometry was not retrieved. No land-cover layer was integrated. See [the evidence reconciliation](research/EVIDENCE_RECONCILIATION.md) and [spatial provenance](SPATIAL_DATA_PROVENANCE.md).
