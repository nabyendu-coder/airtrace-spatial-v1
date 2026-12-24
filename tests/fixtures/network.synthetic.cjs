// SYNTHETIC TEST DATA ONLY. These coordinates and values do not describe Haldia.
const point=(id,lng,extra={})=>({id,lat:0,lng,...extra});
const units=[
  point('u1',0,{estimatedPopulation:10,landUse:'A'}),
  point('u2',.001,{estimatedPopulation:10,landUse:'A'}),
  point('u3',.002,{estimatedPopulation:10,landUse:'A'}),
  point('u4',.03,{estimatedPopulation:10,landUse:'B'}),
  point('u5',.031,{estimatedPopulation:10,landUse:'B'}),
  point('u6',.06,{estimatedPopulation:10,landUse:'C'})
];
const candidates=[
  point('a1',0,{populationDensityScore:10}),
  point('a2',.001,{populationDensityScore:9}),
  point('a3',.002,{populationDensityScore:8}),
  point('b',.03,{populationDensityScore:7}),
  point('c',.06,{populationDensityScore:6})
];
module.exports={point,units,candidates,stations:[point('s',.2)],radius:500,budget:3,
  priorityWeights:{distance:0,population:1,activity:0,sensitivity:0}};
