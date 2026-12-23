const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

function typeOf(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) {
    const types = [...new Set(value.map(typeOf))]
    if (types.length === 0) return 'unknown[]'
    return types.length === 1 ? `${types[0]}[]` : `Array<${types.join(' | ')}>`
  }
  if (typeof value === 'object') {
    const fields = Object.entries(value).map(
      ([key, field]) => `${IDENTIFIER.test(key) ? key : JSON.stringify(key)}: ${typeOf(field)}`,
    )
    return fields.length === 0 ? '{}' : `{ ${fields.join('; ')} }`
  }
  return typeof value
}

export function jsonToTs(value: unknown, name = 'Root'): string {
  return `type ${name} = ${typeOf(value)}`
}
