import type { AnatomyOrgan } from '../../data/anatomyOrgans'

interface OrganInfoPanelProps {
  organs: AnatomyOrgan[]
  selectedOrgan: AnatomyOrgan | null
  discoveredOrganIds: string[]
  onSelectOrgan: (organId: string) => void
}

export function OrganInfoPanel({
  organs,
  selectedOrgan,
  discoveredOrganIds,
  onSelectOrgan,
}: OrganInfoPanelProps) {
  return (
    <section className="anatomy-side-panel">
      <p className="eyebrow">Organlar ro'yxati</p>
      <p className="anatomy-side-text">
        O'rganilgan organlar: {discoveredOrganIds.length}/{organs.length}
      </p>

      <div className="anatomy-organ-list">
        {organs.map((organ) => (
          <button
            className={`anatomy-organ-button ${selectedOrgan?.id === organ.id ? 'active' : ''}`}
            key={organ.id}
            onClick={() => onSelectOrgan(organ.id)}
            type="button"
          >
            {organ.titleUz}
          </button>
        ))}
      </div>

      <div className="anatomy-organ-info">
        <span>Tanlangan organ</span>
        <strong>{selectedOrgan?.titleUz ?? 'Hali tanlanmagan'}</strong>

        {selectedOrgan ? (
          <div className="anatomy-organ-meta">
            <p>{selectedOrgan.shortDescriptionUz}</p>
            <p>
              <strong>Vazifasi:</strong> {selectedOrgan.functionUz}
            </p>
            <p>
              <strong>Joylashuvi:</strong> {selectedOrgan.locationUz}
            </p>
            <p>
              <strong>Qiziqarli fakt:</strong> {selectedOrgan.interestingFactUz}
            </p>
          </div>
        ) : (
          <p className="anatomy-side-text">
            Organlarni tanlab, ularning vazifasi va joylashuvini izchil o'rganing.
          </p>
        )}
      </div>
    </section>
  )
}
