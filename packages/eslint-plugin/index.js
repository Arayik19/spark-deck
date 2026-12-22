// ESLint rules for the conventions in rules/*.md.

const TYPE_GROUPS = new Set([0, 1]);
const GROUP_NAMES = [
  'external type imports',
  'internal type imports',
  'external imports',
  'internal imports',
];

/** Relative paths and project path aliases are internal; packages are external. */
const isInternal = (source) => {
  return source.startsWith('.') || source.startsWith('@/') || source.startsWith('~/');
};

/** 0 external types, 1 internal types, 2 external, 3 internal. */
const groupOf = (node) => {
  const internal = isInternal(node.source.value);

  if (node.importKind === 'type') return internal ? 1 : 0;

  return internal ? 3 : 2;
};

/** Shortest first: the "christmas tree" order. Equal lengths keep their order. */
const compareTree = (textA, textB) => {
  return textA.length - textB.length;
};

const compareImports = (sourceCode, a, b) => {
  const byGroup = groupOf(a) - groupOf(b);

  if (byGroup !== 0) return byGroup;

  return compareTree(sourceCode.getText(a), sourceCode.getText(b));
};

const blankLinesBetween = (sourceCode, previous, next) => {
  const lines = sourceCode.lines.slice(previous.loc.end.line, next.loc.start.line - 1);

  return lines.filter((line) => line.trim() === '').length;
};

