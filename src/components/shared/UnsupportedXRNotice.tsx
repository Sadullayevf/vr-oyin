interface UnsupportedXRNoticeProps {
  message: string | null
}

export function UnsupportedXRNotice({ message }: UnsupportedXRNoticeProps) {
  if (!message) {
    return null
  }

  return <p className="xr-warning">{message}</p>
}
