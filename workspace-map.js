/* Point-based planning overlays. Symbols describe demand points, never pollution surfaces. */
window.AirtraceWorkspaceMap = function(map) {
  const group=L.layerGroup().addTo(map);
  const symbols={
    gaps:{className:'demand-gap',color:'#e5a43b',fillColor:'#382b13',shape:'◇'},
    newly:{className:'demand-new',color:'#72d8ff',fillColor:'#153d58',shape:'+'}
  };
  function render(units,baseline,proposed,radius,lang) {
    group.clearLayers();
    const bn=lang==='bn';
    for (const u of units) {
      const base=AirtraceAnalysis.nearest(u,baseline).distance<=radius;
      const after=AirtraceAnalysis.nearest(u,proposed).distance<=radius;
      const name=I18N[lang].zones[u.id]?.short || u.id;
      const labels=bn?{gaps:'আওতার বাইরে',newly:'নতুন আওতাভুক্ত',population:'জনসংখ্যার প্রক্সি',land:'ভূমি ব্যবহারের লেবেল'}:
        {gaps:'Outside planning radius',newly:'Newly within planning radius',population:'Population proxy',land:'Land-use label'};
      const kind=!after?'gaps':!base?'newly':null;
      if (kind) {
        const s=symbols[kind];
        L.circleMarker([u.lat,u.lng],{radius:9,color:s.color,fillColor:s.fillColor,fillOpacity:.85,
          weight:2,dashArray:kind==='gaps'?'3 3':null,className:s.className})
          .bindTooltip(name+' · '+labels[kind]).addTo(group);
        L.marker([u.lat,u.lng],{interactive:false,keyboard:false,icon:L.divIcon({
          className:s.className+' demand-symbol',html:s.shape,iconSize:[14,14],iconAnchor:[7,7]})}).addTo(group);
      }
      for (const [key,value,cls] of [
        ['population',Number.isFinite(u.estimatedPopulation)?u.estimatedPopulation.toLocaleString(bn?'bn-IN':'en-IN'):'—','demand-pop'],
        ['land',I18N[lang].zones[u.id]?.landUse || '—','demand-land']]) {
        const icon=document.createElement('span');
        icon.className='demand-label';
        icon.textContent=(key==='population'?'P ':'L ')+value;
        const marker=L.marker([u.lat,u.lng],{icon:L.divIcon({className:cls,html:icon.outerHTML,
          iconSize:[0,0],iconAnchor:[0,key==='population'?18:-10]}),keyboard:true});
        marker.bindTooltip(name+' · '+labels[key]).addTo(group);
      }
    }
  }
  return {render};
};
