export type RBTreeNodeColor = "black" | "red";

export class RBTreeNode<T> {
  value: T
  color: RBTreeNodeColor
  left: RBTreeNode<T> | null
  right: RBTreeNode<T> | null

  static isNodeBlack<P>(node: RBTreeNode<P> | null) {
    return node === null || node.color === "black";
  }

  constructor(value: T, color: RBTreeNodeColor, left: RBTreeNode<T> | null = null, right: RBTreeNode<T> | null = null) {
    this.value = value;
    this.color = color;
    this.left = left;
    this.right = right;
  }
}

interface RBComparatorFunction<T> {
  (a: T, b: T): number
}

interface VisitorCallback<T> {
  (node: RBTreeNode<T>): boolean
}

const DEFAULT_COMPARABLE_TYPES = ["number", "string", "bigint", "boolean"];

function DEFAULT_COMPARATOR<T>(a: T, b: T) {
  if (
    DEFAULT_COMPARABLE_TYPES.includes(typeof a) &&
    DEFAULT_COMPARABLE_TYPES.includes(typeof b) &&
    typeof a === typeof b
  ) {
    if (a > b) {
      return 1;
    }

    if (a < b) {
      return -1;
    }

    return 0;
  }

  return 0;
}

function preorderWithLevelAndSide<T>(
  node: RBTreeNode<T> | null,
  callback: (node: RBTreeNode<T>, level: number, side: "left" | "right" | null) => boolean,
  level: number = 0,
  side: "left" | "right" | null = null
) {
  if (node === null) return true;
  if (!callback(node, level, side)) return false;
  if (!preorderWithLevelAndSide(node.left, callback, level + 1, "left")) return false;
  return preorderWithLevelAndSide(node.right, callback, level + 1, "right");
}

export class RBTree<T> {
  root: RBTreeNode<T> | null
  comparator: RBComparatorFunction<T>

