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

  static bfs<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>, queue: RBTreeNode<P>[] = []): boolean {
    if (node === null) return true;
    if (!callback(node)) return false;
    if (node.left !== null) queue.push(node.left);
    if (node.right !== null) queue.push(node.right);
    if (queue.length === 0) return true;
    return RBTree.bfs(queue.shift()!, callback, queue);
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

  #deleteFixup(parent: RBTreeNode<T> | null, grandparent: RBTreeNode<T> | null, isLeft: boolean, trace: (RBTreeNode<T> | null)[] = []) {
    if (parent === null) {
      return;
    }

    let sibling = isLeft ? parent.right : parent.left;

    if (sibling === null) {
      return;
    }

    if (!RBTreeNode.isNodeBlack(sibling)) {
      sibling.color = parent.color;
      parent.color = "red";

      isLeft
        ? this.#rotateLeft(parent, grandparent)
        : this.#rotateRight(parent, grandparent);
    }

    sibling = isLeft ? parent.right : parent.left;

    if (sibling === null) {
      return;
    }

    let near = isLeft ? sibling.left : sibling.right;
    let far = isLeft ? sibling.right : sibling.left;

    if (RBTreeNode.isNodeBlack(sibling)) {
      if (RBTreeNode.isNodeBlack(near) && RBTreeNode.isNodeBlack(far)) {
        sibling.color = "red";

        if (!RBTreeNode.isNodeBlack(parent)) {
          parent.color = "black";
        } else if (grandparent !== null) {
          const greatGrandparent = trace[trace.length - 3] ?? null;
          const parentIsLeft = grandparent.left === parent;

          this.#deleteFixup(grandparent, greatGrandparent, parentIsLeft, trace.slice(0, -1));
        }
      }

      if (!RBTreeNode.isNodeBlack(near) && RBTreeNode.isNodeBlack(far)) {
        let nearNode = near!;
        nearNode.color = sibling.color;
        sibling.color = "red";

        isLeft
          ? this.#rotateRight(sibling, parent)
          : this.#rotateLeft(sibling, parent);

        sibling = near;
        far = isLeft ? sibling!.right : sibling!.left;
      }

      if (!RBTreeNode.isNodeBlack(far)) {
        const s = sibling!;
        const f = far!;
        s.color = parent.color;
        parent.color = "black";
        f.color = "black";

        isLeft
          ? this.#rotateLeft(parent, grandparent)
          : this.#rotateRight(parent, grandparent);
      }
    }
  }

  delete(value: T): boolean {
    const [node, trace] = this.#find(value);
    if (node === null) {
      return false;
    }

    // Leaf
    if (node.left === null && node.right === null) {
      if (!RBTreeNode.isNodeBlack(node)) {
        const parent = trace[trace.length - 2]!;
        const isLeft = node === parent.left;
        parent[isLeft ? "left" : "right"] = null;
        return true;
      } else {
        const parent = trace[trace.length - 2] ?? null;
        const grandparent = trace[trace.length - 3] ?? null;

        const isLeft = parent !== null && parent !== undefined && node === parent.left;

        if (parent === null || parent === undefined) {
          this.root = null;
        } else if (isLeft) {
          parent.left = null;
        } else {
          parent.right = null;
        }

        this.#deleteFixup(parent, grandparent, isLeft, trace.slice(0, -1));
        return true;
      }
    }

    // One child
    if (node.left === null && node.right !== null || node.right === null && node.left !== null) {
      const child = (node.left === null ? node.right : node.left)!;

      if (node === this.root) {
        this.root = child;
      } else {
        const parent = trace[trace.length - 2]!;
        parent[parent.left === node ? "left" : "right"] = child;
      }

      // В валидном КЧ-дереве node с одним ребёнком всегда чёрный,
      // а ребёнок — красный; перекраска ребёнка компенсирует потерю чёрного.
      child.color = "black";
      return true;
    }

    // Two children
    if (node.left !== null && node.right !== null) {
      const [successor, successorTrace] = this.#getSuccessor(node, [...trace]);
      const successorParent = successorTrace[successorTrace.length - 1] ?? null;
      const successorGrandParent = successorTrace[successorTrace.length - 2] ?? null;

      // Red successor
      if (!RBTreeNode.isNodeBlack(successor)) {
        const s = successor!;
        const sp = successorParent!;
        node.value = s.value;
        sp[sp.left === s ? "left" : "right"] = s.right;
        return true;
      }
      // Black successor
      else {
        // Right successor child is red
        if (successor !== null && !RBTreeNode.isNodeBlack(successor.right)) {
          const sp = successorParent!;
          node.value = successor.value;
          sp[sp.left === successor ? "left" : "right"] = successor.right;
          successor.right!.color = "black";
          return true;
        }
        // Right successor is black
        else {
          const sp = successorParent!;
          const isLeft = sp.left === successor;
          node.value = successor!.value;
          sp[sp.left === successor ? "left" : "right"] = null;
          this.#deleteFixup(successorParent, successorGrandParent, isLeft, successorTrace); return true;
        }
      }
    }

    throw new Error("unreachable");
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

    return (
      this.#getBlackHeight(this.root) > 0 &&
      !this.#hasTwoRedsViolation(this.root)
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
