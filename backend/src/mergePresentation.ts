type PresentationItem = {
    id: string;
    [key: string]: unknown;
};

export type SyncDocument = {
    id: string;
    name: string;
    slides: PresentationItem[];
};

const MAX_PRESENTATION_NAME_LENGTH = 200;

function isObject(
    value: unknown
): value is Record<string, unknown> {
    return (
        value !== null &&
        typeof value === 'object' &&
        !Array.isArray(value)
    );
}

function isItemArray(
    items: unknown[]
): items is PresentationItem[] {
    return items.every(
        item => isObject(item) && typeof item.id === 'string'
    );
}

export function areValuesEqual(
    firstValue: unknown,
    secondValue: unknown
): boolean {
    if (firstValue === secondValue) {
        return true;
    }

    if (
        Array.isArray(firstValue) &&
        Array.isArray(secondValue)
    ) {
        return (
            firstValue.length === secondValue.length &&
            firstValue.every(
                (value, index) =>
                    areValuesEqual(value, secondValue[index])
            )
        );
    }

    if (
        isObject(firstValue) &&
        isObject(secondValue)
    ) {
        const keys = Object.keys(firstValue);

        return (
            keys.length === Object.keys(secondValue).length &&
            keys.every(
                key =>
                    Object.prototype.hasOwnProperty.call(
                        secondValue,
                        key
                    ) &&
                    areValuesEqual(
                        firstValue[key],
                        secondValue[key]
                    )
            )
        );
    }

    return false;
}

function copyValue<T>(value: T): T {
    if (value === undefined) {
        return value;
    }

    return JSON.parse(JSON.stringify(value));
}

function mergeItemOrder(
    base: string[],
    local: string[],
    remote: string[],
    existingIds: Set<string>,
    forceMerge: boolean
): string[] {
    const commonIds = base.filter(
        id =>
            existingIds.has(id) &&
            local.includes(id) &&
            remote.includes(id)
    );

    const getCommonOrder = (order: string[]) =>
        order.filter(id => commonIds.includes(id));

    const localMoved = !areValuesEqual(
        commonIds,
        getCommonOrder(local)
    );

    const remoteMoved = !areValuesEqual(
        commonIds,
        getCommonOrder(remote)
    );

    if (
        !forceMerge &&
        localMoved &&
        remoteMoved &&
        !areValuesEqual(
            getCommonOrder(local),
            getCommonOrder(remote)
        )
    ) {
        throw new Error('Slide or object order was changed');
    }

    const mainOrder = localMoved ? local : remote;
    const secondOrder = localMoved ? remote : local;

    const result = mainOrder.filter(
        id => existingIds.has(id)
    );

    for (let index = 0; index < secondOrder.length; index++) {
        const id = secondOrder[index]!;

        if (!existingIds.has(id) || result.includes(id)) {
            continue;
        }

        let previousIndex = index - 1;

        while (
            previousIndex >= 0 &&
            !result.includes(secondOrder[previousIndex]!)
        ) {
            previousIndex--;
        }

        if (previousIndex >= 0) {
            const position = result.indexOf(
                secondOrder[previousIndex]!
            );

            result.splice(position + 1, 0, id);
        } else {
            result.unshift(id);
        }
    }

    return result;
}

function mergeValue(
    base: unknown,
    local: unknown,
    remote: unknown,
    forceMerge: boolean,
    path: string
): unknown {
    if (areValuesEqual(base, local)) {
        return copyValue(remote);
    }

    if (
        areValuesEqual(base, remote) ||
        areValuesEqual(local, remote)
    ) {
        return copyValue(local);
    }

    if (
        isObject(base) &&
        isObject(local) &&
        isObject(remote)
    ) {
        const result: Record<string, unknown> = {};

        const keys = new Set([
            ...Object.keys(base),
            ...Object.keys(local),
            ...Object.keys(remote)
        ]);

        for (const key of keys) {
            if (
                key === '__proto__' ||
                key === 'constructor' ||
                key === 'prototype'
            ) {
                throw new Error('Invalid property');
            }

            const value = mergeValue(
                base[key],
                local[key],
                remote[key],
                forceMerge,
                `${path}/${key}`
            );

            if (value !== undefined) {
                result[key] = value;
            }
        }

        return result;
    }

    if (
        Array.isArray(base) &&
        Array.isArray(local) &&
        Array.isArray(remote) &&
        isItemArray(base) &&
        isItemArray(local) &&
        isItemArray(remote)
    ) {
        const baseItems = new Map(
            base.map(item => [item.id, item])
        );

        const localItems = new Map(
            local.map(item => [item.id, item])
        );

        const remoteItems = new Map(
            remote.map(item => [item.id, item])
        );

        const mergedItems = new Map<string, PresentationItem>();

        const itemIds = new Set([
            ...baseItems.keys(),
            ...localItems.keys(),
            ...remoteItems.keys()
        ]);

        for (const id of itemIds) {
            const value = mergeValue(
                baseItems.get(id),
                localItems.get(id),
                remoteItems.get(id),
                forceMerge,
                `${path}/${id}`
            );

            if (value !== undefined) {
                mergedItems.set(id, value as PresentationItem);
            }
        }

        const order = mergeItemOrder(
            base.map(item => item.id),
            local.map(item => item.id),
            remote.map(item => item.id),
            new Set(mergedItems.keys()),
            forceMerge
        );

        return order.map(id => mergedItems.get(id)!);
    }

    if (forceMerge) {
        return copyValue(local);
    }

    throw new Error(`Concurrent change: ${path}`);
}

export function mergePresentation(
    base: SyncDocument,
    local: SyncDocument,
    remote: SyncDocument,
    forceMerge = false
): SyncDocument {
    if (
        base.id !== local.id ||
        base.id !== remote.id
    ) {
        throw new Error('Presentation IDs do not match');
    }

    return mergeValue(
        base,
        local,
        remote,
        forceMerge,
        'presentation'
    ) as SyncDocument;
}

export function isValidDocument(
    value: unknown
): value is SyncDocument {
    if (
        !isObject(value) ||
        typeof value.id !== 'string' ||
        typeof value.name !== 'string' ||
        !value.name.trim() ||
        value.name.length > MAX_PRESENTATION_NAME_LENGTH ||
        !Array.isArray(value.slides) ||
        !isItemArray(value.slides)
    ) {
        return false;
    }

    const slideIds = value.slides.map(slide => slide.id);

    if (new Set(slideIds).size !== slideIds.length) {
        return false;
    }

    return value.slides.every(slide => {
        if (
            typeof slide.name !== 'string' ||
            !isObject(slide.background) ||
            typeof slide.background.type !== 'string' ||
            !Array.isArray(slide.objects) ||
            !isItemArray(slide.objects)
        ) {
            return false;
        }

        const objectIds = slide.objects.map(
            object => object.id
        );

        return new Set(objectIds).size === objectIds.length;
    });
}