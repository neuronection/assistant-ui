import * as React from 'react'
import { Lock } from 'lucide-react'

import { cn } from '../../lib/utils'
import { Badge } from '../badge/Badge'
import { Button } from '../button/Button'
import { SwitchRow } from '../switch-row/SwitchRow'

export type ToolAccessRisk =
  | 'read'
  | 'external'
  | 'state-changing'
  | 'destructive'
  | 'phi'

export interface ToolAccessItem {
  key: string
  label: string
  description?: string
  group: string
  risk?: ToolAccessRisk
  requiresApproval?: boolean
  available?: boolean
  reason?: string
  alwaysOn?: boolean
}

export interface ToolAccessMatrixLabels {
  selectGroup: (group: string) => string
  groupCount: (selected: number, available: number) => string
  alwaysAvailable: string
  alwaysAvailableReason: string
  unavailable: string
  requiresApproval: string
  riskRead: string
  riskExternal: string
  riskNeedsApproval: string
  riskAlwaysApproval: string
  riskPhi: string
  empty: string
  staleGroup: string
  staleTool: (key: string) => string
  staleReason: string
  remove: string
  removeTool: (label: string) => string
}

export interface ToolAccessMatrixProps {
  items: ToolAccessItem[]
  selected: string[]
  onChange: (selected: string[]) => void
  onSetGroup?: (group: string, checked: boolean) => void
  labels?: Partial<ToolAccessMatrixLabels>
  className?: string
}

const defaultLabels: ToolAccessMatrixLabels = {
  selectGroup: (group) => `Select all in ${group}`,
  groupCount: (selected, available) => `${selected} of ${available} selected`,
  alwaysAvailable: 'Always available',
  alwaysAvailableReason: 'Required for safe operation.',
  unavailable: 'Not available to you',
  requiresApproval: 'Needs approval',
  riskRead: 'Read',
  riskExternal: 'External',
  riskNeedsApproval: 'Needs approval',
  riskAlwaysApproval: 'Always requires approval',
  riskPhi: 'PHI',
  empty: 'No tools are available.',
  staleGroup: 'Unavailable — remove',
  staleTool: (key) => key,
  staleReason: 'This tool is no longer available. Remove it before saving.',
  remove: 'Remove',
  removeTool: (label) => `Remove ${label}`,
}

function riskLabel(
  labels: ToolAccessMatrixLabels,
  risk: ToolAccessRisk,
): string {
  switch (risk) {
    case 'read':
      return labels.riskRead
    case 'external':
      return labels.riskExternal
    case 'state-changing':
      return labels.riskNeedsApproval
    case 'destructive':
      return labels.riskAlwaysApproval
    case 'phi':
      return labels.riskPhi
  }
}

function riskVariant(
  risk: ToolAccessRisk,
): React.ComponentProps<typeof Badge>['variant'] {
  switch (risk) {
    case 'read':
      return 'secondary'
    case 'external':
      return 'outline'
    case 'state-changing':
      return 'warning'
    case 'destructive':
      return 'danger'
    case 'phi':
      return 'warning'
  }
}

function isSelectable(item: ToolAccessItem): boolean {
  return item.alwaysOn !== true && item.available !== false
}

interface ToolRowProps {
  item: ToolAccessItem
  checked: boolean
  labels: ToolAccessMatrixLabels
  onToggle: (key: string, checked: boolean) => void
}

