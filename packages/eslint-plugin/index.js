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

module.exports = {
  meta: {name: '@spark-deck/eslint-plugin'},
  rules: {
    'import-groups': importGroups,
    'no-default-export': noDefaultExport,
  },
};
