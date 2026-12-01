import React, { memo, useState } from 'react'
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { ChevronDown, ChevronRight, Files } from 'lucide-react-native'
import { strings } from '../locales/i18n'
import { useTheme } from './theme-context'
import { DshFileTypeIcon } from './dsh-icons'

export interface PresentedFileItem {
  path: string
  name?: string
  description?: string
  binary?: boolean
  action?: 'created' | 'edited' | 'deleted' | 'presented'
  size?: number | string
}

export interface PresentedFileCardProps {
  file: PresentedFileItem
  onFilePress?: (path: string) => void
  style?: StyleProp<ViewStyle>
}

export const PresentedFileCard = memo(function PresentedFileCard({ file, onFilePress, style }: PresentedFileCardProps) {
  const { colors } = useTheme()
  const filename = file.name || file.path.split(/[/\\]/u).pop() || file.path
  const directory = file.path.length > filename.length
    ? file.path.slice(0, file.path.length - filename.length).replace(/[/\\]$/u, '')
    : ''
  const actionLabel = file.action === 'created' ? 'Created' : file.action === 'deleted' ? 'Deleted' : file.action === 'edited' ? 'Edited' : ''

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${actionLabel} ${file.path}`.trim()}
      onPress={() => onFilePress?.(file.path)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceStrong : 'transparent' },
        style,
      ]}
    >
      <View style={styles.icon}><DshFileTypeIcon path={file.path} size={16} /></View>
      <Text numberOfLines={1} style={[styles.title, { color: colors.ink }]}>
        {actionLabel ? `${actionLabel} ` : ''}<Text style={styles.filename}>{filename}</Text>
      </Text>
      {directory.length > 0 && (
        <Text numberOfLines={1} style={[styles.directory, { color: colors.muted }]}>{directory}</Text>
      )}
      <ChevronRight size={14} color={colors.muted} />
    </Pressable>
  )
})

const styles = StyleSheet.create({
  row: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  icon: {
    width: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flexShrink: 0,
    maxWidth: '55%',
    fontSize: 13,
    lineHeight: 18,
  },
  filename: {
    fontWeight: '500',
  },
  directory: {
    flex: 1,
    fontSize: 11,
    lineHeight: 15,
    textAlign: 'right',
  },
})

/** File references and real tool edits remain available without repeating a card stack in every reply. */
export const PresentedFileGroup = memo(function PresentedFileGroup({ files, onFilePress }: {
  files: PresentedFileItem[]
  onFilePress?: (path: string) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const { colors } = useTheme()
  if (files.length === 0) return null
  const label = `${strings.sessionActivity.relatedFiles} · ${files.length}`
  return <View>
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded }}
      onPress={() => setExpanded(value => !value)} style={({ pressed }) => ({
        minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 8,
        paddingHorizontal: 6, borderRadius: 8, backgroundColor: pressed ? colors.surfaceStrong : 'transparent',
      })}>
      <Files size={16} color={colors.muted} />
      <Text style={{ flex: 1, fontSize: 13, lineHeight: 18, color: colors.muted }} numberOfLines={1}>{label}</Text>
      {expanded ? <ChevronDown size={16} color={colors.muted} /> : <ChevronRight size={16} color={colors.muted} />}
    </Pressable>
    {expanded && files.map(file => <PresentedFileCard key={file.path} file={file} onFilePress={onFilePress} />)}
  </View>
})
