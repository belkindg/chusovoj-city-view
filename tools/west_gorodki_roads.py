"""Road centrelines inside Верхнечусовские Городки.

The survey follows street and driveway traces on Google imagery at zoom 18,
cross-checked against Yandex aerial images (September 2025), ground photos
and Esri Wayback. Widths describe the travelled strip. Where ground views
were unavailable, widths and surface transitions are estimates. Positions
use the town x,z grid.

Load the settlement part with apply_local(plan) before fitting gates, paths
and lamps. The separate apply_south() pass runs before the common junction
and terrain fit. This keeps the surrounding road survey independently usable.
"""
from pathlib import Path
import json


def _survey():
    return json.loads(Path(__file__).with_suffix('.json').read_text('utf-8'))


def apply_local(plan):
    """Fit the 47 original local approaches and append newly traced lanes."""
    spec = _survey()
    roads = plan['roads']
    for i, row in spec['local']:
        roads[i] = row
    # The project can reuse a populated settlement plan on subsequent runs.
    # In particular, do not add the same short turning lanes a second time.
    for road in spec['add']:
        if road not in roads:
            roads.append(road)
    # The surfaced court links the two wings of the clinic at Жданова, 8.
    # Identify it by the surveyed footprint so other plot owners can reorder.
    for plot in plan.get('plots', []):
        if plot[0] == 'gravel' and plot[1] == spec.get('clinic'):
            plot[0] = 'asphalt'
    return plan


def apply_south(south):
    """Replace the surveyed sections only. An OSM way can have several legs."""
    spec = _survey()
    overrides = {(key, *start): row for key, start, row in spec['ways']}
    roads = south['roads']
    for i, row in enumerate(roads):
        key = (row[4], *row[3][0])
        if key in overrides:
            roads[i] = overrides[key]
    south.setdefault('pads', []).extend(spec['pads'])
    return south
