// Mapa do OpenStreetMap. Com "aoMarcar", o pino pode ser colocado e arrastado.
import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

const pino = L.divIcon({ className: '', html: '<div class="pino"></div>', iconSize: [30, 30], iconAnchor: [15, 36] })

const CEARA_MIRIM = [-5.6345, -35.4256] // só o centro inicial do mapa

function Eventos({ posicao, aoMarcar }) {
  const mapa = useMap()
  useMapEvents({
    click: (e) => aoMarcar?.(e.latlng),
  })
  useEffect(() => {
    if (posicao) mapa.setView([posicao.lat, posicao.lng], Math.max(mapa.getZoom(), 15))
  }, [posicao, mapa])
  return null
}

export default function Mapa({ posicao, aoMarcar, altura = 'h-64' }) {
  return (
    <div className={`isolate shrink-0 overflow-hidden rounded-xl ${altura}`}>
      <MapContainer center={posicao || CEARA_MIRIM} zoom={posicao ? 15 : 13} zoomControl={false} className="h-full w-full">
        <ZoomControl position="bottomright" />
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {posicao && (
          <Marker
            position={posicao}
            icon={pino}
            draggable={Boolean(aoMarcar)}
            eventHandlers={{ dragend: (e) => aoMarcar?.(e.target.getLatLng()) }}
          />
        )}
        <Eventos posicao={posicao} aoMarcar={aoMarcar} />
      </MapContainer>
    </div>
  )
}
