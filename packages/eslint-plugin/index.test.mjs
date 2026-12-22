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

tester.run('arrow-functions', plugin.rules['arrow-functions'], {
  valid: [
    'const add = (a, b) => a + b;',
    // Methods, getters and constructors are not `function` functions.
    'const store = {get() {}, get size() { return 1; }};',
    'class Deck { constructor() {} shuffle() {} }',
    // Arrow functions can't be generators.
    'function* deal() { yield 1; }',
    'const deal = async function* () { yield 1; };',
    // Arrow functions have no `this`, `arguments` or `new.target` of their own.
    'function size() { return this.length; }',
    'function later() { return () => this.length; }',
    'function count() { return arguments.length; }',
    'function Deck() { return new.target; }',
    'function size(this: Deck) {}',
    {code: 'function Card() { return <this.Tag />; }', filename: 'card.tsx'},
    // Arrow functions can't be constructors.
    'function Deck() {}\nnew Deck();',
    'const Deck = function () {};\nnew Deck();',
    'function Deck() {}\nDeck.prototype.size = 1;',
    'function Deck() {}\nconst isDeck = (value) => value instanceof Deck;',
    // Overloads and assertion functions need a declaration in TypeScript.
    'function pick(a: string): string;\nfunction pick(a: number): number;\nfunction pick(a: any) { return a; }',
    'export function pick(a: string): string;\nexport function pick(a: any) { return a; }',
    'function assertCard(value: unknown): asserts value is Card {}',
  ],
  invalid: [
    {
      code: 'function add(a, b) { return a + b; }',
      output: 'const add = (a, b) => { return a + b; };',
      errors: [{messageId: 'useArrow'}],
    },
    {
      code: 'export async function load(id: string): Promise<Card> {}',
      output: 'export const load = async (id: string): Promise<Card> => {};',
      errors: [{messageId: 'useArrow'}],
    },
    {
      code: 'function isCard(value: unknown): value is Card { return true; }',
      output: 'const isCard = (value: unknown): value is Card => { return true; };',
      errors: [{messageId: 'useArrow'}],
    },
    {
      code: 'function first<T>(items: T[]) {}',
      filename: 'first.ts',
      output: 'const first = <T>(items: T[]) => {};',
      errors: [{messageId: 'useArrow'}],
    },
    {
      // In .tsx a bare <T> would parse as a JSX tag.
      code: 'function first<T>(items: T[]) {}',
      filename: 'first.tsx',
      output: 'const first = <T,>(items: T[]) => {};',
      errors: [{messageId: 'useArrow'}],
    },
    {
      code: 'items.map(function (item) { return item.id; });',
      output: 'items.map((item) => { return item.id; });',
      errors: [{messageId: 'useArrow'}],
    },
    {
      code: 'const load = saved || function () {};',
      output: 'const load = saved || (() => {});',
      errors: [{messageId: 'useArrow'}],
    },
    {
      // A nested function's `this` is its own, so the outer one can change.
      code: 'function outer() { return {size() { return this.length; }}; }',
      output: 'const outer = () => { return {size() { return this.length; }}; };',
      errors: [{messageId: 'useArrow'}],
    },
    {
      code: 'function countdown(n) { if (n) countdown(n - 1); }',
      output: 'const countdown = (n) => { if (n) countdown(n - 1); };',
      errors: [{messageId: 'useArrow'}],
    },
    {
      // A property that happens to be called `arguments`.
      code: 'function count(call) { return call.arguments.length; }',
      output: 'const count = (call) => { return call.arguments.length; };',
      errors: [{messageId: 'useArrow'}],
    },
    {
      // A class field's `this` is the instance, not the function around the class.
      code: 'function make() { return class { a = 1; b = this.a; }; }',
      output: 'const make = () => { return class { a = 1; b = this.a; }; };',
      errors: [{messageId: 'useArrow'}],
    },
    // Reported without a fix, because the fix could change behaviour.
    // The comment would swallow the arrow.
    {
      code: 'function add() // why\n{ return 1; }',
      output: null,
      errors: [{messageId: 'useArrow'}],
    },
    // Another case can call it without running this one.
    {
      code: 'switch (x) { case 1: function a() {} break; default: a(); }',
      output: null,
      errors: [{messageId: 'useArrow'}],
    },
    // A const is not hoisted.
    {code: 'start();\nfunction start() {}', output: null, errors: [{messageId: 'useArrow'}]},
    // The name would be lost.
    {code: 'memo(function Card() {});', output: null, errors: [{messageId: 'useArrow'}]},
    // A const can't be reassigned.
    {code: 'function a() {}\na = null;', output: null, errors: [{messageId: 'useArrow'}]},
    {code: 'export default function Card() {}', output: null, errors: [{messageId: 'useArrow'}]},
    {
      code: 'function /* why */ add() {}',
      output: null,
      errors: [{messageId: 'useArrow'}],
    },
  ],
});

