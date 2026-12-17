// ESLint rules for the conventions in rules/imports-and-exports.md.

const TYPE_GROUPS = new Set([0, 1]);
const GROUP_NAMES = [
  'external type imports',
  'internal type imports',
  'external imports',
  'internal imports',
];

/** Relative paths and project path aliases are internal; packages are external. */
function isInternal(source) {
  return source.startsWith('.') || source.startsWith('@/') || source.startsWith('~/');
}

/** 0 external types, 1 internal types, 2 external, 3 internal. */
function groupOf(node) {
  const internal = isInternal(node.source.value);

  if (node.importKind === 'type') return internal ? 1 : 0;

  return internal ? 3 : 2;
}

/** Shortest first: the "christmas tree" order. Equal lengths keep their order. */
function compareTree(textA, textB) {
  return textA.length - textB.length;
}

function compareImports(sourceCode, a, b) {
  const byGroup = groupOf(a) - groupOf(b);

  if (byGroup !== 0) return byGroup;

  return compareTree(sourceCode.getText(a), sourceCode.getText(b));
}

function blankLinesBetween(sourceCode, previous, next) {
  const lines = sourceCode.lines.slice(previous.loc.end.line, next.loc.start.line - 1);

  return lines.filter((line) => line.trim() === '').length;
}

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

function propGroup(name, valueType) {
  if (name === 'key') return 0;
  if (name === 'children') return 3;
  if (CALLBACK_NAME.test(name) || FUNCTION_NODES.has(valueType)) return 2;

  return 1;
}

function compareProps(a, b) {
  if (a.group !== b.group) return a.group - b.group;
  if (a.text.length !== b.text.length) return a.text.length - b.text.length;

  return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
}

/** Checks one run of sortable items and reports the first one out of place. */
function checkRun(context, items, what) {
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
}

/** Splits at items that must not move (spreads, rest elements). */
function runs(nodes, toItem) {
  const result = [[]];

  for (const node of nodes) {
    const item = toItem(node);

    if (item) result[result.length - 1].push(item);
    else result.push([]);
  }

  return result;
}

function keyName(key) {
  if (!key) return undefined;
  if (key.type === 'Identifier') return key.name;
  if (key.type === 'Literal') return String(key.value);

  return undefined;
}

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

    function checkPattern(pattern) {
      for (const run of runs(pattern.properties, (prop) => {
        if (prop.type !== 'Property' || prop.computed) return undefined;

        const name = keyName(prop.key);

        if (name === undefined) return undefined;

        const value = prop.value.type === 'AssignmentPattern' ? prop.value.right : null;

        return {node: prop, name, text: textOf(prop), group: propGroup(name, value?.type)};
      })) {
        checkRun(context, run, 'Parameter');
      }
    }

    function checkFunction(node) {
      for (const param of node.params) {
        const pattern = param.type === 'AssignmentPattern' ? param.left : param;

        if (pattern.type === 'ObjectPattern') checkPattern(pattern);
      }
    }

    function checkMembers(members) {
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
    }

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

module.exports = {
  meta: {name: '@spark-deck/eslint-plugin'},
  rules: {
    'import-groups': importGroups,
    'no-default-export': noDefaultExport,
    'prop-order': propOrder,
  },
};
