import { describe, expect, it } from 'vitest'
import { jsonToTs } from '../src/lib/jsonToTs'

describe('jsonToTs', () => {
  it.each<[unknown, string]>([
    [{ id: 1, ok: true }, 'type Root = { id: number; ok: boolean }'],
    [{ tags: ['a'] }, 'type Root = { tags: string[] }'],
    [{ user: { name: 'a', age: 1 } }, 'type Root = { user: { name: string; age: number } }'],
    [{ v: null }, 'type Root = { v: null }'],
    [
      { v: 1, w: 'a', u: 24, t: true, z: null },
      'type Root = { v: number; w: string; u: number; t: boolean; z: null }',
    ],
    [{ m: ['a', 1, 'b'] }, 'type Root = { m: Array<string | number> }'],
    [[{ a: 1 }, { a: 2 }], 'type Root = { a: number }[]'],
    [[[1], [2]], 'type Root = number[][]'],
    [{ a: [], b: {} }, 'type Root = { a: unknown[]; b: {} }'],
    [{ 'first-name': 'a', $ok: 1 }, 'type Root = { "first-name": string; $ok: number }'],
    ['x', 'type Root = string'],
  ])('types %j', (value, expected) => {
    expect(jsonToTs(value)).toBe(expected)
  })

  it('uses the given name', () => {
    expect(jsonToTs({ id: 1 }, 'User')).toBe('type User = { id: number }')
  })
})
