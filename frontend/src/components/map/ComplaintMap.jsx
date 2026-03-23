// Leaflet map wrapper that renders complaint markers and controls focus.
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import ComplaintPopup from "./ComplaintPopup";
import { createComplaintIcon } from "../../utils/mapHelpers";

function MapFocusController({ selected }) {
  const map = useMap();
  useEffect(() => {
    if (selected?.latitude != null && selected?.longitude != null) {
      map.flyTo([Number(selected.latitude), Number(selected.longitude)], 15, { duration: 0.5 });
    }
  }, [map, selected]);

  return null;
}

function MarkerItem({ item, isSelected, onSelect }) {
  const markerRef = useRef(null);
  const icon = useMemo(() => createComplaintIcon(item), [item]);

  useEffect(() => {
    if (isSelected && markerRef.current) {
      markerRef.current.openPopup();
    }
  }, [isSelected]);

  return (
    <Marker
      ref={markerRef}
      position={[Number(item.latitude), Number(item.longitude)]}
      icon={icon}
      eventHandlers={{ click: () => onSelect(item) }}
    >
      <Popup>
        <ComplaintPopup complaint={item} />
      </Popup>
    </Marker>
  );
}

export default function ComplaintMap({ items, selected, onSelect }) {
  return (
    <section className="xl:col-span-8 rounded-lg border border-slate-200 bg-white p-4 shadow-card">
      <div className="h-[540px] overflow-hidden rounded-md border border-slate-200">
        <MapContainer center={[40.2555, 40.2249]} zoom={13} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {items.map((item) => (
            <MarkerItem
              key={item.id}
              item={item}
              isSelected={selected?.id === item.id}
              onSelect={onSelect}
            />
          ))}
          <MapFocusController selected={selected} />
        </MapContainer>
      </div>
    </section>
  );
}
