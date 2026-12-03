import type { Meta, StoryObj } from '@storybook/react-vite';
import Text from './Text';
import { textStyles, textStyleGroups } from '@/styles/text-styles';
import type { TextStyle, TextStyleGroup } from '@/styles/text-styles';

const TAGS = ['p', 'span', 'div', 'h1', 'h2', 'h3', 'h4', 'label', 'strong', 'em', 'small', 'li'];

const meta = {
  title: 'Components/Atoms/Text',
  component: Text,
  args: {
    variant: 'body-1',
    children: 'The quick brown fox jumps over the lazy dog',
  },
  parameters: {
    docs: {
      description: {
        component: [
          'Every piece of text in the system goes through this component — no component',
          'hand-writes a text style class.',
          '',
          '`variant` is typed off the styles exported from Figma, so a style that disappears',
          'there turns into a type error rather than a class that silently does nothing.',
          '`as` picks the element, and `className` still wins for colour and layout.',
        ].join('\n'),
      },
    },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: textStyles,
      description: 'Text style from Figma.',
      table: { defaultValue: { summary: 'body-1' } },
    },
    as: {
      control: 'select',
      options: TAGS,
      description: 'Element to render.',
      table: { defaultValue: { summary: 'p' } },
    },
    children: { control: 'text' },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

const styles = {
  row: {
    display: 'grid',
    gridTemplateColumns: 'minmax(140px, 180px) 1fr',
    gap: 16,
    alignItems: 'baseline',
    padding: '10px 0',
    borderBottom: '1px solid var(--semantic-border-tertiary)',
  },
  name: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    color: 'var(--semantic-text-tertiary)',
  },
  section: { marginBottom: 32 },
  heading: { margin: '0 0 8px', color: 'var(--semantic-text-primary)' },
};

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div style={styles.row}>
    <span style={styles.name}>{label}</span>
    {children}
  </div>
);

export const Playground: Story = {};

export const AllStyles: Story = {
  name: 'All styles',
  render: ({ children }) => (
    <div>
      {(Object.keys(textStyleGroups) as TextStyleGroup[]).map((group) => (
        <section key={group} style={styles.section}>
          <Text as="h3" variant="headline-4" style={styles.heading}>
            {group}
          </Text>
          {textStyleGroups[group].map((variant) => (
            <Row key={variant} label={variant}>
              <Text variant={variant}>{children}</Text>
            </Row>
          ))}
        </section>
      ))}
    </div>
  ),
};

export const Tags: Story = {
  render: ({ variant, children }) => (
    <div>
      {TAGS.map((tag) => (
        <Row key={tag} label={`as="${tag}"`}>
          {tag === 'li' ? (
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <Text as="li" variant={variant}>
                {children}
              </Text>
            </ul>
          ) : (
            <Text as={tag as 'p'} variant={variant}>
              {children}
            </Text>
          )}
        </Row>
      ))}
    </div>
  ),
};

export const Headings: Story = {
  render: ({ children }) => (
    <div>
      {(
        [
          ['h1', 'headline-1'],
          ['h2', 'headline-2'],
          ['h3', 'headline-3'],
          ['h4', 'headline-4'],
        ] as [string, TextStyle][]
      ).map(([tag, variant]) => (
        <Row key={tag} label={`<${tag}> ${variant}`}>
          <Text as={tag as 'h1'} variant={variant}>
            {children}
          </Text>
        </Row>
      ))}
    </div>
  ),
};

export const WithClassName: Story = {
  name: 'With className',
  render: ({ variant, children }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <style>{`.story-accent { color: var(--semantic-text-link); text-align: center; }`}</style>
      <Text variant={variant}>{children}</Text>
      <Text variant={variant} className="story-accent">
        {children}
      </Text>
    </div>
  ),
};

export const PolymorphicProps: Story = {
  name: 'Element props',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Text as="label" variant="label" htmlFor="story-input">
        Label bound to the input below
      </Text>
      <Text as="input" variant="input" id="story-input" placeholder="Type here" />
      <Text as="a" variant="link" href="https://ramotion.com">
        A link keeps its href
      </Text>
    </div>
  ),
};