  static inorder<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>): boolean {
    if (node === null) return true;
    if (!RBTree.inorder(node.left, callback)) return false;
    if (!callback(node)) return false;
    return RBTree.inorder(node.right, callback);
  }

  static preorder<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>): boolean {
    if (node === null) return true;
    if (!callback(node)) return false;
    if (!RBTree.preorder(node.left, callback)) return false;
    return RBTree.preorder(node.right, callback);
  }

  static bfs<P>(
    node: RBTreeNode<P> | null,
    callback: VisitorCallback<P>,
    initialQueue: RBTreeNode<P>[] = []
  ): boolean {
    if (node === null) {
      return true;
    }

    // Сохраняем прежний порядок: сначала корень, затем переданная очередь.
    const queue: RBTreeNode<P>[] = [node, ...initialQueue];

    // Индекс вместо shift() позволяет извлекать элементы за O(1).
    for (let head = 0; head < queue.length; head++) {
      const current = queue[head]!;

      if (!callback(current)) {
        return false;
      }

      if (current.left !== null) {
        queue.push(current.left);
      }

      if (current.right !== null) {
        queue.push(current.right);
      }
    }

    return true;
  }

  constructor(cmp: RBComparatorFunction<T> = DEFAULT_COMPARATOR) {
    this.root = null;
    this.comparator = cmp;
  }

  #rotateLeft(node: RBTreeNode<T>, parent: RBTreeNode<T> | null) {
    if (node.right === null) {
      return;
    }

    const R = node.right;
    node.right = R.left;
    R.left = node;

    if (parent === null) {
      this.root = R;
    } else if (parent.left === node) {
      parent.left = R;
    } else {
      parent.right = R;
    }
  }

  #rotateRight(node: RBTreeNode<T>, parent: RBTreeNode<T> | null) {
    if (node.left === null) {
      return;
    }

    const L = node.left;
    node.left = L.right;
    L.right = node;

    if (parent === null) {
      this.root = L;
    } else if (parent.left === node) {
      parent.left = L;
    } else {
      parent.right = L;
    }
  }

  #insertFixup(node: RBTreeNode<T>, trace: RBTreeNode<T>[]) {
    if (this.root !== null) {
      this.root.color = "black";
    }

    if (node.color !== "red") {
      return;
    }

    if (trace.length < 2) {
      return;
    }

    const parent = trace[trace.length - 1]!;
    const grandparent = trace[trace.length - 2]!;

    if (parent.color !== "red") {
      return;
    }

    const isLeft = parent === grandparent.left;
    const uncle = isLeft ? grandparent.right : grandparent.left;

    // case 1: дядя красный
    if (!RBTreeNode.isNodeBlack(uncle)) {
      const u = uncle!;
      parent.color = "black";
      u.color = "black";
      grandparent.color = "red";
      this.#insertFixup(grandparent, trace.slice(0, -2));
      return;
    }

    const isALine = isLeft
      ? node === parent.left && parent === grandparent.left
      : node === parent.right && parent === grandparent.right;

    // case 3: линия
    if (isALine) {
      const greatGrandparent = trace[trace.length - 3] ?? null;

      isLeft
        ? this.#rotateRight(grandparent, greatGrandparent)
        : this.#rotateLeft(grandparent, greatGrandparent);

      parent.color = "black";
      grandparent.color = "red";
    }
    // case 2: зигзаг
    else {
      isLeft
        ? this.#rotateLeft(parent, grandparent)
        : this.#rotateRight(parent, grandparent);

      const greatGrandparent = trace[trace.length - 3] ?? null;

      isLeft
        ? this.#rotateRight(grandparent, greatGrandparent)
        : this.#rotateLeft(grandparent, greatGrandparent);

      node.color = "black";
      grandparent.color = "red";
    }
  }

  #insert(value: T, node: RBTreeNode<T> | null = this.root, trace: RBTreeNode<T>[] = []) {
    if (node === null) {
      this.root = new RBTreeNode(value, "black");
      return;
    }

    const diff = this.comparator(value, node.value);

    if (diff === 0) {
      return;
    }

    const insertLeft = diff < 0;
    const nodeToInsert = new RBTreeNode(value, "red");

    if (insertLeft && node.left === null) {
      node.left = nodeToInsert;
      this.#insertFixup(nodeToInsert, [...trace, node]);
      return;
    }

    if (!insertLeft && node.right === null) {
      node.right = nodeToInsert;
      this.#insertFixup(nodeToInsert, [...trace, node]);
      return;
    }

    this.#insert(value, insertLeft ? node.left : node.right, [...trace, node]);
  }

  insert(value: T) {
    this.#insert(value, this.root, []);
  }

  #getSuccessor(node: RBTreeNode<T>, trace: (RBTreeNode<T> | null)[] = []): [(RBTreeNode<T> | null), (RBTreeNode<T> | null)[]] {
    let successor = node.right;
    while (successor !== null && successor.left !== null) {
      trace.push(successor);
      successor = successor.left;
    }
    return [successor, trace];
  }

  #findParent(target: RBTreeNode<T>): RBTreeNode<T> | null {
    if (this.root === null || this.root === target) {
      return null;
    }

    const stack: Array<[RBTreeNode<T>, RBTreeNode<T>]> = [];

    if (this.root.left !== null) {
      stack.push([this.root.left, this.root]);
    }

    if (this.root.right !== null) {
      stack.push([this.root.right, this.root]);
    }

    while (stack.length > 0) {
      const [node, parent] = stack.pop()!;

      if (node === target) {
        return parent;
      }

      if (node.left !== null) {
        stack.push([node.left, node]);
      }

      if (node.right !== null) {
        stack.push([node.right, node]);
      }
    }

    return null;
  }

  #transplant(oldNode: RBTreeNode<T>, newNode: RBTreeNode<T> | null) {
    const parent = this.#findParent(oldNode);

    if (parent === null) {
      this.root = newNode;
    } else if (parent.left === oldNode) {
      parent.left = newNode;
    } else {
      parent.right = newNode;
    }
  }

  #minimumNode(node: RBTreeNode<T>): RBTreeNode<T> {
    let current = node;

    while (current.left !== null) {
      current = current.left;
    }

    return current;
  }

  #deleteFixup(node: RBTreeNode<T> | null, parent: RBTreeNode<T> | null, nodeIsLeft: boolean) {
    // node может быть null: его позиция хранится отдельно через parent/nodeIsLeft.
    while (node !== this.root && RBTreeNode.isNodeBlack(node)) {
      if (parent === null) {
        break;
      }

      if (nodeIsLeft) {
        let sibling = parent.right;

        // case 1: красный брат — преобразуем ситуацию к одному из случаев 2–4.
        if (!RBTreeNode.isNodeBlack(sibling)) {
          sibling!.color = "black";
          parent.color = "red";
          this.#rotateLeft(parent, this.#findParent(parent));
          sibling = parent.right;
        }

        // case 2: брат и оба его ребёнка чёрные — дефицит поднимается выше.
        if (
          sibling === null ||
          (RBTreeNode.isNodeBlack(sibling.left) && RBTreeNode.isNodeBlack(sibling.right))
        ) {
          if (sibling !== null) {
            sibling.color = "red";
          }
          node = parent;
          parent = this.#findParent(node);
          nodeIsLeft = parent !== null && parent.left === node;
        } else {
          // case 3: дальний ребёнок чёрный — сначала получаем случай 4.
          if (RBTreeNode.isNodeBlack(sibling.right)) {
            if (sibling.left !== null) {
              sibling.left.color = "black";
            }

            sibling.color = "red";
            this.#rotateRight(sibling, parent);
            sibling = parent.right;
          }
          // case 4: дальний ребёнок красный — завершающий поворот.
          if (sibling !== null) {
            sibling.color = parent.color;
            parent.color = "black";

            if (sibling.right !== null) {
              sibling.right.color = "black";
            }

            this.#rotateLeft(parent, this.#findParent(parent));
          }
          node = this.root;
          parent = null;
        }
      } else {
        let sibling = parent.left;

        // Зеркальный случай: брат находится слева.
        if (!RBTreeNode.isNodeBlack(sibling)) {
          sibling!.color = "black";
          parent.color = "red";
          this.#rotateRight(parent, this.#findParent(parent));
          sibling = parent.left;
        }

        if (
          sibling === null ||
          (RBTreeNode.isNodeBlack(sibling.left) && RBTreeNode.isNodeBlack(sibling.right))
        ) {
          if (sibling !== null) {
            sibling.color = "red";
          }
          node = parent;
          parent = this.#findParent(node);
          nodeIsLeft = parent !== null && parent.left === node;
        } else {
          if (RBTreeNode.isNodeBlack(sibling.left)) {
            if (sibling.right !== null) {
              sibling.right.color = "black";
            }

            sibling.color = "red";
            this.#rotateLeft(sibling, parent);
            sibling = parent.left;
          }
          if (sibling !== null) {
            sibling.color = parent.color;
            parent.color = "black";

            if (sibling.left !== null) {
              sibling.left.color = "black";
            }

            this.#rotateRight(parent, this.#findParent(parent));
          }
          node = this.root;
          parent = null;
        }
      }
    }

    if (node !== null) {
      node.color = "black";
    }
  }

  delete(value: T): boolean {
    const [target] = this.#find(value);
    if (target === null) {
      return false;
    }

    let removed = target;
    let removedColor = removed.color;
    let fixNode: RBTreeNode<T> | null;
    let fixParent: RBTreeNode<T> | null;
    let fixIsLeft: boolean;

    if (target.left === null) {
      fixNode = target.right;
      fixParent = this.#findParent(target);
      fixIsLeft = fixParent !== null && fixParent.left === target;
      this.#transplant(target, target.right);
      if (fixNode !== null) {
        fixParent = this.#findParent(fixNode);
        fixIsLeft = fixParent !== null && fixParent.left === fixNode;
      }
    } else if (target.right === null) {
      fixNode = target.left;
      fixParent = this.#findParent(target);
      fixIsLeft = fixParent !== null && fixParent.left === target;
      this.#transplant(target, target.left);
      if (fixNode !== null) {
        fixParent = this.#findParent(fixNode);
        fixIsLeft = fixParent !== null && fixParent.left === fixNode;
      }
    } else {
      removed = this.#minimumNode(target.right);
      removedColor = removed.color;
      fixNode = removed.right;
      const removedParent = this.#findParent(removed);

      if (removedParent === target) {
        fixParent = removed;
        fixIsLeft = false;
      } else {
        fixParent = removedParent;
        fixIsLeft = removedParent !== null && removedParent.left === removed;
        this.#transplant(removed, removed.right);
        removed.right = target.right;
      }

      this.#transplant(target, removed);
      removed.left = target.left;
      removed.color = target.color;
      if (fixNode !== null) {
        fixParent = this.#findParent(fixNode);
        fixIsLeft = fixParent !== null && fixParent.left === fixNode;
      }
    }

    if (removedColor === "black") {
      if (fixNode !== null && !RBTreeNode.isNodeBlack(fixNode)) {
        fixNode.color = "black";
      } else {
        this.#deleteFixup(fixNode, fixParent, fixIsLeft);
      }
    }
    return true;
  }

  #find(value: T, trace: (RBTreeNode<T> | null)[] = [this.root]): [(RBTreeNode<T> | null), (RBTreeNode<T> | null)[]] {
    const node = trace[trace.length - 1]!;

    if (node === null) {
      return [null, trace];
    }

    const diff = this.comparator(value, node.value);
    if (diff === 0) {
      return [node, trace];
    }

    const isGreater = diff > 0;
    return this.#find(value, [...trace, isGreater ? node.right : node.left]);
  }

  find(value: T) {
    const [result] = this.#find(value, [this.root]);
    return result;
  }

  has(value: T) {
    const found = this.find(value);
    return found !== null;
  }

  inOrder(callback: VisitorCallback<T>) {
    return RBTree.inorder<T>(this.root, callback);
  }

  bfs(callback: VisitorCallback<T>) {
    return RBTree.bfs(this.root, callback);
  }

  #getBlackHeight(node: RBTreeNode<T> | null = this.root): number {
    if (node === null) {
      return 1;
    }

    const leftBh = this.#getBlackHeight(node.left);
    const rightBh = this.#getBlackHeight(node.right);

    if (leftBh === -1 || rightBh === -1 || leftBh !== rightBh) {
      return -1;
    }

    if (RBTreeNode.isNodeBlack(node)) {
      return leftBh + 1;
    }

    return leftBh;
  }

  #hasTwoRedsViolation(node: RBTreeNode<T> | null = this.root): boolean {
    return !RBTree.preorder<T>(node, function (n) {
      const leftIsRed = !RBTreeNode.isNodeBlack(n.left);
      const rightIsRed = !RBTreeNode.isNodeBlack(n.right);

      return RBTreeNode.isNodeBlack(n) || (!leftIsRed && !rightIsRed);
    });
  }

  isValidRedBlackTree() {
    if (this.root === null) {
      return true;
    }

    if (!RBTreeNode.isNodeBlack(this.root)) {
      return false;
    }

    const hasValidOrdering = (
      node: RBTreeNode<T> | null,
      min: RBTreeNode<T> | null,
      max: RBTreeNode<T> | null
    ): boolean => {
      if (node === null) return true;
      if (min !== null && this.comparator(node.value, min.value) <= 0) return false;
      if (max !== null && this.comparator(node.value, max.value) >= 0) return false;
      return hasValidOrdering(node.left, min, node) &&
        hasValidOrdering(node.right, node, max);
    };

    return (
      this.#getBlackHeight(this.root) > 0 &&
      !this.#hasTwoRedsViolation(this.root) &&
      hasValidOrdering(this.root, null, null)
    );
  }

  size() {
    const trace = [];
    RBTree.inorder((this.root), function (node) {
      trace.push(node);
      return true;
    });
    return trace.length;
  }

  isEmpty() {
    return this.root === null;
  }

  min(node = this.root): T | null {
    if (node === null) {
      return null;
    }

    if (node.left === null) {
      return node.value;
    }

    return this.min(node.left);
  }

  max(node = this.root): T | null {
    if (node === null) {
      return null;
    }

    if (node.right === null) {
      return node.value;
    }

    return this.max(node.right);
  }

  clear() {
    this.root = null;
  }

  *#inorderValues(node: RBTreeNode<T> | null): Generator<T> {
    if (node === null) return;

    yield* this.#inorderValues(node.left);
    yield node.value;
    yield* this.#inorderValues(node.right);
  }

  *[Symbol.iterator]() {
    yield* this.#inorderValues(this.root);
  }

  toString() {
    return [...this].toString();
  }

  print() {
    const sideLabel: Record<"left" | "right", string> = {
      ["left"]: "L",
      ["right"]: "R",
    };

    const lines: string[] = [];

    preorderWithLevelAndSide(this.root, function (node, level, side) {
      lines.push(`${new Array(level).fill(`  `).join(``)}${side === null ? `` : `${sideLabel[side]}: `}${node.value}(${RBTreeNode.isNodeBlack(node) ? `B` : `R`})`);
      return true;
    });

    return lines.join(`\n`);
  }
}
