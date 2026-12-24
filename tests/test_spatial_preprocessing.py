"""Synthetic GIS inputs only. Run with rasterio, shapely and pyproj installed."""
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
import numpy as np
import rasterio
from rasterio.transform import from_origin
from shapely.geometry import box, mapping

spec = importlib.util.spec_from_file_location("pipeline", "scripts/build-spatial-demand.py")
pipeline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pipeline)

class PipelineTests(unittest.TestCase):
    def test_fractional_count_conservation(self):
        cells = {(0, 0): {"geometry": box(0, 0, 1, 1), "weight": 0},
                 (1, 0): {"geometry": box(1, 0, 2, 1), "weight": 0}}
        known = pipeline.allocate(box(0, 0, 2, 1), 20, box(.5, 0, 2, 1), cells, 1)
        self.assertEqual(known, 15)
        self.assertEqual([x["weight"] for x in cells.values()], [5, 10])

    def test_nodata_is_unknown_and_zero_is_preserved(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            (p/"boundary.json").write_text(json.dumps({"type":"Feature",
                "geometry":mapping(box(88.10, 22.05, 88.13, 22.07)), "properties":{}}))
            with rasterio.open(p/"count.tif", "w", driver="GTiff", height=2, width=3,
                count=1, dtype="float32", crs="EPSG:4326",
                transform=from_origin(88.10,22.07,.01,.01), nodata=-999) as f:
                f.write(np.array([[0,10,-999],[5,0,-999]], dtype="float32"),1)
            pipeline.build(p/"boundary.json", p/"count.tif", p, {"fixture":True})
            d=json.loads((p/"spatial-demand.json").read_text())
            self.assertGreater(d["metadata"]["nodataPixelsIntersecting"],0)
            self.assertAlmostEqual(d["metadata"]["knownWeightBefore"],15,places=2)
            self.assertAlmostEqual(d["metadata"]["knownWeightAfter"],15,places=2)
            self.assertTrue(any(u["estimatedPopulation"] is None for u in d["units"]))
            self.assertTrue(any(u["estimatedPopulation"]==0 for u in d["units"]))

if __name__ == "__main__":
    unittest.main()
