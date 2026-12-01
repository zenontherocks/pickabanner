import { GeoJSON } from 'react-leaflet';
import type { Feature, GeoJsonObject } from 'geojson';
import type { Layer, PathOptions } from 'leaflet';
import L from 'leaflet';
import { blendColors, formatValue, usStatesByFips, DEMOGRAPHIC_FIELDS, type Selection } from '../lib/demographics';
import usStatesGeoJson from '../data/us-states-geo.json';

interface DemographicsLayerProps {
  selections: Selection[];
}

export default function DemographicsLayer({ selections }: DemographicsLayerProps) {
  const activeSelections = selections.filter(s => s.enabled);

  function style(feature?: Feature): PathOptions {
    if (!feature?.id) return { fillColor: '#cccccc', fillOpacity: 0.6, weight: 1, color: '#fff' };
    const fips = String(feature.id).padStart(2, '0');
    const data = usStatesByFips[fips];
    if (!data) return { fillColor: '#cccccc', fillOpacity: 0.6, weight: 1, color: '#fff' };
    const color = blendColors(data as unknown as Record<string, number | null | undefined>, activeSelections);
    return {
      fillColor: color,
      fillOpacity: activeSelections.length > 0 ? 0.75 : 0.3,
      weight: 1,
      color: '#ffffff',
      opacity: 0.8,
    };
  }

  function onEachFeature(feature: Feature, layer: Layer) {
    const fips = String(feature.id ?? '').padStart(2, '0');
    const data = usStatesByFips[fips] as unknown as Record<string, number | null | undefined> | undefined;
    const name = (feature.properties as { name?: string })?.name ?? 'Unknown';

    layer.on('mouseover', function (e) {
      const l = e.target as L.Path;
      l.setStyle({ weight: 2, color: '#333' });
    });
    layer.on('mouseout', function (e) {
      const l = e.target as L.Path;
      l.setStyle({ weight: 1, color: '#ffffff' });
    });

    if (data && activeSelections.length > 0) {
      const rows = activeSelections
        .filter(s => data![s.key] != null)
        .map(s => {
          const field = DEMOGRAPHIC_FIELDS.find(f => f.key === s.key);
          return `<tr><td style="padding-right:8px;color:#666">${field?.label ?? s.key}</td><td style="font-weight:600">${formatValue(s.key, data![s.key] as number)}</td></tr>`;
        })
        .join('');
      layer.bindTooltip(
        `<div style="font-size:12px"><strong style="display:block;margin-bottom:4px">${name}</strong><table>${rows}</table></div>`,
        { sticky: true, opacity: 0.95 }
      );
    } else {
      layer.bindTooltip(name, { sticky: true });
    }
  }

  return (
    <GeoJSON
      key={JSON.stringify(activeSelections)}
      data={usStatesGeoJson as GeoJsonObject}
      style={style}
      onEachFeature={onEachFeature}
    />
  );
}
