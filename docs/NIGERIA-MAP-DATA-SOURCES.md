# Nigeria map data provenance

- Boundary layer: 37 ADM1 features (36 states + Federal Capital Territory), based on `qedsoftware/geojson_data/nigeria-states.geojson`.
- Original data attribution: © OpenStreetMap contributors.
- Database licence: Open Data Commons Open Database License (ODbL) 1.0. The simplified derivative is distributed under the same licence; see `public/data/nigeria-states-ODbL-1.0.txt`.
- Source repository: https://github.com/qedsoftware/geojson_data
- Simplification: each boundary ring was generalized at 0.008 degrees and rounded to four decimal places to reduce mobile transfer and rendering cost. The source geometry is retained as a learning-map layer, not as a legal or cadastral boundary product.
- Important: ecological zones do not follow state borders; several states contain multiple ecological zones. The UI therefore treats zones as regional/ecological information and does not assign one zone to an entire state.
