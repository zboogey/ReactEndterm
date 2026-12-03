import { useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

export default function OfflineBanner() {
  const online = useOnlineStatus()
  const wasOffline = useRef(false)

  useEffect(() => {
    if (!online) wasOffline.current = true
    else if (wasOffline.current) {
      wasOffline.current = false
      toast.success('Соединение восстановлено — данные синхронизируются')
    }
  }, [online])

  if (online) return null
  return (
    <div className="offline-banner" role="status">
      Нет сети. Открыты сохранённые страницы и данные; изменения целей отправятся, когда связь вернётся.
    </div>
  )
}
