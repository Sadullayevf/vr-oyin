import type { AnatomyLayer } from './hooks/useAnatomyState'

interface LayerSwitcherProps {
  activeLayer: AnatomyLayer
  hasSelectedOrgan: boolean
  onSelectLayer: (layer: AnatomyLayer) => void
}

const LAYER_OPTIONS: Array<{ id: AnatomyLayer; label: string }> = [
  { id: 'external', label: "Tashqi ko'rinish" },
  { id: 'skeletal', label: 'Skelet' },
  { id: 'muscular', label: 'Mushaklar' },
  { id: 'organs', label: 'Ichki organlar' },
  { id: 'selected', label: 'Faqat tanlangan organ' },
]

export function LayerSwitcher({
  activeLayer,
  hasSelectedOrgan,
  onSelectLayer,
}: LayerSwitcherProps) {
  return (
    <div className="anatomy-layer-switcher">
      {LAYER_OPTIONS.map((option) => (
        <button
          className={`anatomy-chip ${activeLayer === option.id ? 'active' : ''}`}
          disabled={option.id === 'selected' && !hasSelectedOrgan}
          key={option.id}
          onClick={() => onSelectLayer(option.id)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
