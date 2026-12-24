"""Extract supplied claims for review. Classification is conservative and never imports data."""
from pathlib import Path
import re, json, csv, io
root=Path(__file__).resolve().parents[1]
text=(root/'docs/research/supplied-unverified.txt').read_text(encoding='utf-8-sig')
blocks={}
for lang,body in re.findall(r'```(\w+)\s*\n(.*?)```',text,re.S):
    blocks[lang]=json.loads(body) if lang=='json' else list(csv.DictReader(io.StringIO(body))) if lang=='csv' else body
section=''
claims=[]
for line_no,line in enumerate(text.splitlines(),1):
    if line.startswith('## '): section=line[3:]
    value=line.strip()
    if not value or value.startswith('```'): continue
    # Keep every source line for inspection, including table rows and formulas.
    classification='unverified'
    if '[Proposed methodology]' in value or '[Proposed Methodology]' in value:
        classification='assumption'
    elif '[Research inference]' in value or '[Inference]' in value:
        classification='inference'
    claims.append({'line':line_no,'section':section,'classification':classification,
                   'reviewStatus':'See RESEARCH_REVIEW.md for checked exceptions',
                   'text':value})
out={'note':'Line-level triage. Labels in the supplied report are untrusted. Primary verification requires the review register.',
     'claims':claims,'suppliedMachineReadableBlocks':blocks}
(root/'docs/research/supplied-claims.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(len(claims),'lines extracted',len(blocks.get('json',{}).get('stations',[])),'station records',len(blocks.get('csv',[])),'ward rows')
