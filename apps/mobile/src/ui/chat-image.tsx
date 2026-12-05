import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { ImageOff } from 'lucide-react-native'
import { strings } from '../locales/i18n'
import type { ChatImage } from '../types'
import type { ChatImageLoader } from '../services/chat-image-loader'
import { validatedImageDataUri } from '../services/chat-image-loader'
import { typeForDensity } from './theme'
import { useTheme } from './theme-context'

const imageLoaderContext = createContext<ChatImageLoader | undefined>(undefined)
export const ChatImageProvider = imageLoaderContext.Provider

type SourceState = { uri?: string; failed?: boolean }

/**
 * One image read: optimistic device-local files, the Host-backed loader, or an
 * inline data URI. Host-backed images are memory-only, so a new scope
 * immediately hides old pixels and aborts reads.
 */
function useChatImageSource(image: ChatImage, remoteSource: boolean) {
  const load = useContext(imageLoaderContext)
  const [attempt, setAttempt] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const source = useMemo(() => image, [image.sessionId, image.attachmentId, image.uri, image.name])
  const [result, setResult] = useState<{ source: ChatImage; load: typeof load } & SourceState>()
  const current = result?.source === source && result.load === load ? result : undefined
  useEffect(() => {
    const controller = new AbortController()
    setResult(undefined)
    setExpanded(false)
    const resolve = async () => {
      // Only optimistic picker images can use a device-local URI. Markdown never can.
      if (!remoteSource && /^(?:file|content):/u.test(image.uri ?? '')) return image.uri!
      if (load !== undefined) return load(image, controller.signal)
      if (image.uri?.startsWith('data:')) return validatedImageDataUri(image.uri)
      throw new Error('Image unavailable')
    }
    void resolve().then(uri => {
      if (!controller.signal.aborted) setResult({ source, load, uri })
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ source, load, failed: true })
    })
    return () => controller.abort()
  }, [source, load, attempt, remoteSource])
  return {
    uri: current?.uri,
    failed: current?.failed === true,
    expanded,
    setExpanded,
    retry: () => setAttempt(value => value + 1),
    markFailed: () => setResult(value => value === undefined ? value : { ...value, uri: undefined, failed: true }),
  }
}

function ChatImageModal({ uri, label, visible, onClose, onError }: {
  uri?: string
  label: string
  visible: boolean
  onClose: () => void
  onError: () => void
}) {
  return (
    <Modal visible={visible && uri !== undefined} transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel={strings.common.close} onPress={onClose} style={styles.close}>
          <Text style={styles.closeText}>{strings.common.close}</Text>
        </Pressable>
        {uri !== undefined && <Image accessibilityLabel={label} source={{ uri }} resizeMode="contain" style={styles.full} onError={onError} />}
      </View>
    </Modal>
  )
}

/** Assistant/tool image: an inline frame in the reply or activity card. */
export function ChatImageView({ image, remoteSource = false }: { image: ChatImage; remoteSource?: boolean }) {
  const { colors } = useTheme()
  const { uri, failed, expanded, setExpanded, retry, markFailed } = useChatImageSource(image, remoteSource)
  const label = image.name || strings.chat.unnamedImage
  return <View style={[styles.frame, { backgroundColor: colors.surface }]}>
    <Pressable accessibilityRole="button" accessibilityLabel={failed ? `${label} · ${strings.common.retry}` : label}
      onPress={() => uri !== undefined ? setExpanded(true) : failed && retry()} style={styles.frame}>
      {uri !== undefined
        ? <Image source={{ uri }} style={styles.frame} resizeMode="contain" onError={markFailed} />
        : <View style={styles.placeholder}>
            {failed ? <Text style={{ color: colors.muted }}>{strings.common.unavailable} · {strings.common.retry}</Text>
              : <ActivityIndicator color={colors.primary} />}
            <Text numberOfLines={2} style={{ color: colors.muted }}>{label}</Text>
          </View>}
    </Pressable>
    <ChatImageModal uri={uri} label={label} visible={expanded} onClose={() => setExpanded(false)} onError={markFailed} />
  </View>
}

/**
 * User image: a file-style attachment card that lives beside the message
 * bubble, never inside it. Tapping opens the same full-screen viewer.
 */
export function ChatImageAttachment({ image, meta }: { image: ChatImage; meta: string }) {
  const { colors, density } = useTheme()
  const t = typeForDensity(density)
  const { uri, failed, expanded, setExpanded, retry, markFailed } = useChatImageSource(image, false)
  const label = image.name || strings.chat.unnamedImage
  const failedLine = `${strings.common.unavailable} · ${strings.common.retry}`
  const line = failed ? failedLine : meta
  return <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${line}`}
      onPress={() => uri !== undefined ? setExpanded(true) : failed && retry()}
      style={({ pressed }) => [styles.cardBody, pressed && styles.cardPressed]}
    >
      <View style={[styles.thumb, { backgroundColor: colors.surfaceStrong }]}>
        {uri !== undefined
          ? <Image source={{ uri }} style={styles.thumbImage} resizeMode="cover" onError={markFailed} />
          : failed
            ? <ImageOff size={17} color={colors.muted} />
            : <ActivityIndicator size="small" color={colors.primary} />}
      </View>
      <View style={styles.cardText}>
        <Text numberOfLines={1} style={[t.smallStrong, { color: colors.ink }]}>{label}</Text>
        <Text numberOfLines={1} style={[t.caption, { color: failed ? colors.primary : colors.muted }]}>{line}</Text>
      </View>
    </Pressable>
    <ChatImageModal uri={uri} label={label} visible={expanded} onClose={() => setExpanded(false)} onError={markFailed} />
  </View>
}

const styles = StyleSheet.create({
  frame: { width: 220, height: 160, borderRadius: 8, overflow: 'hidden' },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12, gap: 8 },
  backdrop: { flex: 1, backgroundColor: '#000', paddingTop: 52, paddingBottom: 24 },
  close: { alignSelf: 'flex-end', padding: 16 },
  closeText: { color: '#fff', fontSize: 16 },
  full: { flex: 1, width: '100%' },
  card: { maxWidth: 264, alignSelf: 'flex-end', borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  cardBody: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, paddingRight: 14 },
  cardPressed: { opacity: 0.72 },
  thumb: { width: 52, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  thumbImage: { width: '100%', height: '100%' },
  cardText: { flexShrink: 1, gap: 2 },
})
