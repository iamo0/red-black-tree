type RBTreeNodeColor = "black" | "red";

export class RBTreeNode<T> {
  value: T
  color: RBTreeNodeColor
  left: RBTreeNode<T> | null
  right: RBTreeNode<T> | null

  constructor(value: T, color: RBTreeNodeColor, left = null, right = null) {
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

export class RedBlackTree<T> {
  root: RBTreeNode<T> | null
  comparator: RBComparatorFunction<T>

  static inorder<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>): boolean {
    if (node === null) return true;
    if (!RedBlackTree.inorder(node.left, callback)) return false;
    if (!callback(node)) return false;
    return RedBlackTree.inorder(node.right, callback);
  }

  static bfs<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>, queue: RBTreeNode<P>[] = []): boolean {
    if (node === null) return true;
    if (!callback(node)) return false;
    if (node.left !== null) queue.push(node.left);
    if (node.right !== null) queue.push(node.right);
    if (queue.length === 0) return true;
    return RedBlackTree.bfs(queue.shift()!, callback, queue);
  }

  constructor(cmp: RBComparatorFunction<T> = DEFAULT_COMPARATOR) {
    this.root = null;
    this.comparator = cmp;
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

    if (uncle === null) {
      return;
    }

    // case 1: дядя красный
    if (uncle.color === "red") {
      parent.color = "black";
      uncle.color = "black";
      grandparent.color = "red";
    }

    this.#insertFixup(grandparent, trace.slice(0, -2));
  }

  insert(value: T, node: RBTreeNode<T> | null = this.root, trace: RBTreeNode<T>[] = []) {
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
      this.#insertFixup(node, [...trace, node]);
      return;
    }

    if (!insertLeft && node.right === null) {
      node.right = nodeToInsert;
      this.#insertFixup(node, [...trace, node]);
      return;
    }

    this.insert(value, insertLeft ? node.left : node.right, [...trace, node]);
  }

  find(value: T) {
    const trace: RBTreeNode<T>[] = [];
    let isFound = false;
    this.inOrder((node) => {
      trace.push(node);
      isFound = this.comparator(node.value, value) === 0;
      return !isFound;
    });
    return isFound ? trace.slice(-1)[0] : null;
  }

  has(value: T) {
    let has = false;
    this.inOrder((node) => {
      has = this.comparator(node.value, value) === 0;
      return !has;
    });
    return has;
  }

  inOrder(callback: VisitorCallback<T>) {
    return RedBlackTree.inorder<T>(this.root, callback);
  }

  bfs(callback: VisitorCallback<T>) {
    return RedBlackTree.bfs(this.root, callback);
  }
}
