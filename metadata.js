// Legacy repository data has no documented external provenance.
const DATASETS = {
  wbpcb2025: {
    id:'wbpcb2025', name:'CSIR-NEERI / WBPCB Haldia study station table',
    sourceUrl:'https://www.wbpcb.gov.in/files/We-07-2025-07-48-23SA_EI_CC_Haldia_WBPCB_2025.pdf',
    publisher:'CSIR-NEERI, sponsored by WBPCB', acquired:'2026-12-24',
    referencePeriod:'March 2025 report, Table 3.1', units:'decimal degrees',
    crs:'EPSG:4326 assumed from reported latitude and longitude',
    resolution:'Reported point coordinates; positional accuracy unspecified',
    license:'Reuse terms not established',
    processing:'Registry preserves Table 3.1 rows and Table 4.1 study sites. The default spatial baseline uses three report-listed coordinates. Paranchak is reserved for a boundary-uncertainty scenario.',
    limitations:'Current operation, exact siting, instrument equivalence and legal boundary membership are unverified. Duplicate and conflicting acquisition labels are retained.',
    verification:'Primary PDF inspected. Coordinates are report-listed and not field verified.', version:'3'
  },
  wbpcb2025ward2022: {
    id:'wbpcb2025ward2022',name:'Municipal 2022 estimates in WBPCB study',
    sourceUrl:'https://www.wbpcb.gov.in/files/We-07-2025-07-48-23SA_EI_CC_Haldia_WBPCB_2025.pdf',
    publisher:'CSIR-NEERI / WBPCB, citing Haldia Municipality',acquired:'2026-12-24',
    referencePeriod:'2022',units:'persons',crs:'not applicable',
    resolution:'Ward labels only, no geometries',license:'Not established',
    processing:'Transcribed Table 2.1 2022 population column',
    limitations:'Municipal estimates. Boundary geometry and crosswalk unavailable. Reference only.',
    verification:'primary report transcription',version:'1'
  },
  legacy: {
    id:'legacy', name:'AIRTRACE legacy scenario', sourceUrl:null, publisher:null,
    acquired:'2026-12-24', referencePeriod:null, units:'degrees, metres, illustrative persons and ordinal scores',
    crs:'EPSG:4326', resolution:'Point locations; no surveyed spatial resolution',
    license:'Unspecified in repository', processing:'Copied from repository commit 29de2b1; no external verification',
    limitations:'Coordinates, station types, population proxies and scores are unverified. No observations.',
    verification:'unverified', version:'1'
  }
};
if (typeof module === 'object' && module.exports) module.exports = DATASETS;
