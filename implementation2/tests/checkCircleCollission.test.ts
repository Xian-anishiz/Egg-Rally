import { describe, it, expect } from 'vitest'
import { checkCircleCollision } from '../update'

describe('checkCircleCollision', () => {
  it('true when obviously overlapping', () => {
    expect(checkCircleCollision(420, 420, 50, 460, 420, 50)).toBe(true)
  })

  it('false for exactly touching but not overlapping', () => {
    expect(checkCircleCollision(123, 456, 30, 183, 456, 30)).toBe(false)
  })

  it('false for obviously far', () => {
    expect(checkCircleCollision(0, 0, 10, 690, 690, 10)).toBe(false)
  })

  it('true for overlapping but not completely', () => {
    expect(checkCircleCollision(100, 100, 100, 190, 190, 30)).toBe(true)
  })

  it('true for complete overlapping', () => {
    expect(checkCircleCollision(500, 500, 75, 500, 500, 10)).toBe(true)
  })

  it('false for barely not overlapping', () => {
    expect(checkCircleCollision(0, 0, 100, 200.01, 0, 100)).toBe(false)
  })

  it('true for overlap diagonally', () => {
    expect(checkCircleCollision(0, 0, 100, 70, 70, 100)).toBe(true)
  })

  it('false for edge case where circles radius are 0', () => {
    expect(checkCircleCollision(690, 420, 0, 690, 420, 0)).toBe(false)
  })

  it('true for circle that have the same center', () => {
    expect(checkCircleCollision(10, 10, 5, 10, 10, 5)).toBe(true)
  })

  it('false if one circle radius is 0', () => {
    expect(checkCircleCollision(0, 0, 0, 456, 0, 100)).toBe(false)
  })

  it('true when one circle is large and other is far but within range', () => {
    expect(checkCircleCollision(0, 0, 10000, 8000, 0, 100)).toBe(true)
  })

  it('false when one circle is large and other is far but outside range', () => {
    expect(checkCircleCollision(0, 0, 10000, 10101, 0, 100)).toBe(false)
  })

  it('true if a circle barely touches another ', () => {
    expect(checkCircleCollision(0, 0, 50, 90, 0, 45)).toBe(true)
  })

  it('true when two circle just touched each other', () => {
    expect(checkCircleCollision(0, 0, 30, 59.9, 0, 30)).toBe(true)
  })

  it('false when circles are just about to touch each other', () => {
    expect(checkCircleCollision(0, 0, 30, 60.1, 0, 30)).toBe(false)
  })

  it('true when a circle partly touches another', () => {
    expect(checkCircleCollision(100, 100, 50, 120, 100, 5)).toBe(true)
  })

  
})
