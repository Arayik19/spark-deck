import parser from '@typescript-eslint/parser';
import {RuleTester} from 'eslint';
import {afterAll, describe, it} from 'vitest';
import plugin from './index.js';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({languageOptions: {parser}});

tester.run('import-groups', plugin.rules['import-groups'], {
  valid: [
    [
      "import type {FC} from 'react';",
      "import type {User} from '@/types/user';",
      "import type {CardProps} from './Card.types';",
      '',
      "import {useState} from 'react';",
      "import {View} from 'react-native';",
      "import {Avatar} from './Avatar';",
      "import {formatDate} from '@/utils/date';",
    ].join('\n'),
    "import {useState} from 'react';\nimport {Avatar} from './Avatar';",
    "import type {FC} from 'react';",
    "import {shared} from '@spark-deck/shared';\nimport {local} from '../local';",
    // Equal lengths keep the order they were written in.
    "import {View, Text} from 'react-native';",
    "import {b} from './bb';\nimport {a} from './aa';",
    "import {useState, useMemo as memo} from 'react';",
  ],
  invalid: [
    {
      code: "import {SafeAreaView} from 'react-native-safe-area-context';\nimport {router} from 'expo-router';",
      output:
        "import {router} from 'expo-router';\nimport {SafeAreaView} from 'react-native-safe-area-context';",
      errors: [{messageId: 'tree'}],
    },

    {
      code: [
        'import {',
        '  createTournament,',
        '  decisionFromTournament,',
        '  recordDecision,',
        '  restoreDecisionHistory,',
        '  setGutCheck,',
        '  tournamentRunnerUp,',
        '  tournamentWinner,',
        "} from '@spark-deck/shared';",
      ].join('\n'),
      output: [
        'import {',
        '  setGutCheck,',
        '  recordDecision,',
        '  createTournament,',
        '  tournamentWinner,',
        '  tournamentRunnerUp,',
        '  decisionFromTournament,',
        '  restoreDecisionHistory,',
        "} from '@spark-deck/shared';",
      ].join('\n'),
      errors: [{messageId: 'treeNames'}],
    },

    {
      code: "import {Avatar} from './Avatar';\nimport {useState} from 'react';",
      output: "import {useState} from 'react';\nimport {Avatar} from './Avatar';",
      errors: [{messageId: 'order'}],
    },
    {
      code: "import {useState} from 'react';\nimport type {FC} from 'react';",
      output: "import type {FC} from 'react';\n\nimport {useState} from 'react';",
      errors: [{messageId: 'order'}],
    },
    {
      code: "import type {FC} from 'react';\nimport {useState} from 'react';",
      output: "import type {FC} from 'react';\n\nimport {useState} from 'react';",
      errors: [{messageId: 'blankMissing'}],
    },
    {
      code: "import type {FC} from 'react';\n\n\nimport {useState} from 'react';",
      output: "import type {FC} from 'react';\n\nimport {useState} from 'react';",
      errors: [{messageId: 'blankDouble'}],
    },
    {
      code: "import {useState} from 'react';\n\nimport {Avatar} from './Avatar';",
      output: "import {useState} from 'react';\nimport {Avatar} from './Avatar';",
      errors: [{messageId: 'blankExtra'}],
    },
    {
      code: "import {useState} from 'react';\n// the card\nimport {Avatar} from './Avatar';\nimport {x} from 'x';",
      output: null,
      errors: [{messageId: 'order'}],
    },
    {
      code: "import {View, type ViewProps} from 'react-native';",
      output: null,
      errors: [{messageId: 'inlineType'}],
    },
  ],
});

tester.run('no-default-export', plugin.rules['no-default-export'], {
  valid: [
    'export const Card = () => null;',
    'const Page = () => null;\nexport {Page};',
    {code: 'const Page = () => null;\nexport default Page;', options: [{allowIdentifier: true}]},
  ],
  invalid: [
    {code: 'export default function Card() {}', errors: [{messageId: 'noDefault'}]},
    {code: 'const Card = 1;\nexport default Card;', errors: [{messageId: 'noDefault'}]},
    {code: 'const Card = 1;\nexport {Card as default};', errors: [{messageId: 'noDefault'}]},
    {
      code: 'export default function Layout() {}',
      options: [{allowIdentifier: true}],
      errors: [{messageId: 'declareFirst'}],
    },
  ],
});

tester.run('prop-order', plugin.rules['prop-order'], {
  valid: [
    [
      '<Card',
      '  key={item.id}',
      '  id={item.id}',
      '  title={item.title}',
      '  isDisabled={isDisabled}',
      '  onPress={handlePress}',
      '  onLongPress={handleLongPress}',
      '/>',
    ].join('\n'),
    // Spreads split the props into runs that are checked on their own.
    '<Card title={t} {...rest} id={id} />',
    [
      'type CardProps = {',
      '  id: string;',
      '  title: string;',
      '  isDisabled?: boolean;',
      '  onPress: () => void;',
      '  onLongPress?: () => void;',
      '  children: React.ReactNode;',
      '};',
    ].join('\n'),
    'function Card({id, title, isDisabled, onPress, onLongPress, children}) {}',
    // Types not named *Props or *Options are left alone.
    'type Theme = {title: string; id: string};',
  ].map((code) => ({code, languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}}})),
  invalid: [
    {
      code: '<Card onPress={go} title={t} key={k} />',
      output: '<Card key={k} title={t} onPress={go} />',
      errors: [{messageId: 'group'}],
    },
    {
      code: '<Card title={item.title} id={item.id} />',
      output: '<Card id={item.id} title={item.title} />',
      errors: [{messageId: 'length'}],
    },
    {
      // Same length: alphabetical.
      code: '<Card bb={x} aa={x} />',
      output: '<Card aa={x} bb={x} />',
      errors: [{messageId: 'length'}],
    },
    {
      // An inline function is a callback, whatever its name.
      code: '<Pressable style={() => s} hitSlop={8} />',
      output: '<Pressable hitSlop={8} style={() => s} />',
      errors: [{messageId: 'group'}],
    },
    {
      code: 'type CardProps = {onPress: () => void; title: string};',
      output: 'type CardProps = {title: string; onPress: () => void};',
      errors: [{messageId: 'group'}],
    },
    {
      code: 'function Card({title, id, children}) {}',
      output: 'function Card({id, title, children}) {}',
      errors: [{messageId: 'length'}],
    },
    {
      code: 'const Card = ({onPress, size = "small"}) => null;',
      output: 'const Card = ({size = "small", onPress}) => null;',
      errors: [{messageId: 'group'}],
    },
  ].map((test) => ({...test, languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}}})),
});
