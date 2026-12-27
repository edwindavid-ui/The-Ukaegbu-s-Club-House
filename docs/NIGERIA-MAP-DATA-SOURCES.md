# Nigeria map data provenance

- Boundary layer: 37 ADM1 features (36 states + Federal Capital Territory), based on `qedsoftware/geojson_data/nigeria-states.geojson`.
- Original data attribution: © OpenStreetMap contributors.
- Database licence: Open Data Commons Open Database License (ODbL) 1.0. The simplified derivative is distributed under the same licence; see `public/data/nigeria-states-ODbL-1.0.txt`.
- Source repository: https://github.com/qedsoftware/geojson_data
- Simplification: each boundary ring was generalized at 0.008 degrees and rounded to four decimal places to reduce mobile transfer and rendering cost. The source geometry is retained as a learning-map layer, not as a legal or cadastral boundary product.
- Important: ecological zones do not follow state borders; several states contain multiple ecological zones. The UI therefore treats zones as regional/ecological information and does not assign one zone to an entire state.

## River and ecological-zone interpretation

- The Niger and Benue confluence is placed near Lokoja; the displayed paths for the Niger, Benue, Kaduna, Gongola, Cross, Sokoto–Rima and Hadejia–Yobe are **schematic educational centerlines**, not authoritative hydrography or navigational data.
- The scene names major ecological zones (Sahel, Sudan Savanna, Northern/Southern Guinea Savanna, Derived Savanna, Jos Plateau/Mid Altitude, Lowland Rainforest, Freshwater Swamp Forest, Montane Forest, and Mangrove/Coastal Vegetation). It deliberately does not paint a state as belonging to one zone because zone boundaries cross state lines and vary within states.
- The river and zone layer still needs a licensed, authoritative spatial dataset before it can be described as a fully mapped hydrographic/ecological-zone layer. Candidate references include NIMET hydrology publications and the FAO/NAERLS agro-ecological classifications.

## Ecological-zone references

- NAERLS National Farmers' Helpline, **States in Nigeria by Ecological Zone** (2024-05-09): https://nfhl.naerls.gov.ng/index.php?action=faq&artlang=en&cat=1&id=1. This source groups states by predominant agricultural zone and lists LGA exceptions. The app legend preserves those exceptions instead of claiming a state is ecologically uniform.
- FAO, **Forest Resource Situation Assessment of Nigeria**, section 3.3: https://www.fao.org/4/AB578E/AB578E04.htm. This source describes the major ecological zones, including freshwater swamp forest, lowland rainforest, mangrove forest, montane savanna, Sudan/Guinea/Sahel savanna, Jos Plateau and derived savanna.
