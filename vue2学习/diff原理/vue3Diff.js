// ============== 模拟节点 & DOM ==============
function VNode(key) {
    return { key, el: { key } }
  }
  
  const dom = {
    append(node) {
      console.log(`[DOM] 新增节点: ${node.key}`)
    },
    remove(node) {
      console.log(`[DOM] 删除节点: ${node.key}`)
    },
    moveBefore(movedNode, referenceNode) {
      const refKey = referenceNode ? referenceNode.key : '末尾'
      console.log(`[DOM] 移动节点 ${movedNode.el.key} → ${refKey}`)
    }
  }
  
  // ============== 1. 最长递增子序列 LIS ==============
  function getLIS(arr) {
    const result = [0]
    const len = arr.length
  
    for (let i = 1; i < len; i++) {
      const last = result[result.length - 1]
      if (arr[i] > arr[last]) {
        result.push(i)
        continue
      }
      // 二分
      let l = 0, r = result.length - 1
      while (l < r) {
        const mid = (l + r) >> 1
        if (arr[result[mid]] < arr[i]) l = mid + 1
        else r = mid
      }
      result[l] = i
    }
    return result
  }
  
  // ============== 2. Vue3 Diff 完整实现 ==============
  function vue3Diff(oldChildren, newChildren) {
    console.log('\n=== 开始 Vue3 Diff ===')
  
    let oldStart = 0, newStart = 0
    let oldEnd = oldChildren.length - 1
    let newEnd = newChildren.length - 1
  
    // 头匹配
    while (oldStart <= oldEnd && newStart <= newEnd && oldChildren[oldStart].key === newChildren[newStart].key) {
      oldStart++, newStart++
    }
    // 尾匹配
    while (oldStart <= oldEnd && newStart <= newEnd && oldChildren[oldEnd].key === newChildren[newEnd].key) {
      oldEnd--, newEnd--
    }
  
    // 旧完 → 新增
    if (oldStart > oldEnd) {
      for (let i = newStart; i <= newEnd; i++) dom.append(newChildren[i])
      console.log('=== Vue3 Diff 结束 ===\n')
      return
    }
    // 新完 → 删除
    if (newStart > newEnd) {
      for (let i = oldStart; i <= oldEnd; i++) dom.remove(oldChildren[i])
      console.log('=== Vue3 Diff 结束 ===\n')
      return
    }
  
    // 乱序部分：构建 key 映射
    const newLen = newEnd - newStart + 1
    const keyMap = {}
    for (let i = oldStart; i <= oldEnd; i++) {
      keyMap[oldChildren[i].key] = i
    }
  
    // 新节点在旧数组中的下标
    const pos = new Array(newLen).fill(-1)
    for (let i = 0; i < newLen; i++) {
      const key = newChildren[newStart + i].key
      if (keyMap[key] !== undefined) pos[i] = keyMap[key]
    }
  
    // LIS 找出不需要移动的节点
    const lisIndices = getLIS(pos)
    let j = lisIndices.length - 1
  
    // 倒序遍历，只移动不在 LIS 里的
    for (let i = newLen - 1; i >= 0; i--) {
      const newNode = newChildren[newStart + i]
      const oldIdx = pos[i]
  
      if (oldIdx === -1) {
        dom.append(newNode)
      } else if (i !== lisIndices[j]) {
        dom.moveBefore(oldChildren[oldIdx], oldChildren[oldStart])
      } else {
        j--
      }
    }
  
    console.log('=== Vue3 Diff 结束 ===\n')
  }
  
  // ============== 测试 ==============
  const oldList3 = [VNode('a'), VNode('b'), VNode('c'), VNode('d')]
  const newList3 = [VNode('b'), VNode('a'), VNode('d'), VNode('e')]
  vue3Diff(oldList3, newList3)