import { describe, it, expect } from 'vitest'
import { isFavouriteId, toggleFavouriteId } from '../features.js'

describe('toggleFavouriteId', () => {
  it('adds an item id that is not saved yet', () => {
    expect(toggleFavouriteId(['a'], 'b')).toEqual(['a', 'b'])
  })

  it('removes an item id that is already saved', () => {
    expect(toggleFavouriteId(['a', 'b'], 'a')).toEqual(['b'])
  })

  it('toggling twice returns to the original list', () => {
    const start = ['a', 'b']
    const once = toggleFavouriteId(start, 'c')
    expect(toggleFavouriteId(once, 'c')).toEqual(start)
  })

  it('does not mutate the input array', () => {
    const start = ['a']
    const next = toggleFavouriteId(start, 'b')
    expect(next).not.toBe(start)
    expect(start).toEqual(['a'])
  })

  it('handles an empty, missing or duplicate list cleanly', () => {
    expect(toggleFavouriteId([], 'a')).toEqual(['a'])
    expect(toggleFavouriteId(undefined, 'a')).toEqual(['a'])
    expect(toggleFavouriteId(['a', 'a'], 'a')).toEqual([])
    expect(toggleFavouriteId(['a'], null)).toEqual(['a'])
  })
})

describe('isFavouriteId', () => {
  it('finds a saved id and copes with missing or empty lists', () => {
    expect(isFavouriteId(['a', 'b'], 'b')).toBe(true)
    expect(isFavouriteId(['a', 'b'], 'c')).toBe(false)
    expect(isFavouriteId([], '' )).toBe(false)
    expect(isFavouriteId(undefined, 'a')).toBe(false)
  })
})
