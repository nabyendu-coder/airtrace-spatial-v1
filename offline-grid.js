/* Geographic reference grid beneath online tiles. No geographic features are inferred. */
window.AirtraceReferenceGrid = function(map) {
  const pane=map.createPane('referenceGrid');
  pane.style.zIndex=190;
  pane.style.pointerEvents='none';
  const group=L.layerGroup().addTo(map);
  function draw() {
    group.clearLayers();
    const b=map.getBounds(), zoom=map.getZoom();
    const step=zoom>=15?.002:zoom>=13?.005:zoom>=11?.02:zoom>=8?.1:1;
    const south=Math.max(-85,b.getSouth()), north=Math.min(85,b.getNorth());
    const west=Math.max(-180,b.getWest()), east=Math.min(180,b.getEast());
    if ((north-south)/step>100 || (east-west)/step>100) return;
    const style={pane:'referenceGrid',color:'#61747c',weight:1,opacity:.55,interactive:false};
    for(let i=Math.ceil(south/step);i<=Math.floor(north/step);i++) {
      const lat=Number((i*step).toFixed(4));
      L.polyline([[lat,west],[lat,east]],style).addTo(group);
      if(i%2===0) label([lat,west],lat.toFixed(3)+'°');
    }
    for(let i=Math.ceil(west/step);i<=Math.floor(east/step);i++) {
      const lng=Number((i*step).toFixed(4));
      L.polyline([[south,lng],[north,lng]],style).addTo(group);
      if(i%2===0) label([north,lng],lng.toFixed(3)+'°');
    }
  }
  function label(point,text) {
    L.marker(point,{pane:'referenceGrid',interactive:false,keyboard:false,
      icon:L.divIcon({className:'reference-grid-label',html:text,iconSize:[55,15]})}).addTo(group);
  }
  map.on('moveend zoomend resize',draw);
  draw();
  return {draw};
};
