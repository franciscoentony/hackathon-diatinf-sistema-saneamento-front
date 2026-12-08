// Ícones de linha, desenhados aqui (substitutos dos ícones do Figma)
const DESENHOS = {
  gota: 'M12 3c0 0-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4z M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z',
  alvo: 'M12 5a7 7 0 1 0 0 14a7 7 0 0 0 0-14z M12 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4z M12 2v3 M12 19v3 M2 12h3 M19 12h3',
  certo: 'M5 12.5l4.5 4.5L19 7.5',
  seta: 'M5 12h14 M13 6l6 6-6 6',
  ESGOTO: 'M3 5v8 M3 7h9a5 5 0 0 1 5 5 M14 12h6 M17 15v2 M14 19v1 M20 19v1',
  LIXO: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v5 M14 11v5',
  AGUA_ALTERADA: 'M12 3c0 0-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z',
  OUTRO: 'M5 12h.01 M12 12h.01 M19 12h.01',
}

export default function Icone({ nome, className = 'size-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={DESENHOS[nome]} />
    </svg>
  )
}
