import type { Presentation } from '../../types/presentation';

const modules = import.meta.glob<Presentation>(
    './*.json',
    {
        eager: true,
        import: 'default'
    }
);

export const presentationTemplates = Object.values(modules);