/** @type {import('eslint').Rule.RuleModule} */
const importGroups = {
  meta: {
    type: 'layout',
    docs: {
      description:
        'Sort imports into the four groups from rules/imports-and-exports.md, shortest to longest inside each group and inside the braces',
    },
    fixable: 'code',
    schema: [],
    messages: {
      inlineType: 'Import types with a separate `import type` statement, not inline `type`.',
      order: '{{current}} must come before {{previous}}.',
      tree: "Sort imports in a group from shortest to longest: '{{current}}' must come before '{{previous}}'.",
      treeNames:
        'Sort named imports from shortest to longest: `{{current}}` must come before `{{previous}}`.',
      blankMissing: 'Put one blank line between the type imports and the other imports.',
      blankExtra: 'No blank lines inside an import block.',
      blankDouble: 'Use exactly one blank line between the type imports and the other imports.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;

    return {
      Program(program) {
        const imports = program.body.filter((node) => node.type === 'ImportDeclaration');

        if (imports.length === 0) return;

        for (const node of imports) {
          const inline = node.specifiers.find(
            (s) => s.type === 'ImportSpecifier' && s.importKind === 'type',
          );

          if (inline && node.importKind !== 'type') {
            context.report({node: inline, messageId: 'inlineType'});
          }
        }

        for (const node of imports) {
          const named = node.specifiers
            .filter((s) => s.type === 'ImportSpecifier')
            .map((s, index) => ({
              index,
              node: s,
              text: sourceCode.getText(s),
            }));
          const sorted = [...named].sort(
            (a, b) => compareTree(a.text, b.text) || a.index - b.index,
          );
          const i = named.findIndex(
            (item, n) => n > 0 && compareTree(named[n - 1].text, item.text) > 0,
          );

          if (i === -1) continue;

          context.report({
            node: named[i].node,
            messageId: 'treeNames',
            data: {current: named[i].text, previous: named[i - 1].text},
            fix: (fixer) => named.map((item, n) => fixer.replaceText(item.node, sorted[n].text)),
          });
        }

        const problems = [];

        for (let i = 1; i < imports.length; i++) {
          const previous = imports[i - 1];
          const node = imports[i];
          const before = groupOf(previous);
          const group = groupOf(node);
          const blanks = blankLinesBetween(sourceCode, previous, node);

          if (group < before) {
            problems.push({
              node,
              messageId: 'order',
              data: {current: GROUP_NAMES[group], previous: GROUP_NAMES[before]},
            });
          } else if (group === before && compareImports(sourceCode, previous, node) > 0) {
            problems.push({
              node,
              messageId: 'tree',
              data: {current: node.source.value, previous: previous.source.value},
            });
          } else if (TYPE_GROUPS.has(before) && !TYPE_GROUPS.has(group)) {
            if (blanks === 0) problems.push({node, messageId: 'blankMissing'});
            else if (blanks > 1) problems.push({node, messageId: 'blankDouble'});
          } else if (blanks > 0) {
            problems.push({node, messageId: 'blankExtra'});
          }
        }

        if (problems.length === 0) return;

        // Rebuild the whole block in one go, unless comments sit between the
        // imports, which a rebuild could move away from what they describe.
        const first = imports[0];
        const last = imports[imports.length - 1];
        const range = [first.range[0], last.range[1]];
        const hasComments = sourceCode
          .getAllComments()
          .some((c) => c.range[0] > range[0] && c.range[1] < range[1]);
        const contiguous = imports.every(
          (node, i) =>
            i === 0 || program.body.indexOf(node) === program.body.indexOf(imports[i - 1]) + 1,
        );

        const fix =
          hasComments || !contiguous
            ? undefined
            : (fixer) => {
                const sorted = imports
                  .map((node, index) => ({node, index, group: groupOf(node)}))
                  .sort((a, b) => compareImports(sourceCode, a.node, b.node) || a.index - b.index);
                const types = sorted.filter((item) => TYPE_GROUPS.has(item.group));
                const values = sorted.filter((item) => !TYPE_GROUPS.has(item.group));
                const text = (items) =>
                  items.map((item) => sourceCode.getText(item.node)).join('\n');
                const blocks = [text(types), text(values)].filter(Boolean);

                return fixer.replaceTextRange(range, blocks.join('\n\n'));
              };

        problems.forEach((problem, index) =>
          context.report({...problem, fix: index === 0 ? fix : undefined}),
        );
      },
    };
  },
};

/** @type {import('eslint').Rule.RuleModule} */
const noDefaultExport = {
  meta: {
    type: 'suggestion',
    docs: {description: 'Use named exports only (rules/imports-and-exports.md)'},
    schema: [
      {
        type: 'object',
        properties: {allowIdentifier: {type: 'boolean'}},
        additionalProperties: false,
      },
    ],
    messages: {
      declareFirst:
        'Declare the value with a name, then `export default Name;` at the bottom of the file.',
      noDefault:
        'Use a named export. Default exports are only allowed where a framework needs one, such as Expo Router files in src/app.',
    },
  },
  create(context) {
    const {allowIdentifier = false} = context.options[0] ?? {};

    return {
      ExportDefaultDeclaration(node) {
        if (!allowIdentifier) {
          context.report({node, messageId: 'noDefault'});
        } else if (node.declaration.type !== 'Identifier') {
          context.report({node, messageId: 'declareFirst'});
        }
      },
      ExportSpecifier(node) {
        if (!allowIdentifier && node.exported.name === 'default') {
          context.report({node, messageId: 'noDefault'});
        }
      },
    };
  },
};

// Prop order (rules/prop-and-parameter-ordering.md): key, regular values,
// callbacks, children; shortest to longest inside each group, and
// alphabetical when two lines have the same length.

const GROUP_LABELS = ['key', 'values', 'callbacks', 'children'];
const CALLBACK_NAME = /^(on|render|get)[A-Z]/;
const FUNCTION_NODES = new Set(['ArrowFunctionExpression', 'FunctionExpression', 'TSFunctionType']);

const propGroup = (name, valueType) => {
  if (name === 'key') return 0;
  if (name === 'children') return 3;
  if (CALLBACK_NAME.test(name) || FUNCTION_NODES.has(valueType)) return 2;

  return 1;
};

const compareProps = (a, b) => {
  if (a.group !== b.group) return a.group - b.group;
  if (a.text.length !== b.text.length) return a.text.length - b.text.length;

  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
};

/** Checks one run of sortable items and reports the first one out of place. */
const checkRun = (context, items, what) => {
  if (items.length < 2) return;

  const index = items.findIndex((item, i) => i > 0 && compareProps(items[i - 1], item) > 0);

  if (index === -1) return;

  const sourceCode = context.sourceCode;
  const range = [items[0].node.range[0], items[items.length - 1].node.range[1]];
  const hasComments = sourceCode
    .getAllComments()
    .some((c) => c.range[0] > range[0] && c.range[1] < range[1]);
  const sorted = [...items].sort((a, b) => compareProps(a, b));
  const item = items[index];
  const previous = items[index - 1];

  context.report({
    node: item.node,
    messageId: item.group < previous.group ? 'group' : 'length',
    data: {
      what,
      current: item.name,
      previous: previous.name,
      group: GROUP_LABELS[item.group],
      previousGroup: GROUP_LABELS[previous.group],
    },
    fix: hasComments
      ? undefined
      : (fixer) =>
          items.map((it, i) =>
            fixer.replaceTextRange(
              [it.node.range[0], it.node.range[0] + it.text.length],
              sorted[i].text,
            ),
          ),
  });
};

/** Splits at items that must not move (spreads, rest elements). */
const runs = (nodes, toItem) => {
  const result = [[]];

  for (const node of nodes) {
    const item = toItem(node);

    if (item) result[result.length - 1].push(item);
    else result.push([]);
  }

  return result;
};

const keyName = (key) => {
  if (!key) return undefined;
  if (key.type === 'Identifier') return key.name;
  if (key.type === 'Literal') return String(key.value);

  return undefined;
};

/** @type {import('eslint').Rule.RuleModule} */
const propOrder = {
  meta: {
    type: 'layout',
    docs: {
      description:
        'Order props as key, values, callbacks, children, shortest to longest in each group',
    },
    fixable: 'code',
    schema: [],
    messages: {
      group:
        '{{what}} `{{current}}` ({{group}}) must come before `{{previous}}` ({{previousGroup}}).',
      length:
        '{{what}} `{{current}}` must come before `{{previous}}`: shortest to longest inside each group.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const textOf = (node) => sourceCode.getText(node);

    const checkPattern = (pattern) => {
      for (const run of runs(pattern.properties, (prop) => {
        if (prop.type !== 'Property' || prop.computed) return undefined;

        const name = keyName(prop.key);

        if (name === undefined) return undefined;

        const value = prop.value.type === 'AssignmentPattern' ? prop.value.right : null;

        return {node: prop, name, text: textOf(prop), group: propGroup(name, value?.type)};
      })) {
        checkRun(context, run, 'Parameter');
      }
    };

    const checkFunction = (node) => {
      for (const param of node.params) {
        const pattern = param.type === 'AssignmentPattern' ? param.left : param;

        if (pattern.type === 'ObjectPattern') checkPattern(pattern);
      }
    };

    const checkMembers = (members) => {
      for (const run of runs(members, (member) => {
        if (member.type !== 'TSPropertySignature' || member.computed) return undefined;

        const name = keyName(member.key);

        if (name === undefined) return undefined;

        const type = member.typeAnnotation?.typeAnnotation.type;

        // Members keep their own separator, so compare and move them without it.
        const text = textOf(member).replace(/[;,]$/, '');

        return {node: member, name, text, group: propGroup(name, type)};
      })) {
        checkRun(context, run, 'Member');
      }
    };

    const isPropsName = (id) => id && /(Props|Options)$/.test(id.name);

    return {
      JSXOpeningElement(node) {
        for (const run of runs(node.attributes, (attr) => {
          if (attr.type !== 'JSXAttribute') return undefined;

          const name =
            attr.name.type === 'JSXNamespacedName'
              ? `${attr.name.namespace.name}:${attr.name.name.name}`
              : attr.name.name;
          const value =
            attr.value?.type === 'JSXExpressionContainer' ? attr.value.expression : null;

          return {node: attr, name, text: textOf(attr), group: propGroup(name, value?.type)};
        })) {
          checkRun(context, run, 'Prop');
        }
      },
      FunctionDeclaration: checkFunction,
      FunctionExpression: checkFunction,
      ArrowFunctionExpression: checkFunction,
      TSTypeAliasDeclaration(node) {
        if (isPropsName(node.id) && node.typeAnnotation.type === 'TSTypeLiteral') {
          checkMembers(node.typeAnnotation.members);
        }
      },
      TSInterfaceDeclaration(node) {
        if (isPropsName(node.id)) checkMembers(node.body.body);
      },
    };
  },
};

// Arrow functions (rules/arrow-functions.md).

// Places where an arrow function needs no parentheses around it.
const BARE_ARROW_PARENTS = new Set([
  'Property',
  'ReturnStatement',
  'ArrayExpression',
  'VariableDeclarator',
  'PropertyDefinition',
  'AssignmentExpression',
  'JSXExpressionContainer',
  'ArrowFunctionExpression',
]);

/** Methods, getters, setters and constructors have no `function` keyword. */
const isMethod = ({parent}) =>
  parent.type === 'MethodDefinition' ||
  (parent.type === 'Property' && (parent.method || parent.kind !== 'init'));

const isExport = (node) =>
  node.type === 'ExportNamedDeclaration' || node.type === 'ExportDefaultDeclaration';

/** The implementation of a TypeScript overload: its signatures sit right above it. */
const isOverloaded = (node) => {
  const statement = isExport(node.parent) ? node.parent : node;
  const siblings = statement.parent.body;

  if (!Array.isArray(siblings)) return false;

  const previous = siblings[siblings.indexOf(statement) - 1];
  const signature = previous && isExport(previous) ? previous.declaration : previous;

  return signature?.type === 'TSDeclareFunction' && signature.id?.name === node.id?.name;
};

/** Callers of an assertion function need its type declared up front. */
const isAssertion = (node) => node.returnType?.typeAnnotation.asserts === true;

const hasThisParam = (node) =>
  node.params[0]?.type === 'Identifier' && node.params[0].name === 'this';

/** The variable a function is stored in, if it has one. */
const variableOf = (node, sourceCode) => {
  const isStored = node.parent.type === 'VariableDeclarator' && node.parent.init === node;
  const owner = isStored ? node.parent : node;

  if (node.type === 'FunctionExpression' && !isStored) return undefined;

  return sourceCode.getDeclaredVariables(owner)[0];
};

/** Used as a class: `new Deck()`, `Deck.prototype` or `value instanceof Deck`. */
const isConstructorUse = ({identifier}) => {
  const {parent} = identifier;

  return (
    (parent.type === 'NewExpression' && parent.callee === identifier) ||
    (parent.type === 'BinaryExpression' &&
      parent.operator === 'instanceof' &&
      parent.right === identifier) ||
    (parent.type === 'MemberExpression' &&
      parent.object === identifier &&
      parent.property.name === 'prototype')
  );
};

/** The function whose `this` a node reads. Class fields and static blocks have their own. */
const thisOwner = (node) => {
  for (let child = node; child.parent; child = child.parent) {
    const {parent} = child;

    if (parent.type === 'StaticBlock') return undefined;
    if (parent.type === 'PropertyDefinition' && parent.value === child) return undefined;
    if (parent.type === 'FunctionDeclaration' || parent.type === 'FunctionExpression') {
      return parent;
    }
  }

  return undefined;
};

/** @type {import('eslint').Rule.RuleModule} */
const arrowFunctions = {
  meta: {
    type: 'suggestion',
    docs: {description: 'Write functions as arrow functions (rules/arrow-functions.md)'},
    fixable: 'code',
    schema: [],
    messages: {
      useArrow: 'Use an arrow function: `const name = () => {}` instead of `function`.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    // Functions that read their own `this`, `super` or `new.target`.
    const ownContext = new Set();

    const markOwnContext = (node) => {
      ownContext.add(thisOwner(node));
    };

    const usesArguments = (node) => {
      const variable = sourceCode.getScope(node).set.get('arguments');

      return variable?.defs.length === 0 && variable.references.length > 0;
    };

    const isConstructor = (node) =>
      variableOf(node, sourceCode)?.references.some(isConstructorUse) ?? false;

    const arrowText = (node, paren) => {
      const generics = node.typeParameters ? sourceCode.getText(node.typeParameters) : '';
      const [only, ...others] = node.typeParameters?.params ?? [];
      const looksLikeJsx =
        only && others.length === 0 && !only.constraint && /x$/.test(context.filename);
      const signature = sourceCode.text.slice(paren.range[0], node.body.range[0]).trimEnd();

      return [
        node.async ? 'async ' : '',
        looksLikeJsx ? `<${sourceCode.getText(only)},>` : generics,
        signature,
        ' => ',
        sourceCode.getText(node.body),
      ].join('');
    };

    /** Returns a fixer, or undefined when a rewrite could change behaviour. */
    const fixFor = (node) => {
      const paren = sourceCode.getTokenAfter(
        node.typeParameters ?? node.id ?? sourceCode.getFirstToken(node),
        (token) => token.value === '(',
      );
      const losesComment = sourceCode
        .getCommentsInside(node)
        .some((comment) => comment.range[1] <= paren.range[0]);
      // A line comment there would swallow the arrow.
      const hasCommentBeforeBody = sourceCode.getCommentsBefore(node.body).length > 0;

      if (losesComment || hasCommentBeforeBody) return undefined;

      if (node.type === 'FunctionExpression') {
        // An inline function's own name shows up in stack traces and React DevTools.
        if (node.id) return undefined;

        const isArgument =
          node.parent.type === 'CallExpression' && node.parent.arguments.includes(node);
        const bare = isArgument || BARE_ARROW_PARENTS.has(node.parent.type);

        return (fixer) => {
          const text = arrowText(node, paren);

          return fixer.replaceText(node, bare ? text : `(${text})`);
        };
      }

      if (node.parent.type === 'ExportDefaultDeclaration') return undefined;

      // The other cases of a switch can call it without running its declaration.
      if (node.parent.type === 'SwitchCase') return undefined;

      // A const is not hoisted and can't be declared twice or reassigned.
      const [variable] = sourceCode.getDeclaredVariables(node);
      const isSafe =
        variable.defs.length === 1 &&
        variable.references.every(
          (reference) => !reference.isWrite() && reference.identifier.range[0] > node.range[0],
        );

      if (!isSafe) return undefined;

      return (fixer) =>
        fixer.replaceText(node, `const ${node.id.name} = ${arrowText(node, paren)};`);
    };

    const check = (node) => {
      if (
        ownContext.has(node) ||
        usesArguments(node) ||
        isConstructor(node) ||
        node.generator ||
        isMethod(node) ||
        isAssertion(node) ||
        hasThisParam(node) ||
        isOverloaded(node)
      ) {
        return;
      }

      context.report({node, messageId: 'useArrow', fix: fixFor(node)});
    };

    return {
      'FunctionDeclaration:exit': check,
      'FunctionExpression:exit': check,
      Super: markOwnContext,
      ThisExpression: markOwnContext,
      "MetaProperty[meta.name='new']": markOwnContext,
      // `<this.Tag />`
      "JSXMemberExpression > JSXIdentifier.object[name='this']": markOwnContext,
    };
  },
};

// Separate style files (rules/styles.md).

const STYLE_FILE = /(\.styles\.ts|(^|[\\/])src[\\/]styles[\\/].+\.ts)$/;
const STYLE_NAME = /^style$|Style$/;

/** The object literals a style value can end up being. */
const styleObjects = (node) => {
  switch (node?.type) {
    case 'ObjectExpression':
      return [node];
    case 'ArrayExpression':
      return node.elements.flatMap(styleObjects);
    case 'LogicalExpression':
      return [node.left, node.right].flatMap(styleObjects);
    case 'ConditionalExpression':
      return [node.consequent, node.alternate].flatMap(styleObjects);
    case 'ArrowFunctionExpression':
      return styleObjects(node.body);
    case 'TSAsExpression':
    case 'JSXExpressionContainer':
      return styleObjects(node.expression);
    default:
      return [];
  }
};

/** @type {import('eslint').Rule.RuleModule} */
const separateStyles = {
  meta: {
    type: 'suggestion',
    docs: {description: 'Keep styles out of component files (rules/styles.md)'},
    schema: [],
    messages: {
      create:
        'Create styles in a `<component>.styles.ts` file next to the component, or in src/styles/ when several components share them.',
      inline:
        'This style never changes, so move it to the `.styles.ts` file. Only values worked out while rendering stay inline.',
    },
  },
  create(context) {
    if (STYLE_FILE.test(context.filename)) return {};

    const sourceCode = context.sourceCode;

    /** Imported, global or declared at the top of the file, so the same on every render. */
    const isFileLevel = (identifier) => {
      for (let scope = sourceCode.getScope(identifier); scope; scope = scope.upper) {
        if (scope.set.has(identifier.name)) {
          return scope.type === 'module' || scope.type === 'global';
        }
      }

      return true;
    };

    const isFixed = (node) => {
      switch (node?.type) {
        case 'Literal':
          return true;
        case 'Identifier':
          return isFileLevel(node);
        case 'TemplateLiteral':
          return node.expressions.every(isFixed);
        case 'UnaryExpression':
        case 'SpreadElement':
          return isFixed(node.argument);
        case 'BinaryExpression':
          return isFixed(node.left) && isFixed(node.right);
        case 'MemberExpression':
          return isFixed(node.object) && (!node.computed || isFixed(node.property));
        case 'ArrayExpression':
          return node.elements.every(isFixed);
        case 'ObjectExpression':
          return node.properties.every(isFixed);
        case 'Property':
          return isFixed(node.value) && (!node.computed || isFixed(node.key));
        default:
          return false;
      }
    };

    const checkStyle = (name, value) => {
      if (!STYLE_NAME.test(name)) return;

      for (const node of styleObjects(value)) {
        if (node.properties.length > 0 && isFixed(node)) {
          context.report({node, messageId: 'inline'});
        }
      }
    };

    return {
      CallExpression(node) {
        const {callee} = node;

        if (callee.type !== 'MemberExpression' || callee.property.name !== 'create') return;

        const owner = callee.object.property ?? callee.object;

        if (owner.name === 'StyleSheet') context.report({node, messageId: 'create'});
      },
      JSXAttribute(node) {
        checkStyle(node.name.name, node.value);
      },
      'ObjectExpression > Property'(node) {
        checkStyle(keyName(node.key), node.value);
      },
    };
  },
};

module.exports = {
  meta: {name: '@spark-deck/eslint-plugin'},
  rules: {
    'arrow-functions': arrowFunctions,
    'import-groups': importGroups,
    'no-default-export': noDefaultExport,
    'prop-order': propOrder,
    'separate-styles': separateStyles,
  },
};
