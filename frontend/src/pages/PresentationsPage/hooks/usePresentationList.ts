import { useCallback, useMemo, useState } from 'react';

type PresentationItem = {
    name: string;
    updated_at: string;
};

export function usePresentationList<T extends PresentationItem>(
    presentations: T[]
) {
    const [search, setSearch] = useState('');
    const [listView, setListView] = useState(false);
    const [oldestFirst, setOldestFirst] = useState(false);

    const visible = useMemo(() => {
        const query = search.trim().toLowerCase();

        return presentations
            .filter(presentation => presentation.name.toLowerCase().includes(query))
            .sort((first, second) => {
                const difference = Date.parse(second.updated_at)
                    - Date.parse(first.updated_at);

                return oldestFirst ? -difference : difference;
            });
    }, [presentations, search, oldestFirst]);

    const toggleSort = useCallback(() => {
        setOldestFirst(previous => !previous);
    }, []);

    const resetSort = useCallback(() => {
        setOldestFirst(false);
    }, []);


    return {
        search,
        setSearch,
        listView,
        setListView,
        oldestFirst,
        toggleSort,
        visible,
        resetSort
    };
}
