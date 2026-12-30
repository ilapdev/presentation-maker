type Entity = {
    id: string;
    [key: string]: unknown;
};

export type SyncDocument = {
    id: string;
    name: string;
    slides: Entity[];
};

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return (
        value !== null &&
        typeof value === 'object' &&
        !Array.isArray(value)
    );
}

function isEntityArray(value: unknown[]): value is Entity[] {
    return value.every(
        item => isRecord(item) && typeof item.id === 'string'
    );
}

export function sameValue(a: unknown, b: unknown): boolean {
    if (a === b) return true;

    if (Array.isArray(a) && Array.isArray(b)) {
        return (
            a.length === b.length &&
            a.every((value, index) => sameValue(value, b[index]))
        );
    }

    if (isRecord(a) && isRecord(b)) {
        const keys = Object.keys(a);

        return (
            keys.length === Object.keys(b).length &&
            keys.every(
                key =>
                    Object.prototype.hasOwnProperty.call(b, key) &&
                    sameValue(a[key], b[key])
            )
        );
    }

    return false;
}

function copy<T>(value: T): T {
    return value === undefined
        ? value
        : JSON.parse(JSON.stringify(value));
}

function mergeOrder(
    base: string[],
    local: string[],
    remote: string[],
    existing: Set<string>,
    force: boolean
): string[] {
    const common = base.filter(
        id =>
            existing.has(id) &&
            local.includes(id) &&
            remote.includes(id)
    );

    const project = (order: string[]) =>
        order.filter(id => common.includes(id));

    const localMoved = !sameValue(common, project(local));
    const remoteMoved = !sameValue(common, project(remote));

    if (
        !force &&
        localMoved &&
        remoteMoved &&
        !sameValue(project(local), project(remote))
    ) {
        throw new Error('Slide or object order was changed');
    }

    const preferred = localMoved ? local : remote;
    const secondary = localMoved ? remote : local;

    const result = preferred.filter(id => existing.has(id));

    for (let index = 0; index < secondary.length; index++) {
        const id = secondary[index]!;

        if (!existing.has(id) || result.includes(id)) continue;

        let previous = index - 1;

        while (
            previous >= 0 &&
            !result.includes(secondary[previous]!)
        ) {
            previous--;
        }

        if (previous >= 0) {
            const position = result.indexOf(secondary[previous]!);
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
    force: boolean,
    path: string
): unknown {
    if (sameValue(base, local)) return copy(remote);

    if (sameValue(base, remote) || sameValue(local, remote)) {
        return copy(local);
    }

    if (
        isRecord(base) &&
        isRecord(local) &&
        isRecord(remote)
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
                force,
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
        isEntityArray(base) &&
        isEntityArray(local) &&
        isEntityArray(remote)
    ) {
        const before = new Map(base.map(item => [item.id, item]));
        const mine = new Map(local.map(item => [item.id, item]));
        const theirs = new Map(remote.map(item => [item.id, item]));

        const merged = new Map<string, Entity>();

        const ids = new Set([
            ...before.keys(),
            ...mine.keys(),
            ...theirs.keys()
        ]);

        for (const id of ids) {
            const value = mergeValue(
                before.get(id),
                mine.get(id),
                theirs.get(id),
                force,
                `${path}/${id}`
            );

            if (value !== undefined) {
                merged.set(id, value as Entity);
            }
        }

        const order = mergeOrder(
            base.map(item => item.id),
            local.map(item => item.id),
            remote.map(item => item.id),
            new Set(merged.keys()),
            force
        );

        return order.map(id => merged.get(id)!);
    }

    if (force) return copy(local);

    throw new Error(`Concurrent change: ${path}`);
}

export function mergePresentation(
    base: SyncDocument,
    local: SyncDocument,
    remote: SyncDocument,
    force = false
): SyncDocument {
    if (base.id !== local.id || base.id !== remote.id) {
        throw new Error('Presentation IDs do not match');
    }

    return mergeValue(
        base,
        local,
        remote,
        force,
        'presentation'
    ) as SyncDocument;
}

export function validDocument(
    value: unknown
): value is SyncDocument {
    if (
        !isRecord(value) ||
        typeof value.id !== 'string' ||
        typeof value.name !== 'string' ||
        !value.name.trim() ||
        value.name.length > 200 ||
        !Array.isArray(value.slides) ||
        !isEntityArray(value.slides)
    ) {
        return false;
    }

    const slideIds = value.slides.map(slide => slide.id);

    if (new Set(slideIds).size !== slideIds.length) return false;

    return value.slides.every(slide => {
        if (
            typeof slide.name !== 'string' ||
            !isRecord(slide.background) ||
            typeof slide.background.type !== 'string' ||
            !Array.isArray(slide.objects) ||
            !isEntityArray(slide.objects)
        ) {
            return false;
        }

        const objectIds = slide.objects.map(object => object.id);

        return new Set(objectIds).size === objectIds.length;
    });
}