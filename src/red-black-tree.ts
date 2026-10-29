type RBTreeNodeColor = "black" | "red";

//         10
//
//   5            15
//
// 3   7       12      18
//           11          22

// 10 5 15 3 7 12 18 11 22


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

  static inorder<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>):boolean {
    if (node === null) return true;
    if (!RedBlackTree.inorder(node.left, callback)) return false;
    if (!callback(node)) return false;
    return RedBlackTree.inorder(node.right, callback);
  }

  static bfs<P>(node: RBTreeNode<P> | null, callback: VisitorCallback<P>, queue: RBTreeNode<P>[] = []):boolean {
    if (node === null) return true;
    if (!callback(node)) return false;
    if (node.left !== null) queue.push(node.left);
    if (node.right !== null) queue.push(node.right);
    if (queue.length === 0) return true;
    return RedBlackTree.bfs(queue.shift()!, callback, queue);
  }

  constructor(cmp: RBComparatorFunction<T> = DEFAULT_COMPARATOR) {
    this.root = null
    this.comparator = cmp
  }

  insert(value: T) {
    if (this.root === null) {
      this.root = new RBTreeNode(value, "black");
    }
  }

  inOrder(callback: VisitorCallback<T>) {
    return RedBlackTree.inorder<T>(this.root, callback);
  }

  bfs(callback: VisitorCallback<T>) {
    return RedBlackTree.bfs(this.root, callback);
  }
}
