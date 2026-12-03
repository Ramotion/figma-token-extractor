import '../vendor/design-system/src/styles/tokens/index.css';
import './fonts.css';
import '../vendor/design-system/src/styles/base.css';
import '../vendor/design-system/src/styles/typography.css';
import '../stories/components/docs.css';
import { theme } from './theme.js';

const preview = {
  parameters: {
    docs: { theme, toc: { headingSelector: 'h2, h3', title: 'On this page' } },
    layout: 'centered',
    options: {
      storySort: {
        order: [
          'Start here',
          ['Introduction', 'Getting started'],
          'Guide',
          ['How it works', 'Token architecture', 'Colour policy', 'Check and merge'],
          'Try it',
          ['Fragment lab', 'Token browser'],
          'Reference',
        ],
      },
    },
  },
};

export default preview;
