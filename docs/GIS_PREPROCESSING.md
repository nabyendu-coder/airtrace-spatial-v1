# GIS preprocessing

scripts/extract-amrut-boundary.py extracts one Haldia feature from a checksum-pinned AMRUT ULB GeoJSONL file. scripts/build-spatial-demand.py validates a WGS84 polygon, projects to UTM zone 45N, apportions source population counts by clipped pixel area, builds stable disjoint demand-cell IDs, retains zero and NoData distinctions, creates a separate candidate grid and checks conservation.

The checked-in run uses 1,000 m demand cells because its verified source raster is about 1 km. Changing the output cell size to 500 m does not create 500 m source information. Fractional source-pixel allocation assumes within-pixel uniformity. The derived GeoJSON and compact JSON are the browser inputs. scripts/build-spatial-browser.cjs embeds them into the static spatial-data.js file, so GitHub Pages needs no backend or data fetch at runtime.

Development prerequisites are Python 3, rasterio, shapely and pyproj. GIS tests use an explicitly synthetic temporary raster and polygon. They do not represent Haldia.
