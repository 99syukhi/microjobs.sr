// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  integrations: [
    starlight({
      title: 'Microjobs.sr Documentation',

      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/99syukhi/microjobs.sr',
        },
      ],

      sidebar: [
        {
          label: 'Introduction',
          items: [
            { label: 'Overview', link: '/' },
            { slug: 'getting-started' },
          ],
        },
        {
          label: 'Architecture',
          items: [
            { slug: 'architecture' },
          ],
        },
        {
          label: 'Core Features',
          items: [
            { slug: 'authentication' },
            { slug: 'jobs' },
            { slug: 'projects' },
            { slug: 'messaging' },
          ],
        },
        {
          label: 'AI Features',
          items: [
            { slug: 'job-matching' },
            { slug: 'talent-spam-filter' },
            { slug: 'recruitment-filter' },
          ],
        },
        {
          label: 'System',
          items: [
            { slug: 'database' },
            { slug: 'admin' },
            { slug: 'deployment' },
          ],
        },
      ],
    }),
  ],
});