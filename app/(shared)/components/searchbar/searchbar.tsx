'use client';

import { useState, ChangeEvent, KeyboardEvent } from 'react';
import { XCircleIcon } from '@phosphor-icons/react';

type Props = {
    onSearchAction: (query: string) => void;
    /** Controls the query from the parent. Omit to keep it internal. */
    value?: string;
    className?: string;
};

export default function Searchbar({ onSearchAction, value, className }: Props) {
    const [internalQuery, setInternalQuery] = useState('');
    const query = value ?? internalQuery;

    const updateQuery = (next: string) => {
        setInternalQuery(next);
        onSearchAction(next);
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        updateQuery(event.target.value);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Escape' && query) updateQuery('');
    };

    return (
        <div
            id="searchBar"
            className={className ? `outline ${className}` : 'outline'}
            style={{ gap: '0.5rem' }}
        >
            <input
                style={{ width: '100%' }}
                placeholder="Search …"
                value={query}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
            />

            {query && (
                <button
                    type="button"
                    onClick={() => updateQuery('')}
                    aria-label="Clear search"
                >
                    <XCircleIcon size={20} weight="regular" />
                </button>
            )}
        </div>
    );
}
