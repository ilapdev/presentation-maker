import { useMemo, useState } from 'react';

function useSearchFilter(options: string[]) {
    const [search, setSearch] = useState('');

    const filteredOptions = useMemo(
        () => options.filter(option =>
            option.toLowerCase().includes(search.toLowerCase())
        ),
        [options, search]
    );

    function resetSearch() {
        setSearch('');
    }

    return { search, setSearch, filteredOptions, resetSearch };
}

export default useSearchFilter;
