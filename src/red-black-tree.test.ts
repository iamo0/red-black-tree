import { describe, it, expect, mock } from 'bun:test';
import { RBTree, RBTreeNode } from './red-black-tree';

describe('RedBlackTree', () => {
  describe('пункт 0.1: экспорт RBTreeNode', () => {
    it('RBTreeNode экспортируется как класс и конструируется с (value, color, left, right)', () => {
      const left = new RBTreeNode(2, 'black');
      const right = new RBTreeNode(8, 'black');
      const node = new RBTreeNode(5, 'red', left, right);

      expect(node.value).toBe(5);
      expect(node.color).toBe('red');
      expect(node.left).toBe(left);
      expect(node.right).toBe(right);

      const leaf = new RBTreeNode(1, 'black');
      expect(leaf.left).toBeNull();
      expect(leaf.right).toBeNull();
    });
  });

  describe('пункт 1.1: создание пустого дерева', () => {
    it('новое дерево имеет root = null', () => {
      const tree = new RBTree<number>();
      expect(tree.root).toBeNull();
    });
  });

  describe('пункт 1.2: компаратор в конструкторе', () => {
    it('принимает кастомный компаратор и сохраняет его', () => {
      const cmp = (a: number, b: number) => a - b;
      const tree = new RBTree<number>(cmp);
      expect(tree.comparator).toBe(cmp);
    });

    it('без аргумента использует компаратор по умолчанию', () => {
      const tree = new RBTree<number>();
      expect(typeof tree.comparator).toBe('function');
      expect(tree.comparator(1, 2)).toBeLessThan(0);
      expect(tree.comparator(2, 1)).toBeGreaterThan(0);
      expect(tree.comparator(2, 2)).toBe(0);
    });
  });

  describe('пункт 1.3: вставка одного элемента создаёт корень', () => {
    it('после вставки в пустое дерево root указывает на узел со значением', () => {
      const tree = new RBTree<number>();
      tree.insert(42);
      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(42);
    });
  });

  describe('пункт 1.4: корень всегда чёрный', () => {
    it('первый вставленный узел становится чёрным корнем', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.root!.color).toBe('black');
    });
  });

  describe('пункт 2.1: inOrder — левый → узел → правый', () => {
    it('вызывает колбэк для каждого узла в возрастающем порядке и возвращает true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = { value: 5, color: 'red', left: null, right: null };
      tree.root!.right = { value: 15, color: 'red', left: null, right: null };
      tree.root!.left!.left = { value: 2, color: 'black', left: null, right: null };
      tree.root!.left!.right = { value: 7, color: 'black', left: null, right: null };

      const seen: number[] = [];
      const result = tree.inOrder((node) => {
        seen.push(node.value);
        return true;
      });

      expect(seen).toEqual([2, 5, 7, 10, 15]);
      expect(result).toBe(true);
    });
  });

  describe('пункт 2.1+: inOrder на пустом дереве', () => {
    it('колбэк не вызывается, возвращает true', () => {
      const tree = new RBTree<number>();
      let calls = 0;
      const result = tree.inOrder(() => {
        calls++;
        return true;
      });

      expect(calls).toBe(0);
      expect(result).toBe(true);
    });
  });

  describe('пункт 2.2: inOrder поддерживает ранний выход', () => {
    it('возврат false из колбэка останавливает обход и inOrder возвращает false', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = { value: 5, color: 'red', left: null, right: null };
      tree.root!.right = { value: 15, color: 'red', left: null, right: null };
      tree.root!.left!.left = { value: 2, color: 'black', left: null, right: null };
      tree.root!.left!.right = { value: 7, color: 'black', left: null, right: null };

      const seen: number[] = [];
      const result = tree.inOrder((node) => {
        seen.push(node.value);
        return node.value !== 5;
      });

      expect(seen).toEqual([2, 5]);
      expect(result).toBe(false);
    });
  });

  describe('пункт 2.3: bfs — обход в ширину (по уровням)', () => {
    it('вызывает колбэк по уровням, слева направо, для дерева с неравноглубокими ветвями; возвращает true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');
      tree.root!.right!.right = new RBTreeNode(20, 'red');
      tree.root!.left!.left!.left = new RBTreeNode(1, 'black');
      tree.root!.right!.right!.left = new RBTreeNode(17, 'black');

      const seen: number[] = [];
      const result = tree.bfs((node) => {
        seen.push(node.value);
        return true;
      });

      expect(seen).toEqual([10, 5, 15, 2, 7, 20, 1, 17]);
      expect(result).toBe(true);
    });

    it('итеративный BFS сохраняет порядок обхода и ранний выход на большом дереве', () => {
      const tree = new RBTree<number>();
      for (let i = 0; i < 4095; i++) {
        tree.insert(i);
      }

      const visited: number[] = [];
      const result = tree.bfs((node) => {
        visited.push(node.value);
        return visited.length < 37;
      });
      expect(result).toBe(false);
      expect(visited).toHaveLength(37);
      expect(new Set(visited).size).toBe(37);
    });
  });

  describe('пункт 2.4: bfs поддерживает ранний выход', () => {
    it('возврат false из колбэка останавливает обход и bfs возвращает false', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');
      tree.root!.right!.right = new RBTreeNode(20, 'red');
      tree.root!.left!.left!.left = new RBTreeNode(1, 'black');
      tree.root!.right!.right!.left = new RBTreeNode(17, 'black');

      const seen: number[] = [];
      const result = tree.bfs((node) => {
        seen.push(node.value);
        return node.value !== 7;
      });

      expect(seen).toEqual([10, 5, 15, 2, 7]);
      expect(result).toBe(false);
    });
  });

  describe('пункт 2.6.1: find — существующий узел', () => {
    it('возвращает узел с искомым значением на ручном дереве', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');

      const foundLeft = tree.find(7);
      expect(foundLeft).not.toBeNull();
      expect(foundLeft!.value).toBe(7);

      const foundRoot = tree.find(10);
      expect(foundRoot).not.toBeNull();
      expect(foundRoot).toBe(tree.root);
    });
  });

  describe('пункт 2.6.2: find — отсутствующее значение', () => {
    it('возвращает null для значений, которых нет в дереве', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');

      expect(tree.find(6)).toBeNull();
      expect(tree.find(99)).toBeNull();
      expect(tree.find(0)).toBeNull();
    });
  });

  describe('пункт 2.6.3: find на пустом дереве', () => {
    it('возвращает null (characterization / regression guard)', () => {
      const tree = new RBTree<number>();
      expect(tree.find(10)).toBeNull();
    });
  });

  describe('пункт 2.6.4: has — boolean-обёртка над find', () => {
    it('возвращает true для существующих и false для отсутствующих значений', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.root!.left = new RBTreeNode(5, 'black');
      tree.root!.right = new RBTreeNode(15, 'black');
      tree.root!.left!.left = new RBTreeNode(2, 'red');
      tree.root!.left!.right = new RBTreeNode(7, 'red');

      expect(tree.has(10)).toBe(true);
      expect(tree.has(2)).toBe(true);
      expect(tree.has(7)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.has(6)).toBe(false);
      expect(tree.has(99)).toBe(false);
      expect(tree.has(0)).toBe(false);

      const empty = new RBTree<number>();
      expect(empty.has(1)).toBe(false);
    });
  });

  describe('пункт 3.1: вставка меньшего идёт влево', () => {
    it('после вставки 10, 5, 15, 3 — структура 10 ← 5 ← 3 и 10 → 15', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(3);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
    });
  });

  describe('пункт 3.2: вставка большего идёт вправо', () => {
    it('после вставки 10, 15, 5, 20 — структура 10 → 15 → 20 и 10 ← 5', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(15);
      tree.insert(5);
      tree.insert(20);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(20);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
    });
  });

  describe('пункт 3.3: вставка дубликата игнорируется', () => {
    it('повторная вставка существующего значения не меняет структуру', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(5);
      tree.insert(10);
      tree.insert(15);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);

      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15]);
    });
  });

  describe('пункт 3.4: новый вставленный узел — красный', () => {
    it('узлы, вставленные в дерево с чёрным родителем, красные', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.color).toBe('red');
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.color).toBe('red');
    });
  });

  describe('пункт 3.5: кастомный компаратор используется при вставке и поиске', () => {
    it('обратный компаратор меняет направление вставки и работает для find/has', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);

      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(15);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(5);

      expect(tree.find(5)).not.toBeNull();
      expect(tree.find(5)!.value).toBe(5);
      expect(tree.find(10)).not.toBeNull();
      expect(tree.find(15)).not.toBeNull();

      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.find(7)).toBeNull();
      expect(tree.has(7)).toBe(false);
    });
  });

  describe('пункт 4.1: дядя красный — перекраска (case 1)', () => {
    it('после вставки 10, 5, 15, 3 перекрашиваются 5, 15 и корень 10', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(3);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);

      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.left!.left!.color).toBe('red');
    });
  });

  describe('пункт 4.2: дядя чёрный, «зигзаг» (case 2)', () => {
    it('после вставки 10, 5, 15, 1, 2 зигзаг преобразуется поворотом, затем case 3', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(1);
      tree.insert(2);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(2);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(1);
      expect(tree.root!.left!.left!.color).toBe('red');

      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(5);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([1, 2, 5, 10, 15]);
    });
  });

  describe('пункт 4.3: дядя чёрный, «линия» (case 3)', () => {
    it('после вставки 10, 15, 5, 1, 0 линия разрешается поворотом вокруг grandparent и перекраской', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(15);
      tree.insert(5);
      tree.insert(1);
      tree.insert(0);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(1);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(0);
      expect(tree.root!.left!.left!.color).toBe('red');

      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(5);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([0, 1, 5, 10, 15]);
    });
  });

  describe('пункт 4.4: зеркальные случаи (дядя справа / зигзаг вправо / линия вправо)', () => {
    it('зеркало case 1: дядя красный слева — insert(17) в [10, 15, 5]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(15);
      tree.insert(5);
      tree.insert(17);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(17);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 17]);
    });

    it('зеркало case 2: зигзаг вправо — insert(17) в [10, 5, 15, 20]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(20);
      tree.insert(17);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(17);
      expect(tree.root!.right!.color).toBe('black');

      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(15);
      expect(tree.root!.right!.left!.color).toBe('red');

      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(20);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 17, 20]);
    });

    it('зеркало case 3: линия вправо — insert(21) в [10, 5, 15, 20]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(20);
      tree.insert(21);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');

      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(15);
      expect(tree.root!.right!.left!.color).toBe('red');

      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(21);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 20, 21]);
    });
  });

  describe('пункт 5.1: корень чёрный после любой вставки', () => {
    it('после каждой из последовательных вставок 1..7 (включая смены корня поворотом) root.color === "black"', () => {
      const tree = new RBTree<number>();
      for (const v of [1, 2, 3, 4, 5, 6, 7]) {
        tree.insert(v);
        expect(tree.root).not.toBeNull();
        expect(tree.root!.color).toBe('black');
      }
    });
  });

  describe('пункт 5.2: нет двух красных подряд', () => {
    function redRedViolations(tree: RBTree<number>): string[] {
      const violations: string[] = [];
      tree.inOrder((node) => {
        if (node.color === 'red') {
          if (node.left !== null && node.left.color === 'red') {
            violations.push(`${node.value}(R)→${node.left.value}(R)`);
          }
          if (node.right !== null && node.right.color === 'red') {
            violations.push(`${node.value}(R)→${node.right.value}(R)`);
          }
        }
        return true;
      });
      return violations;
    }

    it('после каждой вставки в возрастающей последовательности 1..10 нет двух красных подряд', () => {
      const tree = new RBTree<number>();
      for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        tree.insert(v);
        expect(redRedViolations(tree)).toEqual([]);
      }
    });

    it('после каждой вставки в убывающей последовательности 10..1 нет двух красных подряд', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]) {
        tree.insert(v);
        expect(redRedViolations(tree)).toEqual([]);
      }
    });

    it('после каждой вставки в смешанной последовательности нет двух красных подряд', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0]) {
        tree.insert(v);
        expect(redRedViolations(tree)).toEqual([]);
      }
    });

    it('в финальном дереве есть хотя бы один красный узел (sanity: инвариант не проверяется тривиально)', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0]) {
        tree.insert(v);
      }
      let redCount = 0;
      tree.inOrder((node) => {
        if (node.color === 'red') redCount++;
        return true;
      });
      expect(redCount).toBeGreaterThan(0);
    });
  });

  describe('пункт 5.3: чёрная высота одинакова для всех путей (null считается чёрным — п.5.4)', () => {
    function blackHeight(node: RBTreeNode<number> | null): number {
      if (node === null) return 1;
      const lh = blackHeight(node.left);
      if (lh < 0) return -1;
      const rh = blackHeight(node.right);
      if (rh < 0) return -1;
      if (lh !== rh) return -1;
      return lh + (node.color === 'black' ? 1 : 0);
    }

    function isConsistent(tree: RBTree<number>): boolean {
      return blackHeight(tree.root) >= 0;
    }

    it('helper sanity (п.5.4): одиночный чёрный корень [10] даёт bh = 2 (10 + null)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(blackHeight(tree.root)).toBe(2);
    });

    it('helper sanity: пустое дерево даёт bh = 1 (только null)', () => {
      const tree = new RBTree<number>();
      expect(blackHeight(tree.root)).toBe(1);
    });

    it('после каждой вставки 1..10 чёрная высота всех путей одинакова', () => {
      const tree = new RBTree<number>();
      for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        tree.insert(v);
        expect(isConsistent(tree)).toBe(true);
      }
    });

    it('после каждой вставки 10..1 чёрная высота всех путей одинакова', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]) {
        tree.insert(v);
        expect(isConsistent(tree)).toBe(true);
      }
    });

    it('после каждой вставки в смешанной последовательности чёрная высота одинакова', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20]) {
        tree.insert(v);
        expect(isConsistent(tree)).toBe(true);
      }
    });
  });

  describe('пункт 6.1: удаление красного листа', () => {
    it('delete(5) на [10, 5, 15] удаляет красный лист 5, возвращает true, структура сохраняется', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('red');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.find(5)).toBeNull();

      expect(tree.root!.left).toBeNull();

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([10, 15]);
    });

    it('delete на несуществующем значении возвращает false и не меняет дерево', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.delete(99)).toBe(false);

      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15]);
    });

    it('delete на пустом дереве возвращает false, root остаётся null', () => {
      const tree = new RBTree<number>();
      expect(tree.delete(1)).toBe(false);
      expect(tree.root).toBeNull();
    });
  });

  describe('пункт 6.2: удаление узла с одним ребёнком', () => {
    it('delete(5) на [10, 5, 15, 1] удаляет чёрный узел 5 с одним красным ребёнком 1 (ребёнок становится чёрным)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(1);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(1);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.find(5)).toBeNull();

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(1);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([1, 10, 15]);
    });

    it('delete(15) на [10, 5, 15, 20] удаляет чёрный узел 15 с одним красным ребёнком 20', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(20);

      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(20);
      expect(tree.root!.right!.right!.color).toBe('red');
      expect(tree.root!.right!.left).toBeNull();

      expect(tree.delete(15)).toBe(true);

      expect(tree.has(15)).toBe(false);

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 20]);
    });

    it('delete(10) на [10, 20] удаляет корень 10 с одним красным ребёнком 20 (root-подслучай)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(20);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left).toBeNull();
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(20);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.left).toBeNull();
      expect(tree.root!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20]);
    });
  });

  describe('пункт 6.2.1: delete — node левый ребёнок parent, единственный ребёнок справа', () => {
    it('delete(5) на [10, 5, 15, 7]: 5 — левый ребёнок 10, единственный ребёнок 7 справа; после удаления 7 — левый ребёнок 10, 15 сохранён', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(7);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(7);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.has(7)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(7);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([7, 10, 15]);
    });
  });

  describe('пункт 6.3: удаление узла с двумя детьми (successor = red leaf)', () => {
    it('delete(5) на [10, 5, 15, 3, 7]: у 5 двое детей, successor = 7 (red leaf); 5 становится 7 (чёрным), 7 исчезает со своего места', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(3);
      tree.insert(7);

      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(7);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.delete(5)).toBe(true);

      expect(tree.has(5)).toBe(false);
      expect(tree.has(3)).toBe(true);
      expect(tree.has(7)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(7);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.left!.left!.color).toBe('red');

      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([3, 7, 10, 15]);
    });

    it('delete(10) на [10, 5, 15, 12]: у корня двое детей, successor = 12 (red leaf); корень становится 12(B)', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(15);
      tree.insert(12);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(12);
      expect(tree.root!.right!.left!.color).toBe('red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(12)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(12);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(15);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 12, 15]);
    });
  });

  describe('пункт 6.4.1: удаление чёрного листа — case 2 (дядя чёрный, оба ребёнка чёрные, parent красный)', () => {
    it('delete(15) на ручном дереве: 15(B) — лист, sibling 5(B) с двумя null, parent 10(R) → 5→R, 10→B, балансировка', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'red');
      tree.root.right = new RBTreeNode(25, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(15, 'black');

      expect(tree.delete(15)).toBe(true);

      expect(tree.has(15)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(25)).toBe(true);

      expect(tree.root!.value).toBe(20);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');

      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.left!.left).toBeNull();
      expect(tree.root!.left!.left!.right).toBeNull();

      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(25);
      expect(tree.root!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 20, 25]);
    });
  });

  describe('пункт 6.4.2: удаление чёрного листа — case 1 (sibling красный)', () => {
    it('delete(10) на ручном дереве: 10(B) — лист, sibling 30(R), parent 20(B) → rotateLeft(20), перекраска, затем case 2', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'red');
      tree.root.right.left = new RBTreeNode(25, 'black');
      tree.root.right.right = new RBTreeNode(35, 'black');
      tree.root.right.right.right = new RBTreeNode(37, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);
      expect(tree.has(37)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(30);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(20);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(25);
      expect(tree.root!.left!.right!.color).toBe('red');
      expect(tree.root!.left!.right!.left).toBeNull();
      expect(tree.root!.left!.right!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(35);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(37);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20, 25, 30, 35, 37]);
    });
  });

  describe('пункт 6.4.3: удаление чёрного листа — case 3 (near red, far black) → падает в case 4', () => {
    it('delete(10) на ручном дереве: 10(B) — лист, sibling 30(B), near 25(R), far null; rotateRight(30) + перекраска, затем case 4 → rotateLeft(20)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.right.left = new RBTreeNode(25, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(30)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(25);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(20);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20, 25, 30]);
    });
  });

  describe('пункт 6.4.4: удаление чёрного листа — case 4 (far красный, near чёрный)', () => {
    it('delete(10) на ручном дереве: 10(B) — лист, sibling 30(B), near null, far 35(R); rotateLeft(20) + перекраска, done', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.right.right = new RBTreeNode(35, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(30);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(20);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(35);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([20, 30, 35]);
    });
  });

  describe('пункт 6.4.5: зеркала case 1, 3, 4 (isLeft=false; case 2 с isLeft=false покрыт в 6.4.1)', () => {
    it('mirror case 1: delete(30) на [20(B) ← 10(R) ← 5(B) ← 3(R), 10 → 15(B), 20 → 30(B)]: sibling 10(R), rotateRight(20), case 2', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'red');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(15, 'black');
      tree.root.left.left.left = new RBTreeNode(3, 'red');

      expect(tree.delete(30)).toBe(true);

      expect(tree.has(30)).toBe(false);
      expect(tree.has(3)).toBe(true);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(20)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(3);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(15);
      expect(tree.root!.right!.left!.color).toBe('red');
      expect(tree.root!.right!.left!.left).toBeNull();
      expect(tree.root!.right!.left!.right).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([3, 5, 10, 15, 20]);
    });

    it('mirror case 3: delete(30) на [20(B) ← 10(B) → 15(R), 20 → 30(B)]: sibling 10(B), near 15(R), far null; rotateLeft(10, 20), case 4 → rotateRight(20)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.right = new RBTreeNode(15, 'red');

      expect(tree.delete(30)).toBe(true);

      expect(tree.has(30)).toBe(false);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(20)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(15);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([10, 15, 20]);
    });

    it('mirror case 4: delete(30) на [20(B) ← 10(B) ← 5(R), 20 → 30(B)]: sibling 10(B), near null, far 5(R); rotateRight(20) + перекраска, done', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'red');

      expect(tree.delete(30)).toBe(true);

      expect(tree.has(30)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(20)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(10);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(20);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 20]);
    });
  });

  describe('пункт 6.4.6: delete двухдетного node, successor чёрный с красным ребёнком (successor === node.right)', () => {
    it('delete(10) на [10(B) ← 5(B), 10 → 15(B) → 17(R)]: successor = 15(B), ребёнок 17(R); 10 становится 15, 17 → black, без fixup', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(5, 'black');
      tree.root.right = new RBTreeNode(15, 'black');
      tree.root.right.right = new RBTreeNode(17, 'red');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(17)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(15);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(5);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(17);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 15, 17]);
    });
  });

  describe('пункт 6.4.6.1: delete двухдетного node, successor чёрный с красным ребёнком (successor — left-descend от node.right)', () => {
    it('delete(20) на [20(B) ← 10(B) ← 5(B), 10 → 15(B); 20 → 30(B) ← 25(B) → 27(R), 30 → 35(B)]: successor = 25(B), ребёнок 27(R); 20 → 25(B), 30.left → 27(B), 35 сохранён', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(15, 'black');
      tree.root.right.left = new RBTreeNode(25, 'black');
      tree.root.right.left.right = new RBTreeNode(27, 'red');
      tree.root.right.right = new RBTreeNode(35, 'black');

      expect(tree.delete(20)).toBe(true);

      expect(tree.has(20)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(15)).toBe(true);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(27)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(25);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('black');
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(15);
      expect(tree.root!.left!.right!.color).toBe('black');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(27);
      expect(tree.root!.right!.left!.color).toBe('black');
      expect(tree.root!.right!.left!.left).toBeNull();
      expect(tree.root!.right!.left!.right).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(35);
      expect(tree.root!.right!.right!.color).toBe('black');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 25, 27, 30, 35]);
    });
  });

  describe('пункт 6.4.7: delete двухдетного node, successor чёрный leaf (node.color === "red", successor === node.right)', () => {
    it('delete(10) на [20(B) ← 10(R) ← 5(B), 10 → 17(B); 20 → 30(B)]: successor = 17(B) leaf, node.value=17, case 2 (5→R, 17→B)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'red');
      tree.root.right = new RBTreeNode(30, 'black');
      tree.root.left.left = new RBTreeNode(5, 'black');
      tree.root.left.right = new RBTreeNode(17, 'black');

      expect(tree.delete(10)).toBe(true);

      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(17)).toBe(true);
      expect(tree.has(20)).toBe(true);
      expect(tree.has(30)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(20);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(17);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.left!.left).toBeNull();
      expect(tree.root!.left!.left!.right).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 17, 20, 30]);
    });
  });

  describe('пункт 6.4.7.1: delete двухдетного node, successor чёрный leaf (successor — left-descend от node.right; ловит `sp.left === successor` после detach)', () => {
    it('delete(20) на [20(B) ← 10(B) ← 5(R), 10 → 15(R); 20 → 30(R) ← 25(B), 30 → 35(B)]: successor = 25(B) — левый ребёнок 30, isLeft=true → case 2 (35→R, 30→B)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(20, 'black');
      tree.root.left = new RBTreeNode(10, 'black');
      tree.root.right = new RBTreeNode(30, 'red');
      tree.root.left.left = new RBTreeNode(5, 'red');
      tree.root.left.right = new RBTreeNode(15, 'red');
      tree.root.right.left = new RBTreeNode(25, 'black');
      tree.root.right.right = new RBTreeNode(35, 'black');

      expect(tree.delete(20)).toBe(true);

      expect(tree.has(20)).toBe(false);
      expect(tree.has(25)).toBe(true);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(35)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(5)).toBe(true);
      expect(tree.has(15)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(25);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(10);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(5);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.right).not.toBeNull();
      expect(tree.root!.left!.right!.value).toBe(15);
      expect(tree.root!.left!.right!.color).toBe('red');

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(30);
      expect(tree.root!.right!.color).toBe('black');
      expect(tree.root!.right!.left).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(35);
      expect(tree.root!.right!.right!.color).toBe('red');

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([5, 10, 15, 25, 30, 35]);
    });
  });

  describe('пункт 6.4.7.2: delete двухдетного node с чёрным successor-leaf, node.color === "black" (требует рекурсии в #deleteFixup в case 2)', () => {
    it('delete(20) на [50(B) ← 20(B) ← 10(B), 20 → 30(B); 50 → 80(B) ← 60(B) → 90(B)]: successor = 30(B) leaf, node (20) black; case 2 → 10→R (недостаточно), проброс к корню, 80→R', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(50, 'black');
      tree.root.left = new RBTreeNode(20, 'black');
      tree.root.right = new RBTreeNode(80, 'black');
      tree.root.left.left = new RBTreeNode(10, 'black');
      tree.root.left.right = new RBTreeNode(30, 'black');
      tree.root.right.left = new RBTreeNode(60, 'black');
      tree.root.right.right = new RBTreeNode(90, 'black');

      expect(tree.delete(20)).toBe(true);

      expect(tree.has(20)).toBe(false);
      expect(tree.has(30)).toBe(true);
      expect(tree.has(10)).toBe(true);
      expect(tree.has(50)).toBe(true);
      expect(tree.has(60)).toBe(true);
      expect(tree.has(80)).toBe(true);
      expect(tree.has(90)).toBe(true);

      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(50);
      expect(tree.root!.color).toBe('black');

      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(30);
      expect(tree.root!.left!.color).toBe('black');
      expect(tree.root!.left!.left).not.toBeNull();
      expect(tree.root!.left!.left!.value).toBe(10);
      expect(tree.root!.left!.left!.color).toBe('red');
      expect(tree.root!.left!.left!.left).toBeNull();
      expect(tree.root!.left!.left!.right).toBeNull();
      expect(tree.root!.left!.right).toBeNull();

      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(80);
      expect(tree.root!.right!.color).toBe('red');
      expect(tree.root!.right!.left).not.toBeNull();
      expect(tree.root!.right!.left!.value).toBe(60);
      expect(tree.root!.right!.left!.color).toBe('black');
      expect(tree.root!.right!.left!.left).toBeNull();
      expect(tree.root!.right!.left!.right).toBeNull();
      expect(tree.root!.right!.right).not.toBeNull();
      expect(tree.root!.right!.right!.value).toBe(90);
      expect(tree.root!.right!.right!.color).toBe('black');
      expect(tree.root!.right!.right!.left).toBeNull();
      expect(tree.root!.right!.right!.right).toBeNull();

      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      expect(values).toEqual([10, 30, 50, 60, 80, 90]);
    });
  });

  describe('пункт 6.5: сохранение инвариантов КЧ-дерева после удаления', () => {
    function blackHeight(node: RBTreeNode<number> | null): number {
      if (node === null) return 1;
      const lh = blackHeight(node.left);
      if (lh < 0) return -1;
      const rh = blackHeight(node.right);
      if (rh < 0) return -1;
      if (lh !== rh) return -1;
      return lh + (node.color === 'black' ? 1 : 0);
    }

    function redRedViolations(tree: RBTree<number>): string[] {
      const violations: string[] = [];
      tree.inOrder((node) => {
        if (node.color === 'red') {
          if (node.left !== null && node.left.color === 'red') {
            violations.push(`${node.value}(R)→${node.left.value}(R)`);
          }
          if (node.right !== null && node.right.color === 'red') {
            violations.push(`${node.value}(R)→${node.right.value}(R)`);
          }
        }
        return true;
      });
      return violations;
    }

    function inOrderValues(tree: RBTree<number>): number[] {
      const values: number[] = [];
      tree.inOrder((node) => {
        values.push(node.value);
        return true;
      });
      return values;
    }

    function assertInvariants(tree: RBTree<number>) {
      if (tree.root !== null) {
        expect(tree.root.color).toBe('black');
      }

      expect(redRedViolations(tree)).toEqual([]);
      expect(blackHeight(tree.root)).toBeGreaterThanOrEqual(1);

      const values = inOrderValues(tree);
      const sorted = [...values].sort((a, b) => a - b);
      expect(values).toEqual(sorted);
    }

    it('после каждого delete(15, 5, 1, 20, 10, 0, 25, 12, 18, 17) на дереве из insert([10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) инварианты сохранены и длина уменьшилась на 1', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
      }

      const initial = inOrderValues(tree);
      expect(initial).toHaveLength(15);
      assertInvariants(tree);

      let size = initial.length;
      const toDelete = [15, 5, 1, 20, 10, 0, 25, 12, 18, 17];

      for (const v of toDelete) {
        expect(tree.delete(v)).toBe(true);
        size -= 1;
        expect(inOrderValues(tree)).toHaveLength(size);
        assertInvariants(tree);
      }

      expect(inOrderValues(tree)).toEqual([2, 3, 7, 8, 14]);
    });

    it('удаление всех элементов по одному: после каждого шага инварианты, в конце root === null и bh = 1', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
      }

      const all = inOrderValues(tree).reverse();

      for (const v of all) {
        expect(tree.delete(v)).toBe(true);
        assertInvariants(tree);
      }

      expect(tree.root).toBeNull();
      expect(inOrderValues(tree)).toEqual([]);
      expect(blackHeight(tree.root)).toBe(1);
    });

    it('удаление корня на каждом шаге: корень остаётся чёрным и инварианты сохраняются', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
      }

      while (tree.root !== null) {
        const rootValue = tree.root.value;
        expect(tree.delete(rootValue)).toBe(true);
        assertInvariants(tree);
      }

      expect(tree.root).toBeNull();
    });

    it('случайные последовательности insert/delete сохраняют содержимое и все инварианты после каждой операции', () => {
      // Детерминированный PRNG: тест воспроизводим при любом запуске.
      let state = 0x12345678;
      const random = () => {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        return state / 0x100000000;
      };

      const tree = new RBTree<number>();
      const expected = new Set<number>();

      for (let i = 0; i < 2500; i++) {
        const value = Math.floor(random() * 200);

        if (random() < 0.52) {
          tree.insert(value);
          expected.add(value);
        } else {
          expect(tree.delete(value)).toBe(expected.delete(value));
        }

        expect(tree.isValidRedBlackTree()).toBe(true);
        expect([...tree]).toEqual([...expected].sort((a, b) => a - b));
        expect(tree.size()).toBe(expected.size);
      }
    });

    it('многократные циклы удаления и повторной вставки сохраняют валидность', () => {
      const tree = new RBTree<number>();
      for (let round = 0; round < 40; round++) {
        const values = Array.from({ length: 60 }, (_, i) => i + round * 100);

        // Перемешиваем значения с фиксированным seed.
        for (let i = values.length - 1; i > 0; i--) {
          const j = (i * 17 + round * 13) % (i + 1);
          [values[i], values[j]] = [values[j]!, values[i]!];
        }

        for (const value of values) {
          tree.insert(value);
          expect(tree.isValidRedBlackTree()).toBe(true);
        }

        for (const value of values) {
          expect(tree.delete(value)).toBe(true);
          expect(tree.isValidRedBlackTree()).toBe(true);
        }

        expect(tree.isEmpty()).toBe(true);
      }
    });
  });

  describe('пункт 7.1: isValidRedBlackTree — проверка инвариантов КЧ-дерева (5.1–5.4)', () => {
    it('пустое дерево — true (нет нарушений)', () => {
      const tree = new RBTree<number>();
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('одиночный чёрный корень — true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('валидное дерево после 15 insert и 10 delete — true на каждом шаге', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 2, 8, 12, 18, 3, 17, 0, 7, 20, 14, 25]) {
        tree.insert(v);
        expect(tree.isValidRedBlackTree()).toBe(true);
      }
      for (const v of [15, 5, 1, 20, 10, 0, 25, 12, 18, 17]) {
        tree.delete(v);
        expect(tree.isValidRedBlackTree()).toBe(true);
      }
    });

    it('красный корень — false (5.1)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'red');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });

    it('два красных подряд — false (5.2)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(5, 'red');
      tree.root.left.left = new RBTreeNode(2, 'red');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });

    it('разная чёрная высота — false (5.3)', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(5, 'black');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });

    it('isValidRedBlackTree отклоняет дерево с нарушенным BST-порядком', () => {
      const tree = new RBTree<number>();
      tree.root = new RBTreeNode(10, 'black');
      tree.root.left = new RBTreeNode(15, 'red');
      expect(tree.isValidRedBlackTree()).toBe(false);
    });
  });

  describe('пункт 7.2: size / isEmpty', () => {
    it('пустое дерево: size() === 0, isEmpty() === true', () => {
      const tree = new RBTree<number>();
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
    });

    it('после одной вставки: size() === 1, isEmpty() === false', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.size()).toBe(1);
      expect(tree.isEmpty()).toBe(false);
    });

    it('после нескольких вставок: size() совпадает с количеством уникальных значений', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.size()).toBe(5);
      expect(tree.isEmpty()).toBe(false);
    });

    it('вставка дубликата не увеличивает size', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      tree.insert(5);
      tree.insert(10);
      tree.insert(5);
      tree.insert(10);
      expect(tree.size()).toBe(2);
    });

    it('успешный delete уменьшает size на 1', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      expect(tree.size()).toBe(3);
      expect(tree.delete(5)).toBe(true);
      expect(tree.size()).toBe(2);
    });

    it('delete несуществующего значения не меняет size', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      expect(tree.delete(99)).toBe(false);
      expect(tree.size()).toBe(3);
    });

    it('после удаления всех элементов: size() === 0, isEmpty() === true, root === null', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      for (const v of [10, 5, 15, 1, 20]) {
        expect(tree.delete(v)).toBe(true);
      }
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
      expect(tree.root).toBeNull();
    });

    it('многократные циклы insert/delete держат size в согласии с содержимым', () => {
      const tree = new RBTree<number>();
      const values = [10, 5, 15, 1, 20, 7, 12, 17, 3, 8];
      let expected = 0;

      for (const v of values) {
        tree.insert(v);
        expected += 1;
        expect(tree.size()).toBe(expected);
      }

      for (const v of [5, 20, 3, 15]) {
        expect(tree.delete(v)).toBe(true);
        expected -= 1;
        expect(tree.size()).toBe(expected);
        expect(tree.isEmpty()).toBe(false);
      }
    });
  });

  describe('пункт 8.1: min / max — крайние значения по компаратору', () => {
    it('пустое дерево: min() === null, max() === null', () => {
      const tree = new RBTree<number>();
      expect(tree.min()).toBeNull();
      expect(tree.max()).toBeNull();
    });

    it('один элемент: min() === max() === этот элемент', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect(tree.min()).toBe(10);
      expect(tree.max()).toBe(10);
    });

    it('несколько элементов через insert: min = наименьший, max = наибольший', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20, 7, 12, 17, 3, 8]) {
        tree.insert(v);
      }
      expect(tree.min()).toBe(1);
      expect(tree.max()).toBe(20);
    });

    it('после удалений min / max пересчитываются', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.min()).toBe(1);
      expect(tree.max()).toBe(20);

      expect(tree.delete(1)).toBe(true);
      expect(tree.min()).toBe(5);

      expect(tree.delete(20)).toBe(true);
      expect(tree.max()).toBe(15);
    });

    it('кастомный обратный компаратор: min() — по компаратору (наибольший по значению), max() — наименьший', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.min()).toBe(20);
      expect(tree.max()).toBe(1);
    });

    it('после удаления всех элементов min() === null, max() === null', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      for (const v of [10, 5, 15]) {
        expect(tree.delete(v)).toBe(true);
      }
      expect(tree.min()).toBeNull();
      expect(tree.max()).toBeNull();
    });
  });

  describe('пункт 8.2: clear — очистка дерева', () => {
    it('на пустом дереве: clear() не падает, root остаётся null, size() === 0, isEmpty() === true', () => {
      const tree = new RBTree<number>();
      expect(() => tree.clear()).not.toThrow();
      expect(tree.root).toBeNull();
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
    });

    it('после clear на непустом дереве: root === null, size() === 0, isEmpty() === true', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(tree.isEmpty()).toBe(false);

      tree.clear();

      expect(tree.root).toBeNull();
      expect(tree.size()).toBe(0);
      expect(tree.isEmpty()).toBe(true);
    });

    it('после clear: min() === null, max() === null, isValidRedBlackTree() === true', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }

      tree.clear();

      expect(tree.min()).toBeNull();
      expect(tree.max()).toBeNull();
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('после clear: find возвращает null, has возвращает false', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      tree.clear();

      expect(tree.find(10)).toBeNull();
      expect(tree.find(5)).toBeNull();
      expect(tree.has(10)).toBe(false);
      expect(tree.has(5)).toBe(false);
    });

    it('после clear: inOrder и bfs не вызывают колбэк', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      tree.clear();

      let inOrderCalls = 0;
      let bfsCalls = 0;

      expect(tree.inOrder(() => {
        inOrderCalls++;
        return true;
      })).toBe(true);
      expect(tree.bfs(() => {
        bfsCalls++;
        return true;
      })).toBe(true);

      expect(inOrderCalls).toBe(0);
      expect(bfsCalls).toBe(0);
    });

    it('clear можно вызывать несколько раз подряд без ошибок', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      expect(() => {
        tree.clear();
        tree.clear();
        tree.clear();
      }).not.toThrow();

      expect(tree.root).toBeNull();
      expect(tree.isEmpty()).toBe(true);
    });

    it('после clear можно снова insert, и дерево работает', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      tree.clear();

      tree.insert(42);
      expect(tree.size()).toBe(1);
      expect(tree.isEmpty()).toBe(false);
      expect(tree.root).not.toBeNull();
      expect(tree.root!.value).toBe(42);
      expect(tree.root!.color).toBe('black');
      expect(tree.min()).toBe(42);
      expect(tree.max()).toBe(42);
      expect(tree.isValidRedBlackTree()).toBe(true);

      tree.insert(7);
      tree.insert(99);
      expect(tree.size()).toBe(3);
      expect(tree.min()).toBe(7);
      expect(tree.max()).toBe(99);
      expect(tree.isValidRedBlackTree()).toBe(true);
    });

    it('clear не меняет компаратор: reverse-компаратор продолжает работать после clear', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      tree.clear();
      expect(tree.comparator).toBe(reverse);

      tree.insert(10);
      tree.insert(5);
      tree.insert(15);

      expect(tree.root!.value).toBe(10);
      expect(tree.root!.left).not.toBeNull();
      expect(tree.root!.left!.value).toBe(15);
      expect(tree.root!.right).not.toBeNull();
      expect(tree.root!.right!.value).toBe(5);
      expect(tree.min()).toBe(15);
      expect(tree.max()).toBe(5);
      expect(tree.isValidRedBlackTree()).toBe(true);
    });
  });

  describe('пункт 8.3: Symbol.iterator — итератор по значениям в порядке inOrder', () => {
    it('пустое дерево: [...tree] === [], for...of не выполняется ни разу', () => {
      const tree = new RBTree<number>();
      expect([...tree]).toEqual([]);

      let calls = 0;
      for (const _ of tree) {
        calls++;
      }
      expect(calls).toBe(0);
    });

    it('один элемент: [...tree] === [10]', () => {
      const tree = new RBTree<number>();
      tree.insert(10);
      expect([...tree]).toEqual([10]);
    });

    it('несколько элементов: [...tree] === значения по возрастанию (inOrder) для дефолтного компаратора', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20, 7, 12, 17, 3, 8]) {
        tree.insert(v);
      }
      expect([...tree]).toEqual([1, 3, 5, 7, 8, 10, 12, 15, 17, 20]);
    });

    it('for...of перебирает все значения в порядке inOrder', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }

      const seen: number[] = [];
      for (const v of tree) {
        seen.push(v);
      }
      expect(seen).toEqual([1, 5, 10, 15, 20]);
    });

    it('Array.from(tree) работает так же, как [...tree]', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect(Array.from(tree)).toEqual([1, 5, 10, 15, 20]);
    });

    it('каждый вызов [Symbol.iterator]() даёт независимый итератор', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }

      const it1 = tree[Symbol.iterator]();
      const it2 = tree[Symbol.iterator]();

      const a = it1.next();
      expect(a.done).toBe(false);
      expect(a.value).toBe(5);

      const b = it2.next();
      expect(b.done).toBe(false);
      expect(b.value).toBe(5);

      const a2 = it1.next();
      expect(a2.done).toBe(false);
      expect(a2.value).toBe(10);

      const b2 = it2.next();
      expect(b2.done).toBe(false);
      expect(b2.value).toBe(10);
    });

    it('после исчерпания итератор возвращает done === true', () => {
      const tree = new RBTree<number>();
      tree.insert(10);

      const it = tree[Symbol.iterator]();
      expect(it.next()).toEqual({ value: 10, done: false });
      const end = it.next();
      expect(end.done).toBe(true);
    });

    it('после clear() — пустой массив', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      tree.clear();
      expect([...tree]).toEqual([]);
    });

    it('отражает актуальное состояние после insert / delete', () => {
      const tree = new RBTree<number>();
      for (const v of [10, 5, 15]) {
        tree.insert(v);
      }
      expect([...tree]).toEqual([5, 10, 15]);

      tree.delete(10);
      expect([...tree]).toEqual([5, 15]);

      tree.insert(7);
      expect([...tree]).toEqual([5, 7, 15]);
    });

    it('кастомный reverse-компаратор: порядок inOrder даёт убывание по значению', () => {
      const reverse = (a: number, b: number) => b - a;
      const tree = new RBTree<number>(reverse);
      for (const v of [10, 5, 15, 1, 20]) {
        tree.insert(v);
      }
      expect([...tree]).toEqual([20, 15, 10, 5, 1]);
    });
  });

  describe('пункт 8.4: toString / print', () => {
    describe('toString: [...this].toString()', () => {
      it('пустое дерево → ""', () => {
        const tree = new RBTree<number>();
        expect(tree.toString()).toBe('');
      });

      it('один элемент → "10" (без скобок, без цвета)', () => {
        const tree = new RBTree<number>();
        tree.insert(10);
        expect(tree.toString()).toBe('10');
      });

      it('несколько элементов → значения через запятую в порядке inOrder', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('5,10,15');
      });

      it('большое дерево → inOrder-порядок через запятую', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15, 1, 20, 7, 12, 17, 3, 8]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('1,3,5,7,8,10,12,15,17,20');
      });

      it('после delete отражает актуальное содержимое', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('5,10,15');

        tree.delete(10);
        expect(tree.toString()).toBe('5,15');
      });

      it('после clear → ""', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        tree.clear();
        expect(tree.toString()).toBe('');
      });

      it('кастомный reverse-компаратор → inOrder-порядок (убывание по значению)', () => {
        const reverse = (a: number, b: number) => b - a;
        const tree = new RBTree<number>(reverse);
        for (const v of [10, 5, 15, 1, 20]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe('20,15,10,5,1');
      });

      it('строго равен [...tree].toString()', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15, 1, 20]) {
          tree.insert(v);
        }
        expect(tree.toString()).toBe([...tree].toString());
      });
    });

    describe('print: preorder с L:/R: и отступом 2*depth', () => {
      it('пустое дерево → ""', () => {
        const tree = new RBTree<number>();
        expect(tree.print()).toBe('');
      });

      it('один узел → "10(B)" без отступа', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        expect(tree.print()).toBe('10(B)');
      });

      it('узел с двумя детьми: L: и R: на глубине 1', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.left = new RBTreeNode(5, 'red');
        tree.root.right = new RBTreeNode(15, 'red');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)\n' +
          '  R: 15(R)'
        );
      });

      it('только левый ребёнок → одна строка L: на глубине 1', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.left = new RBTreeNode(5, 'red');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)'
        );
      });

      it('только правый ребёнок → одна строка R: на глубине 1', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.right = new RBTreeNode(15, 'red');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  R: 15(R)'
        );
      });

      it('трёхуровневое дерево: отступ 2*depth, preorder', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'black');
        tree.root.left = new RBTreeNode(5, 'red');
        tree.root.right = new RBTreeNode(15, 'black');
        tree.root.left.left = new RBTreeNode(2, 'black');
        tree.root.left.right = new RBTreeNode(7, 'black');

        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)\n' +
          '    L: 2(B)\n' +
          '    R: 7(B)\n' +
          '  R: 15(B)'
        );
      });

      it('preorder: правое поддерево корня идёт после всего левого', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(20, 'black');
        tree.root.left = new RBTreeNode(10, 'black');
        tree.root.right = new RBTreeNode(30, 'black');
        tree.root.left.left = new RBTreeNode(5, 'red');
        tree.root.right.right = new RBTreeNode(40, 'red');

        expect(tree.print()).toBe(
          '20(B)\n' +
          '  L: 10(B)\n' +
          '    L: 5(R)\n' +
          '  R: 30(B)\n' +
          '    R: 40(R)'
        );
      });

      it('не содержит завершающего \\n', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        expect(tree.print().endsWith('\n')).toBe(false);
      });

      it('не мутирует дерево: значения и структура остаются прежними', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }

        const before = [...tree];
        const printBefore = tree.print();

        const after = [...tree];
        expect(after).toEqual(before);
        expect(tree.print()).toBe(printBefore);
      });

      it('после insert: интеграционно — цвета из insert видны в выводе', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        // 10(B) — корень; 5(R), 15(R) — красные дети после вставки в пустое дерево.
        expect(tree.print()).toBe(
          '10(B)\n' +
          '  L: 5(R)\n' +
          '  R: 15(R)'
        );
      });

      it('после clear → ""', () => {
        const tree = new RBTree<number>();
        for (const v of [10, 5, 15]) {
          tree.insert(v);
        }
        tree.clear();
        expect(tree.print()).toBe('');
      });
    });
  });

  describe('пункт 9: static API', () => {
    describe('пункт 9.1: RBTreeNode.isNodeBlack', () => {
      it('null → true (null считается чёрным — п.5.4)', () => {
        expect(RBTreeNode.isNodeBlack(null)).toBe(true);
      });

      it('чёрный узел → true', () => {
        expect(RBTreeNode.isNodeBlack(new RBTreeNode(10, 'black'))).toBe(true);
      });

      it('красный узел → false', () => {
        expect(RBTreeNode.isNodeBlack(new RBTreeNode(10, 'red'))).toBe(false);
      });

      it('узел с красными и чёрными детьми: сам определяется по своему цвету, не по детям', () => {
        const blackWithRedChildren = new RBTreeNode(
          10,
          'black',
          new RBTreeNode(5, 'red'),
          new RBTreeNode(15, 'red'),
        );
        expect(RBTreeNode.isNodeBlack(blackWithRedChildren)).toBe(true);

        const redWithBlackChildren = new RBTreeNode(
          10,
          'red',
          new RBTreeNode(5, 'black'),
          new RBTreeNode(15, 'black'),
        );
        expect(RBTreeNode.isNodeBlack(redWithBlackChildren)).toBe(false);
      });
    });

    describe('пункт 9.2: RBTree.inorder — через mock', () => {
      it('null → true, колбэк не вызывается ни разу', () => {
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.inorder(null, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(0);
        expect(cb.mock.calls).toEqual([]);
      });

      it('одиночный узел → ровно один вызов с этим узлом', () => {
        const node = new RBTreeNode(10, 'black');
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.inorder(node, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb).toHaveBeenCalledWith(node);
        expect(cb.mock.calls[0]![0]).toBe(node);
        expect(cb.mock.calls[0]![0].value).toBe(10);
      });

      it('порядок L→N→R: 5 вызовов ровно в этом порядке, каждый — с конкретным узлом', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.inorder(root, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(5);

        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([2, 5, 7, 10, 15]);

        expect(cb.mock.calls[0]![0]).toBe(root.left!.left!);
        expect(cb.mock.calls[1]![0]).toBe(root.left!);
        expect(cb.mock.calls[2]![0]).toBe(root.left!.right!);
        expect(cb.mock.calls[3]![0]).toBe(root);
        expect(cb.mock.calls[4]![0]).toBe(root.right!);
      });

      it('false из колбэка → ровно 2 вызова (2 и 5), затем стоп; возвращает false', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((node: RBTreeNode<number>) => node.value !== 5);
        const result = RBTree.inorder(root, cb);

        expect(result).toBe(false);
        expect(cb).toHaveBeenCalledTimes(2);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([2, 5]);
        expect(cb.mock.calls[0]![0]).toBe(root.left!.left!);
        expect(cb.mock.calls[1]![0]).toBe(root.left!);

        expect(cb.mock.calls.some((call) => call[0] === root.left!.right!)).toBe(false);
        expect(cb.mock.calls.some((call) => call[0] === root)).toBe(false);
        expect(cb.mock.calls.some((call) => call[0] === root.right!)).toBe(false);
      });

      it('начинает обход с переданного узла (не с root дерева)', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(20, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        RBTree.inorder(root.right, cb);

        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb.mock.calls[0]![0]).toBe(root.right);
        expect(cb.mock.calls[0]![0].value).toBe(20);
      });
    });

    describe('пункт 9.3: RBTree.bfs — через mock', () => {
      it('null → true, колбэк не вызывается ни разу', () => {
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.bfs(null, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(0);
        expect(cb.mock.calls).toEqual([]);
      });

      it('уровневый порядок слева направо: 6 вызовов, порядок [10, 5, 15, 2, 7, 20]', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(15, 'black');
        root.left.left = new RBTreeNode(2, 'red');
        root.left.right = new RBTreeNode(7, 'red');
        root.right.right = new RBTreeNode(20, 'red');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.bfs(root, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(6);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5, 15, 2, 7, 20]);

        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
        expect(cb.mock.calls[2]![0]).toBe(root.right);
        expect(cb.mock.calls[3]![0]).toBe(root.left!.left);
        expect(cb.mock.calls[4]![0]).toBe(root.left!.right);
        expect(cb.mock.calls[5]![0]).toBe(root.right!.right);
      });

      it('false из колбэка на 15 → ровно 3 вызова [10, 5, 15], стоп; возвращает false', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(15, 'black');
        root.left.left = new RBTreeNode(2, 'red');
        root.left.right = new RBTreeNode(7, 'red');

        const cb = mock((node: RBTreeNode<number>) => node.value !== 15);
        const result = RBTree.bfs(root, cb);

        expect(result).toBe(false);
        expect(cb).toHaveBeenCalledTimes(3);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5, 15]);
        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
        expect(cb.mock.calls[2]![0]).toBe(root.right);
      });

      it('явный queue: обход начинается с корня, а после его обработки продолжается с переданных узлов', () => {
        const extra = new RBTreeNode(99, 'red');
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.bfs(root, cb, [extra]);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(3);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 99, 5]);
        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(extra);
        expect(cb.mock.calls[2]![0]).toBe(root.left);
      });

      it('начинает обход с переданного узла (не с root дерева)', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'black');
        root.right = new RBTreeNode(15, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        RBTree.bfs(root.right, cb);

        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb.mock.calls[0]![0]).toBe(root.right);
        expect(cb.mock.calls[0]![0].value).toBe(15);
      });
    });

    describe('пункт 9.4: RBTree.preorder (regression guard внутреннего helper) — через mock', () => {
      it('null → true, колбэк не вызывается ни разу', () => {
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.preorder(null, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(0);
        expect(cb.mock.calls).toEqual([]);
      });

      it('одиночный узел → ровно один вызов с этим узлом', () => {
        const node = new RBTreeNode(10, 'black');
        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.preorder(node, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(1);
        expect(cb.mock.calls[0]![0]).toBe(node);
      });

      it('порядок N→L→R: 5 вызовов, порядок [10, 5, 2, 7, 15]', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((_node: RBTreeNode<number>) => true);
        const result = RBTree.preorder(root, cb);

        expect(result).toBe(true);
        expect(cb).toHaveBeenCalledTimes(5);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5, 2, 7, 15]);

        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
        expect(cb.mock.calls[2]![0]).toBe(root.left!.left);
        expect(cb.mock.calls[3]![0]).toBe(root.left!.right);
        expect(cb.mock.calls[4]![0]).toBe(root.right);
      });

      it('false из колбэка на 5 → ровно 2 вызова [10, 5], стоп; возвращает false', () => {
        const root = new RBTreeNode(10, 'black');
        root.left = new RBTreeNode(5, 'red');
        root.right = new RBTreeNode(15, 'red');
        root.left.left = new RBTreeNode(2, 'black');
        root.left.right = new RBTreeNode(7, 'black');

        const cb = mock((node: RBTreeNode<number>) => node.value !== 5);
        const result = RBTree.preorder(root, cb);

        expect(result).toBe(false);
        expect(cb).toHaveBeenCalledTimes(2);
        expect(cb.mock.calls.map((call) => call[0].value)).toEqual([10, 5]);
        expect(cb.mock.calls[0]![0]).toBe(root);
        expect(cb.mock.calls[1]![0]).toBe(root.left);
      });

      it('isValidRedBlackTree опирается на preorder: испорченное вручную дерево ловится', () => {
        const tree = new RBTree<number>();
        tree.root = new RBTreeNode(10, 'red');
        tree.root.left = new RBTreeNode(5, 'red');
        tree.root.right = new RBTreeNode(15, 'black');
        expect(tree.isValidRedBlackTree()).toBe(false);
      });
    });
  });
});
