import type { Meta, StoryObj } from '@storybook/react-vite';
import Icon, { iconGroups, iconNames } from './Icon';
import { Text } from '@/components/atoms/Text';
import type { IconName, IconSize } from './Icon';
import { ComponentTokens } from '@docs/token-blocks';

const meta = {
  title: 'Components/Atoms/Icon',
  component: Icon,
  args: {
    name: 'star',
    size: 'medium',
  },
  parameters: {
    docs: {
      description: {
        component: [
          'The whole icon set from Figma, keyed by name. Components never inline their own SVG —',
          'they use `<Icon name="…" />`, so adding an icon means adding one entry here.',
          '',
          'Artwork is normalised to a 24×24 box, so one entry covers all three sizes',
          '(16 / 20 / 24 px). Icons paint with `currentColor` unless `color` is set.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    name: { control: 'select', options: iconNames, description: 'Entry in the icon set.' },
    size: {
      control: 'inline-radio',
      options: ['small', 'medium', 'large'],
      description: '16, 20 or 24 px.',
      table: { defaultValue: { summary: 'medium' } },
    },
    color: {
      control: 'color',
      description: 'Overrides the inherited colour and any per-icon default.',
    },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

const SIZES: IconSize[] = ['small', 'medium', 'large'];

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))',
    gap: 8,
  },
  cell: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    gap: 8,
    padding: '16px 8px',
    color: 'var(--semantic-icon-primary)',
    border: '1px solid var(--semantic-border-secondary)',
    borderRadius: 'var(--primitive-radius-8)',
  },
  row: { display: 'flex', alignItems: 'flex-end', gap: 8, minHeight: 24 },
  name: { color: 'var(--semantic-text-secondary)', textAlign: 'center' as const, wordBreak: 'break-word' as const },
  section: { marginBottom: 32 },
  heading: { display: 'flex', alignItems: 'baseline', gap: 8, margin: '0 0 12px' },
  count: { color: 'var(--semantic-text-tertiary)' },
};

interface CellProps {
  name: IconName;
  size?: IconSize;
  color?: string;
  allSizes?: boolean;
}

const Cell = ({ name, size, color, allSizes }: CellProps) => (
  <div style={styles.cell}>
    <span style={styles.row}>
      {allSizes ? (
        SIZES.map((iconSize) => <Icon key={iconSize} name={name} size={iconSize} color={color} />)
      ) : (
        <Icon name={name} size={size} color={color} />
      )}
    </span>
    <Text as="span" variant="body-4" style={styles.name}>
      {name}
    </Text>
  </div>
);

const Group = ({ group, ...cell }: { group: keyof typeof iconGroups } & Omit<CellProps, 'name'>) => (
  <section style={styles.section}>
    <Text as="h3" variant="headline-3" style={styles.heading}>
      {group}
      <Text as="span" variant="body-3" style={styles.count}>
        {iconGroups[group].length}
      </Text>
    </Text>
    <div style={styles.grid}>
      {iconGroups[group].map((name) => (
        <Cell key={name} name={name} {...cell} />
      ))}
    </div>
  </section>
);

const groupStory = (group: keyof typeof iconGroups): Story => ({
  render: ({ size, color }) => <Group group={group} size={size} color={color} />,
});

export const Playground: Story = {};

export const Gallery: Story = {
  render: ({ size, color }) => (
    <div>
      {(Object.keys(iconGroups) as (keyof typeof iconGroups)[]).map((group) => (
        <Group key={group} group={group} size={size} color={color} />
      ))}
    </div>
  ),
};

export const Arrows = groupStory('Arrows');
export const Actions = groupStory('Actions');
export const Content = groupStory('Content');
export const Shapes = groupStory('Shapes');
export const Social = groupStory('Social');

export const AllSizes: Story = {
  name: 'All sizes',
  render: ({ color }) => (
    <div>
      <Text variant="body-2" style={{ marginBottom: 16, color: 'var(--semantic-text-secondary)' }}>
        Every icon at small (16), medium (20) and large (24).
      </Text>
      {(Object.keys(iconGroups) as (keyof typeof iconGroups)[]).map((group) => (
        <Group key={group} group={group} color={color} allSizes />
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: ({ name, size }) => (
    <div style={styles.grid}>
      {(
        [
          ['inherited', undefined],
          ['brand', 'var(--semantic-icon-brand)'],
          ['success', 'var(--semantic-icon-success)'],
          ['warning', 'var(--semantic-icon-warning)'],
          ['error', 'var(--semantic-icon-error)'],
          ['disabled', 'var(--semantic-icon-disabled)'],
        ] as const
      ).map(([label, color]) => (
        <div key={label} style={styles.cell}>
          <span style={styles.row}>
            <Icon name={name} size={size} color={color} />
          </span>
          <Text as="span" variant="body-4" style={styles.name}>
            {label}
          </Text>
        </div>
      ))}
    </div>
  ),
};

export const ShapeColors: Story = {
  name: 'Shape colors',
  render: ({ size }) => (
    <div>
      <Text variant="body-2" style={{ marginBottom: 16, color: 'var(--semantic-text-secondary)' }}>
        Shapes keep the colour they have in Figma; the color prop overrides it.
      </Text>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[undefined, 'var(--semantic-icon-primary)', 'var(--semantic-icon-brand)'].map((color) => (
          <div key={color ?? 'own'} style={{ display: 'flex', gap: 16 }}>
            {iconGroups.Shapes.map((name) => (
              <Icon key={name} name={name} size={size} color={color} />
            ))}
          </div>
        ))}
      </div>
    </div>
  ),
};

export const InheritedColor: Story = {
  name: 'Inherited color',
  render: ({ size }) => (
    <Text
      variant="body-1"
      style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--semantic-icon-brand)' }}
    >
      <Icon name="link" size={size} />
      Monochrome icons inherit the surrounding color
    </Text>
  ),
};

export const Tokens: Story = {
  render: () => <ComponentTokens collection="atoms" component="icon" />,
};
