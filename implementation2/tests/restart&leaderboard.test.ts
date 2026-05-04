import { describe, it, expect } from "vitest"
import { restart , ticksToMinutes, ticksToSeconds } from "../update"
import { initModel, Model } from "../model"


describe("restart", () => {
  it("add current ticks and sorts it descendingly", () => {
    const model: Model = {
      ...initModel,
      gameState: {
        ...initModel.gameState,
        ticks: 500,
        leaderboardTicks: [1000, 250]
      }
    }
    const res = restart(model)
    expect(res.gameState.leaderboardTicks).toEqual([1000, 500, 250])
  })
  it("resets world position to center", () => {
    const res = restart(initModel)
    const worldView = res.gameObjects.world.view
    expect(worldView.x).toBeCloseTo((initModel.config.screenWidth / 2) - (worldView.width / 2))
    expect(worldView.y).toBeCloseTo((initModel.config.screenHeight / 2) - (worldView.height / 2))
  })

  it("resets egg on init properties", () => {
    const res = restart(initModel)
    const egg = res.gameObjects.egg
    const settings = egg.settings
    expect(egg.state.currentHP).toBe(settings.initMaxHP)
    expect(egg.state.maxHP).toBe(settings.initMaxHP)
    expect(egg.state.attack).toBe(settings.initAttack)
    expect(egg.state.speed).toBe(settings.initSpeed)
    expect(egg.state.isDead).toBe(false)
    expect(egg.state.timeSinceLastDmg).toBe(0)
  })

  it("reset will spawn new eggnemies", () => {
    const currentModel: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        eggnemies: []
      }
    }
    const res = restart(currentModel)
    expect(res.gameObjects.eggnemies.length).toBeGreaterThan(0)
  })

  it("resets gameState properties", () => {
    const model: Model = {
      ...initModel,
      gameState: {
        ...initModel.gameState,
        ticks: 999,
        totalDefeated: 99,
        totalBossesSpawned: 3,
        totalBossesDefeated: 1,
        exp: 1234,
        level: 5,
        difficulty: 3,
      }
    }
    const res = restart(model)
    expect(res.gameState.ticks).toBe(0)
    expect(res.gameState.time).toBe("00:00")
    expect(res.gameState.totalDefeated).toBe(0)
    expect(res.gameState.totalBossesSpawned).toBe(0)
    expect(res.gameState.totalBossesDefeated).toBe(0)
    expect(res.gameState.exp).toBe(0)
    expect(res.gameState.level).toBe(1)
    expect(res.gameState.difficulty).toBe(0)
  })

  it("leaderboard entries work correctly", () => {
    const model: Model = {
      ...initModel,
      config: {
        ...initModel.config,
        fps: 60
      },
      gameState: {
        ...initModel.gameState,
        ticks: 600,
        leaderboardTicks: [300]
      }
    }
    const res = restart(model)
    const entries = res.gameState.leaderboardEntries
    const expected1 = `Top 1  ${ticksToMinutes(600, 60)}:${ticksToSeconds(600, 60)}`
    const expected2 = `       2  ${ticksToMinutes(300, 60)}:${ticksToSeconds(300, 60)}`
    expect(entries[0]).toBe(expected1)
    expect(entries[1]).toBe(expected2)
  })

  it("has new updated model", () => {
    const res = restart(initModel)
    expect(res).not.toBe(initModel)
  })
})
