import { describe, it, expect } from "vitest"
import { updateTicks, updateTime, ticksToMinutes, ticksToSeconds } from "../update"
import { initModel, Model } from "../model"

describe("ticksToMinutes", () => {
  it("returns '00' for 0 ticks", () => {
    expect(ticksToMinutes(0, 60)).toBe("00")
  })
  it("returns '00' for ticks less than one full minute", () => {
    expect(ticksToMinutes(30, 60)).toBe("00")
    expect(ticksToMinutes(59, 60)).toBe("00")
  })

  it("returns '01' for exactly one full minute of ticks", () => {
    expect(ticksToMinutes(60 * 60, 60)).toBe("01")
  })

})

describe("ticksToSeconds", () => {
  it("formats seconds with leading zero for < 10", () => {
    expect(ticksToSeconds(0, 60)).toBe("00")
    expect(ticksToSeconds(8 * 60, 60)).toBe("08")
  })

  it("formats seconds without leading zero for >= 10", () => {
    expect(ticksToSeconds(15 * 60, 60)).toBe("15")
    expect(ticksToSeconds(59, 60)).toBe("00")
  })
})

describe("updateTicks", () => {
  it("increments gameState.ticks by 1", () => {
    const model: Model = {
      ...initModel,
      gameState: {
        ...initModel.gameState,
        ticks: 100
      }
    }
    const updated = updateTicks(model)
    expect(updated.gameState.ticks).toBe(101)
  })

  it("returns new model instance", () => {
    const updated = updateTicks(initModel)
    expect(updated).not.toBe(initModel)
  })
})

describe("updateTime", () => {
  it("updates time string correctly based on ticks and fps", () => {
    const model: Model = {
      ...initModel,
      gameState: { ...initModel.gameState, ticks: 3660 }, 
      config: { ...initModel.config, fps: 60 }
    }
    const updated = updateTime(model)
    expect(updated.gameState.time).toBe("01:01")
  })

  it("returns new model instance", () => {
    const updated = updateTime(initModel)
    expect(updated).not.toBe(initModel)
  })
})
