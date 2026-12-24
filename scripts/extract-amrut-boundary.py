"""Extract the single documented Haldia ULB from the AMRUT GeoJSONL edition."""
import argparse
import hashlib
import json
from pathlib import Path

parser=argparse.ArgumentParser()
parser.add_argument("--input",required=True,help="Extracted WB_AMRUT_ULBs.geojsonl")
parser.add_argument("--output",default="data/boundary/haldia-amrut-ulb.geojson")
args=parser.parse_args()
source=Path(args.input)
sha=hashlib.sha256(source.read_bytes()).hexdigest()
expected="fb4b095e7d517ef3eb7535ee0d44692b5c363e15060d88441228969c1e2e458e"
if sha!=expected:
    raise SystemExit("Source checksum differs from the audited edition; review before use")
matches=[]
with source.open(encoding="utf-8") as f:
    for line in f:
        feature=json.loads(line)
        p=feature.get("properties",{})
        if p.get("ULB_Code")=="250234" and p.get("MUN_ID")=="250234_0000001":
            matches.append(feature)
if len(matches)!=1:
    raise SystemExit("Expected exactly one Haldia municipal boundary")
Path(args.output).write_text(json.dumps(matches[0],separators=(",",":"),
    ensure_ascii=False)+"\n",encoding="utf-8")
