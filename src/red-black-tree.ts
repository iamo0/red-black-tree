type RBTreeNodeColor = "black" | "red";

class RBTreeNode<T> {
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

  constructor(cmp: RBComparatorFunction<T> = DEFAULT_COMPARATOR) {
    this.root = null
    this.comparator = cmp
  }

  insert(value: T) {
    if (this.root === null) {
      this.root = new RBTreeNode(value, "black");
    }
  }
}
