import { useCallback, useMemo, useState } from 'react';

function useSearchFilter(options: string[]) {
    const [search, setSearch] = useState('');

    const filteredOptions = useMemo(() => {
        const searchText = search.toLowerCase();

        return options.filter(option =>
            option.toLowerCase().includes(searchText)
        );
    }, [options, search]);

    const resetSearch = useCallback(() => {
        setSearch('');
    }, []);

    return {
        search,
        setSearch,
        filteredOptions,
        resetSearch
    };
}

export default useSearchFilter;