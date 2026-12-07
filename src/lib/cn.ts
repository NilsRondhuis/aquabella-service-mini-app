/** Joins class names, skipping false / undefined */
export const cn = (...classNames: Array<string | false | null | undefined>) => classNames.filter(Boolean).join(' ')