const jsxTester = new RuleTester({
  languageOptions: {parser, parserOptions: {ecmaFeatures: {jsx: true}}},
});
const component = 'src/components/card.tsx';

jsxTester.run('separate-styles', plugin.rules['separate-styles'], {
  valid: [
    // Style files may create styles.
    {
      code: 'export const styles = StyleSheet.create({card: {flex: 1}});',
      filename: 'src/components/card.styles.ts',
    },
    {code: 'export const styles = StyleSheet.create({});', filename: 'src/styles/text.ts'},
    {
      code: 'export const styles = StyleSheet.create({});',
      filename: 'C:\\app\\src\\styles\\text.ts',
    },
    // Other uses of StyleSheet and other `create` methods.
    {code: 'const fill = StyleSheet.absoluteFill;', filename: component},
    {code: 'const deck = Deck.create({flex: 1});', filename: component},
    // Styles from a style file.
    {code: 'const Card = () => <View style={styles.card} />;', filename: component},
    {
      code: 'const Card = ({on}) => <View style={[styles.card, on && styles.on]} />;',
      filename: component,
    },
    // Values that are only known while rendering.
    {code: 'const Card = ({color}) => <View style={{color}} />;', filename: component},
    {
      code: 'const Card = ({tilt}) => <View style={{transform: [{rotate: `${tilt}deg`}]}} />;',
      filename: component,
    },
    {
      code: 'const fills = {}; const Card = ({fill}) => <View style={{color: fills[fill]}} />;',
      filename: component,
    },
    {
      code: 'const Card = () => { const size = useSize(); return <View style={{...size}} />; };',
      filename: component,
    },
    // Not a style.
    {code: 'const Card = () => <View hitSlop={{top: 8}} />;', filename: component},
  ],
  invalid: [
    {
      code: 'const styles = StyleSheet.create({card: {flex: 1}});',
      filename: component,
      errors: [{messageId: 'create'}],
    },
    {
      code: 'const styles = ReactNative.StyleSheet.create({});',
      filename: component,
      errors: [{messageId: 'create'}],
    },
    // Only the shared folder is exempt, not any path with "styles" in it.
    {
      code: 'const styles = StyleSheet.create({});',
      filename: 'src/components/styles-preview.tsx',
      errors: [{messageId: 'create'}],
    },
    {
      code: 'const Card = () => <View style={{flex: 1}} />;',
      filename: component,
      errors: [{messageId: 'inline'}],
    },
    {
      code: 'const Card = () => <ScrollView contentContainerStyle={{margin: -8}} />;',
      filename: component,
      errors: [{messageId: 'inline'}],
    },
    // Tokens and constants are fixed too.
    {
      code: "import {colors} from '@/theme'; const Card = () => <View style={{color: colors.ink}} />;",
      filename: component,
      errors: [{messageId: 'inline'}],
    },
    {
      code: 'const GAP = 8; const Card = () => <View style={{gap: GAP / 2}} />;',
      filename: component,
      errors: [{messageId: 'inline'}],
    },
    // Inside arrays, conditions and functions.
    {
      code: 'const Card = ({on}) => <View style={[styles.card, on && {opacity: 0.4}]} />;',
      filename: component,
      errors: [{messageId: 'inline'}],
    },
    {
      code: 'const Card = ({on}) => <View style={on ? undefined : {opacity: 0.4}} />;',
      filename: component,
      errors: [{messageId: 'inline'}],
    },
    {
      code: 'const Card = () => <Pressable style={({pressed}) => [pressed && {opacity: 0.7}]} />;',
      filename: component,
      errors: [{messageId: 'inline'}],
    },
    // Navigator options.
    {
      code: "const Layout = () => <Stack screenOptions={{contentStyle: {backgroundColor: 'red'}}} />;",
      filename: 'src/app/_layout.tsx',
      errors: [{messageId: 'inline'}],
    },
  ],
});
