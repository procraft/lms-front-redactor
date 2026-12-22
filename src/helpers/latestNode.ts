import type { RedactorComponentObject } from '../RedactorComponent/interfaces'
import type { RedactorParentContextValue } from '../hooks/useRedactorRenderComponents/ParentContext'

type TreeObject = Readonly<RedactorComponentObject>
type Match = (node: TreeObject) => boolean
type Patch = (node: TreeObject) => Partial<RedactorComponentObject>

/**
 * Узлы неизменяемы: каждая правка заменяет объект. Все версии одного узла
 * получают общую метку, и отложенное действие (загрузка файла) находит свой узел
 * после правок и возврата к прежней версии. Сами версии метка не удерживает:
 * прежний узел живёт в кеше Apollo всю сессию. Копия узла (cloneComponent) — новый
 * объект без метки.
 */
const identities = new WeakMap<TreeObject, object>()

export function trackReplacement(previous: TreeObject, next: TreeObject) {
  const identity = identities.get(previous) ?? {}

  identities.set(previous, identity)
  identities.set(next, identity)
}

/**
 * Новые дети с правкой узла или null, если его здесь нет. Общие блоки
 * (узлы с id) пропускаем: их содержимое хранится отдельно от страницы.
 */
function patchTree(
  components: readonly RedactorComponentObject[],
  isTarget: Match,
  patch: Patch
): RedactorComponentObject[] | null {
  for (let index = 0; index < components.length; index++) {
    const node = components[index]

    if (node.id) {
      continue
    }

    let next: RedactorComponentObject | undefined

    if (isTarget(node)) {
      next = { ...node, ...patch(node) }
      trackReplacement(node, next)
    } else {
      const children = patchTree(node.components ?? [], isTarget, patch)

      next = children ? { ...node, components: children } : undefined
    }

    if (next) {
      const result = [...components]
      result[index] = next

      return result
    }
  }

  return null
}

/**
 * Правит актуальную версию узла в актуальном дереве, даже если узел или его
 * соседей меняли либо переставили. false — узла больше нет, дерево не тронуто.
 * Сам узел важнее другой его версии, из версий берётся первая по порядку.
 */
export function updateLatestNode(
  node: TreeObject,
  parentOps: RedactorParentContextValue,
  patch: Patch
): boolean {
  const identity = identities.get(node)
  const matches: Match[] = [(candidate) => candidate === node]

  if (identity) {
    matches.push((candidate) => identities.get(candidate) === identity)
  }

  for (const isTarget of matches) {
    for (
      let ops: RedactorParentContextValue | null = parentOps;
      ops;
      ops = ops.parent
    ) {
      // У размонтированного родителя объект устарел
      const components = ops.isMounted()
        ? patchTree(ops.getObject().components ?? [], isTarget, patch)
        : null

      if (components) {
        ops.setComponents(components)

        return true
      }
    }
  }

  return false
}