function ToolRow({ item, checked, labels, onToggle }: ToolRowProps) {
  const uid = React.useId()
  const labelId = `${uid}-label`
  const descriptionId = `${uid}-description`
  const reasonId = `${uid}-reason`
  const selectable = isSelectable(item)
  const reason =
    item.alwaysOn === true
      ? (item.reason ?? labels.alwaysAvailableReason)
      : item.available === false
        ? (item.reason ?? labels.unavailable)
        : null
  const describedBy =
    [
      item.description ? descriptionId : null,
      reason ? reasonId : null,
    ]
      .filter(Boolean)
      .join(' ') || undefined
  const hasRiskBadge = Boolean(item.risk)
  const approvalBadge =
    Boolean(item.requiresApproval) &&
    item.risk !== 'state-changing' &&
    item.risk !== 'destructive'

  return (
    <li
      data-as="tool-access-row"
      data-tool-key={item.key}
      data-state={
        item.alwaysOn
          ? 'fixed'
          : item.available === false
            ? 'unavailable'
            : checked
              ? 'checked'
              : 'unchecked'
      }
      className="flex items-start justify-between gap-3 py-2"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            id={labelId}
            className="text-sm font-medium text-[var(--as-fg)]"
          >
            {item.label}
          </span>
          {hasRiskBadge && item.risk ? (
            <Badge variant={riskVariant(item.risk)}>
              {riskLabel(labels, item.risk)}
            </Badge>
          ) : null}
          {approvalBadge ? (
            <Badge variant="warning">{labels.requiresApproval}</Badge>
          ) : null}
          {item.alwaysOn ? (
            <Badge variant="outline">{labels.alwaysAvailable}</Badge>
          ) : null}
        </div>
        {item.description ? (
          <p
            id={descriptionId}
            className="mt-0.5 text-xs text-[var(--as-muted-fg)]"
          >
            {item.description}
          </p>
        ) : null}
        {reason ? (
          <p id={reasonId} className="mt-0.5 text-xs text-[var(--as-muted-fg)]">
            {reason}
          </p>
        ) : null}
      </div>

      {item.alwaysOn ? (
        <span
          className="mt-0.5 flex size-5 shrink-0 items-center justify-center text-[var(--as-muted-fg)]"
          title={labels.alwaysAvailable}
        >
          <Lock aria-hidden="true" className="size-3.5" />
          <span className="sr-only">{labels.alwaysAvailable}</span>
        </span>
      ) : (
        <SwitchRow
          label={item.label}
          hideLabel
          checked={checked}
          onCheckedChange={(next) => onToggle(item.key, next)}
          disabled={!selectable}
          aria-labelledby={labelId}
          aria-describedby={describedBy}
          className="mt-0.5 w-auto shrink-0 justify-end gap-0 border-0 bg-transparent p-0 hover:bg-transparent"
        />
      )}
    </li>
  )
}

interface ToolGroupProps {
  group: string
  items: ToolAccessItem[]
  selected: Set<string>
  labels: ToolAccessMatrixLabels
  onToggle: (key: string, checked: boolean) => void
  onSetGroup: (group: string, checked: boolean) => void
}

function ToolGroup({
  group,
  items,
  selected,
  labels,
  onToggle,
  onSetGroup,
}: ToolGroupProps) {
  const checkboxRef = React.useRef<HTMLInputElement>(null)
  const selectable = items.filter(isSelectable)
  const selectedCount = selectable.filter((item) => selected.has(item.key)).length
  const allSelected = selectable.length > 0 && selectedCount === selectable.length
  const someSelected = selectedCount > 0 && !allSelected

  React.useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = someSelected
    }
  }, [someSelected])

  return (
    <fieldset
      data-as="tool-access-group"
      data-group={group}
      className="space-y-1 rounded-[var(--as-radius)] border border-[var(--as-border)] bg-[var(--as-surface)] p-3"
    >
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-[var(--as-muted-fg)]">
        {group}
      </legend>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--as-border)] pb-2">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--as-fg)]">
          <input
            ref={checkboxRef}
            type="checkbox"
            checked={allSelected}
            disabled={selectable.length === 0}
            onChange={(event) => onSetGroup(group, event.target.checked)}
            className="size-4 accent-[var(--as-primary)]"
          />
          {labels.selectGroup(group)}
        </label>
        <span className="text-[11px] tabular-nums text-[var(--as-muted-fg)]">
          {labels.groupCount(selectedCount, selectable.length)}
        </span>
      </div>
      <ul className="divide-y divide-[color-mix(in_srgb,var(--as-border)_55%,transparent)]">
        {items.map((item) => (
          <ToolRow
            key={item.key}
            item={item}
            checked={selected.has(item.key)}
            labels={labels}
            onToggle={onToggle}
          />
        ))}
      </ul>
    </fieldset>
  )
}

