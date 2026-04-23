// ============== 模拟节点 & DOM ==============
function VNode(key) {
    return { key, el: { key } } // el 模拟真实 DOM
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

// ============== Vue2 双端 Diff 完整实现 ==============
function vue2Diff(oldChildren, newChildren) {
    console.log('\n=== 开始 Vue2 双端 Diff ===')

    let oldStartIdx = 0
    let oldEndIdx = oldChildren.length - 1
    let newStartIdx = 0
    let newEndIdx = newChildren.length - 1

    let oldStartVNode = oldChildren[oldStartIdx]
    let oldEndVNode = oldChildren[oldEndIdx]
    let newStartVNode = newChildren[newStartIdx]
    let newEndVNode = newChildren[newEndIdx]

    // 建立 key 索引
    const keyToOld = {}
    oldChildren.forEach((node, idx) => {
        keyToOld[node.key] = { node, idx }
    })

    while (oldStartIdx <= oldEndIdx && newStartIdx <= newEndIdx) {
        if (!oldStartVNode) {
            oldStartVNode = oldChildren[++oldStartIdx]
        } else if (!oldEndVNode) {
            oldEndVNode = oldChildren[--oldEndIdx]
        }

        // 1. 头头匹配
        else if (oldStartVNode.key === newStartVNode.key) {
            oldStartVNode = oldChildren[++oldStartIdx]
            newStartVNode = newChildren[++newStartIdx]
        }

        // 2. 尾尾匹配
        else if (oldEndVNode.key === newEndVNode.key) {
            oldEndVNode = oldChildren[--oldEndIdx]
            newEndVNode = newChildren[--newEndIdx]
        }

        // 3. 旧头 → 新尾
        else if (oldStartVNode.key === newEndVNode.key) {
            dom.moveBefore(oldStartVNode, null)
            oldStartVNode = oldChildren[++oldStartIdx]
            newEndVNode = newChildren[--newEndIdx]
        }

        // 4. 旧尾 → 新头
        else if (oldEndVNode.key === newStartVNode.key) {
            dom.moveBefore(oldEndVNode, oldStartVNode)
            oldEndVNode = oldChildren[--oldEndIdx]
            newStartVNode = newChildren[++newStartIdx]
        }

        // 5. 查 key
        else {
            const oldInfo = keyToOld[newStartVNode.key]
            if (!oldInfo) {
                dom.append(newStartVNode)
            } else {
                dom.moveBefore(oldInfo.node, oldStartVNode)
                oldChildren[oldInfo.idx] = undefined // 标记已移动
            }
            newStartVNode = newChildren[++newStartIdx]
        }
    }

    // 新增剩余
    while (newStartIdx <= newEndIdx) {
        dom.append(newChildren[newStartIdx++])
    }

    // 删除多余
    while (oldStartIdx <= oldEndIdx) {
        const node = oldChildren[oldStartIdx++]
        if (node) dom.remove(node)
    }

    console.log('=== Vue2 Diff 结束 ===\n')
}

// ============== 测试 ==============
const oldList2 = [VNode('a'), VNode('b'), VNode('c'), VNode('d')]
const newList2 = [VNode('b'), VNode('a'), VNode('d'), VNode('e')]
vue2Diff(oldList2, newList2)