// Mapa do OpenStreetMap. Com "aoMarcar", o pino pode ser colocado e arrastado.
import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import icone from 'leaflet/dist/images/marker-icon.png'
import icone2x from 'leaflet/dist/images/marker-icon-2x.png'
import sombra from 'leaflet/dist/images/marker-shadow.png'

const pino = L.icon({
  iconUrl: icone,
  iconRetinaUrl: icone2x,
  shadowUrl: sombra,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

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

export default function Mapa({ posicao, aoMarcar }) {
  return (
    <div className="isolate h-64 overflow-hidden rounded-xl">
      <MapContainer center={posicao || CEARA_MIRIM} zoom={posicao ? 15 : 13} className="h-full w-full">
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