function StaleToolRow({
  toolKey,
  labels,
  onRemove,
}: {
  toolKey: string
  labels: ToolAccessMatrixLabels
  onRemove: (key: string) => void
}) {
  const uid = React.useId()
  const labelId = `${uid}-label`
  const reasonId = `${uid}-reason`
  const label = labels.staleTool(toolKey)
  return (
    <li
      data-as="tool-access-row"
      data-tool-key={toolKey}
      data-state="stale"
      className="flex items-start justify-between gap-3 py-2"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            id={labelId}
            className="text-sm font-medium text-[var(--as-fg)]"
          >
            {label}
          </span>
          <Badge variant="danger">{labels.unavailable}</Badge>
        </div>
        <p id={reasonId} className="mt-0.5 text-xs text-[var(--as-muted-fg)]">
          {labels.staleReason}
        </p>
      </div>
      <div className="mt-0.5 flex shrink-0 items-center gap-2">
        <SwitchRow
          label={label}
          hideLabel
          checked
          onCheckedChange={() => {}}
          disabled
          aria-labelledby={labelId}
          aria-describedby={reasonId}
          className="w-auto shrink-0 justify-end gap-0 border-0 bg-transparent p-0 opacity-50 hover:bg-transparent"
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-label={labels.removeTool(label)}
          onClick={() => onRemove(toolKey)}
        >
          {labels.remove}
        </Button>
      </div>
    </li>
  )
}

function StaleToolGroup({
  keys,
  labels,
  onRemove,
}: {
  keys: string[]
  labels: ToolAccessMatrixLabels
  onRemove: (key: string) => void
}) {
  return (
    <fieldset
      data-as="tool-access-stale"
      className="space-y-1 rounded-[var(--as-radius)] border border-dashed border-[var(--as-danger)]/40 bg-[var(--as-surface)] p-3"
    >
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-[var(--as-danger)]">
        {labels.staleGroup}
      </legend>
      <ul className="divide-y divide-[color-mix(in_srgb,var(--as-border)_55%,transparent)]">
        {keys.map((key) => (
          <StaleToolRow
            key={key}
            toolKey={key}
            labels={labels}
            onRemove={onRemove}
          />
        ))}
      </ul>
    </fieldset>
  )
}

export const ToolAccessMatrix = React.forwardRef<
  HTMLDivElement,
  ToolAccessMatrixProps
>(function ToolAccessMatrix(
  { items, selected, onChange, onSetGroup, labels: labelsProp, className },
  ref,
) {
  const labels = React.useMemo(
    () => ({ ...defaultLabels, ...labelsProp }),
    [labelsProp],
  )
  const selectedSet = React.useMemo(() => new Set(selected), [selected])
  const itemKeys = React.useMemo(
    () => new Set(items.map((item) => item.key)),
    [items],
  )
  const staleKeys = React.useMemo(
    () => [...new Set(selected.filter((key) => !itemKeys.has(key)))],
    [selected, itemKeys],
  )
  const groups = React.useMemo(() => {
    const map = new Map<string, ToolAccessItem[]>()
    for (const item of items) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return [...map.entries()]
  }, [items])

  const toggle = (key: string, checked: boolean) => {
    onChange(
      checked
        ? [...selected.filter((entry) => entry !== key), key]
        : selected.filter((entry) => entry !== key),
    )
  }

  const setGroup = (group: string, checked: boolean) => {
    const groupItems = groups.find(([name]) => name === group)?.[1] ?? []
    const groupKeys = new Set(groupItems.map((item) => item.key))
    const availableKeys = groupItems.filter(isSelectable).map((item) => item.key)
    const next = checked
      ? [...new Set([...selected, ...availableKeys])]
      : selected.filter((key) => !groupKeys.has(key))
    onChange(next)
    onSetGroup?.(group, checked)
  }

  const removeStale = (key: string) => {
    onChange(selected.filter((entry) => entry !== key))
  }

  return (
    <div
      ref={ref}
      data-as="tool-access-matrix"
      className={cn('space-y-3', className)}
    >
      {groups.length === 0 && staleKeys.length === 0 ? (
        <p className="text-sm text-[var(--as-muted-fg)]">{labels.empty}</p>
      ) : null}
      {groups.map(([group, groupItems]) => (
        <ToolGroup
          key={group}
          group={group}
          items={groupItems}
          selected={selectedSet}
          labels={labels}
          onToggle={toggle}
          onSetGroup={setGroup}
        />
      ))}
      {staleKeys.length > 0 ? (
        <StaleToolGroup
          keys={staleKeys}
          labels={labels}
          onRemove={removeStale}
        />
      ) : null}
    </div>
  )
})
