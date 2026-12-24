import type { CascaderComponentProps, CascaderConfig, CascaderNode, CascaderNodePathValue, CascaderNodeValue, CascaderOption, CascaderValue } from '../types'
import { isEqual } from 'es-toolkit'
import { computed, onScopeDispose, shallowReactive, shallowRef, useModel, watch } from 'vue'
import { isComposingKey } from '../../../shared/utils/keyboard'

interface Actions {
  change: (value: CascaderValue | null | undefined) => void
  expand: (path: CascaderNodePathValue) => void
  close: () => void
}

export function useCascader(props: CascaderComponentProps, actions: Actions) {
  const modelValue = useModel(props, 'modelValue')
  const config = computed<CascaderConfig>((previous) => {
    const next: CascaderConfig = {
      expandTrigger: 'click',
      multiple: false,
      checkStrictly: false,
      emitPath: true,
      lazy: false,
      lazyLoad: defaultLoad,
      value: 'value',
      label: 'label',
      children: 'children',
      disabled: 'disabled',
      leaf: 'leaf',
      hoverThreshold: 500,
      checkOnClickLeaf: true,
      checkOnClickNode: props.checkOnClickNode ?? false,
      showPrefix: props.showPrefix ?? true,
      ...props.props,
    }
    return previous && isEqual(next, previous)
      ? previous
      : next
  })
  function defaultLoad(_: CascaderNode, resolve: (options: CascaderOption[]) => void) {
    resolve([])
  }
  let id = 0
  let generation = 0
  let intent = 0
  const root = shallowRef<CascaderNode>()
  const path = shallowRef<CascaderNode[]>([])
  const active = shallowRef<CascaderNode>()
  const suggestions = shallowRef<CascaderNode[]>()
  const checkedNodes = shallowRef<CascaderNode[]>([])
  const menus = computed(() => suggestions.value
    ? [suggestions.value]
    : [
        root.value?.children ?? [],
        ...path.value.map(node => node.children),
      ])
  const flat = computed(() => {
    const nodes: CascaderNode[] = []
    function visit(node: CascaderNode) {
      nodes.push(node)
      node.children.forEach(visit)
    }
    root.value?.children.forEach(visit)
    return nodes
  })

  function create(data: CascaderOption, parent?: CascaderNode, isRoot = false): CascaderNode {
    const cfg = config.value
    const list = data[cfg.children] as CascaderOption[] | undefined
    const value = data[cfg.value] as CascaderNodeValue
    const label = String(data[cfg.label] ?? value ?? '')
    const node: CascaderNode = shallowReactive<CascaderNode>({
      data,
      config: cfg,
      parent,
      uid: id++,
      root: isRoot,
      level: isRoot
        ? 0
        : (parent?.level ?? 0) + 1,
      value,
      label,
      pathLabels: [
        ...parent?.pathLabels ?? [],
        label,
      ],
      pathValues: [
        ...parent?.pathValues ?? [],
        value,
      ],
      pathNodes: [],
      children: [],
      childrenData: list,
      checked: false,
      indeterminate: false,
      loading: false,
      loaded: !cfg.lazy || !!list?.length,
      get isLeaf(): boolean {
        const leaf = typeof cfg.leaf === 'function'
          ? cfg.leaf(data, this)
          : data[cfg.leaf]
        return !isRoot && (leaf == null
          ? this.loaded && !this.children.length
          : !!leaf)
      },
      get isDisabled(): boolean {
        const disabled = typeof cfg.disabled === 'function'
          ? cfg.disabled(data, this)
          : data[cfg.disabled]
        return !!disabled || (!cfg.checkStrictly && !!parent?.isDisabled)
      },
      get valueByOption() { return cfg.emitPath ? this.pathValues : value },
      get text() { return this.calcText(props.showAllLevels ?? true, props.separator ?? ' / ') },
      calcText(allLevels, separator) {
        return allLevels
          ? this.pathLabels.join(separator)
          : label
      },
    })
    node.pathNodes = [
      ...parent?.pathNodes ?? [],
      node,
    ]
    if (list)
      node.children = list.map(child => create(child, isRoot ? undefined : node))
    if (node.isLeaf)
      node.loaded = true
    return node
  }

  // 异步结果仅属于发起加载时的选项树。失败后保留入口，用户可再次展开。
  function load(node: CascaderNode, done?: () => void) {
    if (node.loaded || node.loading)
      return
    const version = generation
    node.loading = true
    const reject = () => {
      node.loading = false
    }
    function resolve(list: CascaderOption[] = []) {
      if (!node.loading || version !== generation)
        return
      node.childrenData = list
      node.children = list.map(child => create(child, node.root ? undefined : node))
      node.loaded = true
      node.loading = false
      done?.()
    }
    try {
      const result = config.value.lazyLoad(node, resolve, reject)
      void Promise.resolve(result).catch(reject)
    }
    catch { reject() }
  }
  function loadLazyRootNodes() {
    if (root.value && !root.value.loaded)
      load(root.value)
  }

  function reveal() {
    const first = checkedNodes.value[0]
    path.value = first
      ? first.pathNodes.slice(0, first.isLeaf || !first.loaded
          ? -1
          : undefined)
      : []
    active.value = first
  }

  // 模型同步只重建勾选和回显路径，不触发用户的 change。
  function sync() {
    const cfg = config.value
    const model = modelValue.value
    const empty = (props.emptyValues ?? ['', null, undefined]).some(v => isEqual(model, v))
    const values = empty
      ? []
      : cfg.multiple && Array.isArray(model)
        ? model
        : [model]
    const selected: CascaderNode[] = []
    for (const value of values) {
      let match: CascaderNode | undefined
      if (Array.isArray(value)) {
        let siblings = root.value?.children ?? []
        for (const part of value) {
          match = siblings.find(node => isEqual(node.value, part))
          if (!match)
            break
          if (!match.loaded && match.level < value.length)
            load(match)
          siblings = match.children
        }
      }
      else {
        match = flat.value.find(node => isEqual(node.value, value) && (cfg.checkStrictly || node.isLeaf))
      }
      if (match && (cfg.checkStrictly || match.isLeaf))
        selected.push(match)
    }
    const chosen = new Set(selected)
    for (const node of [...flat.value].reverse()) {
      node.checked = chosen.has(node)
      node.indeterminate = false
      if (!cfg.checkStrictly && cfg.multiple && node.children.length) {
        const eligible = node.children.filter(child => !child.isDisabled)
        node.checked = !!eligible.length && eligible.every(child => child.checked)
        node.indeterminate = !node.checked && eligible.some(child => child.checked || child.indeterminate)
      }
    }
    checkedNodes.value = selected
  }
  watch([
    () => props.options,
    config,
  ], () => {
    generation++
    intent++
    root.value = create({ [config.value.children]: props.options }, undefined, true)
    path.value = []
    active.value = undefined
    suggestions.value = undefined
    if (config.value.lazy)
      loadLazyRootNodes()
  }, { immediate: true, deep: true })
  function syncModel() {
    sync()
    if (!path.value.length && checkedNodes.value.length)
      reveal()
  }
  watch(flat, syncModel, { immediate: true })
  watch([
    modelValue,
    () => props.emptyValues,
  ], () => {
    sync()
    if (!config.value.multiple || !path.value.length)
      reveal()
  }, { deep: true })
  onScopeDispose(() => {
    generation++
  })

  function expand(node: CascaderNode, focusChild = false) {
    if (node.loading || (node.isDisabled && !config.value.checkStrictly))
      return
    const action = ++intent
    function show() {
      if (intent !== action)
        return
      const branch = node.isLeaf
        ? node.pathNodes.slice(0, -1)
        : node.pathNodes
      if (path.value.at(-1) !== branch.at(-1)) {
        path.value = branch
        actions.expand(branch.at(-1)?.pathValues ?? [])
      }
      active.value = focusChild
        ? node.children.find(child => !child.isDisabled) ?? node
        : node
    }
    if (!node.loaded)
      load(node, show)
    else show()
  }

  function publish(nodes: CascaderNode[]) {
    const values = nodes.map(n => n.valueByOption)
    const next = config.value.multiple
      ? values
      : values[0] ?? null
    if (isEqual(modelValue.value, next))
      return
    const clear = props.valueOnClear
    const value = next === null && 'valueOnClear' in props
      ? typeof clear === 'function'
        ? clear()
        : clear
      : next
    modelValue.value = value
    actions.change(value)
  }
  function clearCheckedNodes() {
    intent++
    publish([])
    path.value = []
    active.value = undefined
    actions.expand([])
  }
  function check(node: CascaderNode, checked = !node.checked) {
    if (node.isDisabled)
      return
    const { multiple, checkStrictly } = config.value
    if (!node.loaded && !checkStrictly) {
      if (!node.loading)
        expand(node)
      return
    }
    if (!multiple) {
      if (!node.isLeaf && !checkStrictly)
        return
      publish([node])
      if (!checkStrictly)
        actions.close()
      return
    }
    const next = new Set(checkedNodes.value)
    function apply(item: CascaderNode) {
      if (item.isDisabled)
        return
      if (!checkStrictly && !item.isLeaf)
        item.children.forEach(apply)
      else if (checked)
        next.add(item)
      else next.delete(item)
    }
    apply(node)
    publish([...next])
  }
  function choose(node: CascaderNode, toggle = false) {
    const { checkStrictly, multiple, checkOnClickLeaf, checkOnClickNode } = config.value
    if (!node.isLeaf && !suggestions.value)
      expand(node)
    else
      intent++
    if (toggle || suggestions.value || checkOnClickNode || (node.isLeaf && (checkOnClickLeaf || (!multiple && !checkStrictly))))
      check(node)
  }
  function getFlattedNodes(leafOnly = false) {
    return leafOnly
      ? flat.value.filter(n => n.isLeaf)
      : flat.value
  }
  function getCheckedNodes(leafOnly = false) {
    return getFlattedNodes(leafOnly).filter(node => node.checked)
  }
  function handleKeyDown(event: KeyboardEvent) {
    if (isComposingKey(event))
      return
    const key = event.key
    const current = active.value
    const column = suggestions.value ?? menus.value[(current?.level ?? 1) - 1] ?? []
    const choices = column.filter(node => !node.isDisabled || (config.value.checkStrictly && !node.isLeaf))
    const at = current
      ? choices.indexOf(current)
      : -1
    if (!choices.length)
      return
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const delta = key === 'ArrowDown'
        ? 1
        : -1
      active.value = choices[at < 0
        ? delta === 1
          ? 0
          : choices.length - 1
        : (at + delta + choices.length) % choices.length]
    }
    else if (key === 'Home' || key === 'End') {
      active.value = key === 'Home'
        ? choices[0]
        : choices.at(-1)
    }
    else if (key === 'ArrowRight' && current && !current.isLeaf && !suggestions.value) {
      expand(current, true)
    }
    else if (key === 'ArrowLeft' && current?.parent && !suggestions.value) {
      active.value = current.parent
      path.value = current.parent.pathNodes.slice(0, -1)
    }
    else if ((key === 'Enter' || key === ' ') && current) {
      choose(current, key === ' ')
    }
    else {
      return
    }
    event.preventDefault()
    event.stopPropagation()
  }

  return {
    config,
    root,
    path,
    active,
    suggestions,
    checkedNodes,
    menus,
    reveal,
    expand,
    choose,
    check,
    handleKeyDown,
    getFlattedNodes,
    getCheckedNodes,
    clearCheckedNodes,
    loadLazyRootNodes,
  }
}

export type CascaderState = ReturnType<typeof useCascader>
