import { describe, it, expect } from "vitest"
import { checkCircInRect } from'../update'
import { Rectangle, OutlinedRect, ShapeUtils } from '../model'

const rect: Rectangle = Rectangle.make({
  x: 100,
  y: 100,
  width: 40,
  height: 60,
  color: "lightblue",
})

const outlinedrect: OutlinedRect = OutlinedRect.make({
  x: 100,
  y: 100,
  width: 40,
  height: 60,
  color: "black",
  lineWidth: 3,
})

describe("checkCircInRect", () => {
  it("true when circ is in rect", () => {
    const res = checkCircInRect(120, 120, 10, rect)
    expect(res).toBe(true)
  })

  it("true when circ is in outlinedrect", () => {
    const res = checkCircInRect(120, 120, 10, outlinedrect)
    expect(res).toBe(true)
  })

  it("false if circ outside rect on top", () => {
    const res = checkCircInRect(120, 105, 10, rect) 
  })

  it("false if circ outside rect on the left", () => {
    const res = checkCircInRect(105, 120, 10, rect) 
    expect(res).toBe(false)
  })

  it("false if circ outside rect on the right", () => {
    const res = checkCircInRect(139, 120, 10, rect) 
    expect(res).toBe(false)
  })

  it("false if circ outside rect on the bottom", () => {
    const res = checkCircInRect(120, 159, 10, rect) 
    expect(res).toBe(false)
  })

  it("true for just touching", () => {
    const r = 10
    const res = checkCircInRect(
      ShapeUtils.left(rect) + r,
      ShapeUtils.top(rect) + r,
      r,
      rect
    )
    expect(res).toBe(true)
  })
})
