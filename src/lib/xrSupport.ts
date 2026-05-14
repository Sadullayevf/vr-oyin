type XRSessionModeName = 'immersive-ar' | 'immersive-vr'

type NavigatorWithXR = Navigator & {
  xr?: {
    isSessionSupported: (mode: XRSessionModeName) => Promise<boolean>
  }
}

export interface XRSupportState {
  checked: boolean
  hasNavigatorXR: boolean
  isSecureContext: boolean
  isVRSupported: boolean
  isARSupported: boolean
  message: string
}

export function getInitialXRSupport(): XRSupportState {
  const isSecureContext = typeof window !== 'undefined' ? window.isSecureContext : false
  const hasNavigatorXR = typeof navigator !== 'undefined' && 'xr' in navigator

  return createSupportState({
    checked: false,
    hasNavigatorXR,
    isARSupported: false,
    isSecureContext,
    isVRSupported: false,
  })
}

export async function detectXRSupport(): Promise<XRSupportState> {
  const initial = getInitialXRSupport()

  if (typeof navigator === 'undefined') {
    return createSupportState({
      ...initial,
      checked: true,
    })
  }

  const xrNavigator = navigator as NavigatorWithXR

  if (!xrNavigator.xr || typeof xrNavigator.xr.isSessionSupported !== 'function') {
    return createSupportState({
      ...initial,
      checked: true,
    })
  }

  const [isVRSupported, isARSupported] = await Promise.all([
    isSessionSupported(xrNavigator.xr.isSessionSupported, 'immersive-vr'),
    isSessionSupported(xrNavigator.xr.isSessionSupported, 'immersive-ar'),
  ])

  return createSupportState({
    checked: true,
    hasNavigatorXR: true,
    isARSupported,
    isSecureContext: initial.isSecureContext,
    isVRSupported,
  })
}

async function isSessionSupported(
  checkSupport: (mode: XRSessionModeName) => Promise<boolean>,
  mode: XRSessionModeName,
) {
  try {
    return await checkSupport(mode)
  } catch {
    return false
  }
}

function createSupportState(state: Omit<XRSupportState, 'message'>): XRSupportState {
  return {
    ...state,
    message: buildSupportMessage(state),
  }
}

function buildSupportMessage(state: Omit<XRSupportState, 'message'>) {
  if (!state.isSecureContext) {
    return "WebXR uchun HTTPS yoki localhost kerak. Kompyuter rejimi baribir ishlaydi."
  }

  if (!state.hasNavigatorXR) {
    return "navigator.xr topilmadi. VR rejimi ishlamaydi, lekin kompyuter rejimi mavjud."
  }

  if (state.isVRSupported) {
    return "WebXR VR mavjud. Mos brauzerda 'VR rejimiga kirish' tugmasidan foydalaning."
  }

  if (state.isARSupported) {
    return "Qurilma WebXR ni ko'rmoqda, ammo VR rejimi mavjud emas. Kompyuter rejimi ishlaydi."
  }

  return "Brauzer yoki qurilmada immersive VR qo'llab-quvvatlanmaydi. Kompyuter rejimi mavjud."
}
