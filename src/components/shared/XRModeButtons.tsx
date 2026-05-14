import { createXRStore } from '@react-three/xr'
import type { XRSupportState } from '../../lib/xrSupport'

interface XRModeButtonsProps {
  store: ReturnType<typeof createXRStore>
  support: XRSupportState
  onError: (message: string | null) => void
  showAR?: boolean
}

export function XRModeButtons({
  store,
  support,
  onError,
  showAR = true,
}: XRModeButtonsProps) {
  const handleEnter = async (mode: 'vr' | 'ar') => {
    onError(null)

    if (!support.checked) {
      onError("WebXR tekshirilmoqda. Bir ozdan so'ng qayta urinib ko'ring.")
      return
    }

    if (mode === 'vr' && !support.isVRSupported) {
      onError(support.message)
      return
    }

    if (mode === 'ar' && !support.isARSupported) {
      onError("Immersive AR ushbu brauzer yoki qurilmada mavjud emas.")
      return
    }

    try {
      const session = mode === 'vr' ? await store.enterVR() : await store.enterAR()

      if (!session) {
        onError(
          mode === 'vr'
            ? "VR sessiyasini boshlab bo'lmadi. Qurilma va HTTPS sozlamalarini tekshiring."
            : "AR sessiyasini ushbu qurilmada boshlab bo'lmadi.",
        )
      }
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : `${mode.toUpperCase()} rejimiga hozircha kirib bo'lmadi.`,
      )
    }
  }

  return (
    <div className="xr-controls">
      <button className="xr-button primary" onClick={() => void handleEnter('vr')} type="button">
        VR rejimiga kirish
      </button>

      {showAR && (
        <button className="xr-button ghost" onClick={() => void handleEnter('ar')} type="button">
          AR rejimiga kirish
        </button>
      )}

      <span className={`xr-note ${support.checked && !support.isVRSupported ? 'note-warning' : ''}`}>
        {support.checked
          ? support.isVRSupported
            ? 'VR tayyor'
            : 'VR mavjud emas'
          : 'XR tekshirilmoqda'}
      </span>
    </div>
  )
}
