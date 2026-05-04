import { describe, it, expect } from "vitest"
import { moveObjects } from "../update"
import { initModel, OutlinedRect, Sprite, Egg, World, Model } from "../model"

describe("moveObjects", () => {
  const testModel = initModel

  it("moves objects by delta X and Y", () => {
    const deltaX = 50
    const deltaY = -69
    const res = moveObjects(testModel, deltaX, deltaY)
    const worldBefore = testModel.gameObjects.world.view
    const worldAfter = res.gameObjects.world.view
    expect(worldAfter.x).toBe(worldBefore.x + deltaX)
    expect(worldAfter.y).toBe(worldBefore.y + deltaY)

    testModel.gameObjects.eggnemies.forEach((before, i) => {
      const newModel = res.gameObjects.eggnemies[i]
      expect(newModel.view.x).toBe(before.view.x + deltaX)
      expect(newModel.view.y).toBe(before.view.y + deltaY)
    })

    expect(testModel.gameObjects.world.view.x).not.toBe(worldAfter.x)
    expect(testModel.gameObjects.eggnemies[0].view.x).not.toBe(res.gameObjects.eggnemies[0].view.x)
  })

    it("should have a new model instance", () => {
    const result = moveObjects(initModel, 10, 20)
    expect(result).not.toBe(initModel)
  })

    it("does not move if delta X and Y are zero", () => {
    const res = moveObjects(testModel, 0, 0)

    expect(res.gameObjects.world.view.x).toBe(testModel.gameObjects.world.view.x)
    expect(res.gameObjects.world.view.y).toBe(testModel.gameObjects.world.view.y)

    testModel.gameObjects.eggnemies.forEach((before, i) => {
      const newModel = res.gameObjects.eggnemies[i]
      expect(newModel.view.x).toBe(before.view.x)
      expect(newModel.view.y).toBe(before.view.y)
    })
  })

  it("moves correctly with negative delta values", () => {
    const deltaX = -50
    const deltaY = -100
    const testModel = initModel
    const res = moveObjects(testModel, deltaX, deltaY)

    const worldBefore = testModel.gameObjects.world.view
    const worldAfter = res.gameObjects.world.view
    expect(worldAfter.x).toBe(worldBefore.x + deltaX)
    expect(worldAfter.y).toBe(worldBefore.y + deltaY)

    testModel.gameObjects.eggnemies.forEach((before, i) => {
      const newModel = res.gameObjects.eggnemies[i]
      expect(newModel.view.x).toBe(before.view.x + deltaX)
      expect(newModel.view.y).toBe(before.view.y + deltaY)
    })
  })

  it("can take in 0 eggnemies", () => {
    const modelWithoutEnemies: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        eggnemies: []
      }
    }

    const res = moveObjects(modelWithoutEnemies, 30, 40)
    expect(res.gameObjects.eggnemies.length).toBe(0)
    expect(res.gameObjects.world.view.x).toBe(modelWithoutEnemies.gameObjects.world.view.x + 30)
    expect(res.gameObjects.world.view.y).toBe(modelWithoutEnemies.gameObjects.world.view.y + 40)
  })

  it("eggnemies have independent movement", () => {
    const deltaX = 15
    const deltaY = 25
    const res = moveObjects(initModel, deltaX, deltaY)

    res.gameObjects.eggnemies.forEach((newModel, i) => {
      const before = initModel.gameObjects.eggnemies[i]
      expect(newModel.view.x).toBe(before.view.x + deltaX)
      expect(newModel.view.y).toBe(before.view.y + deltaY)
      expect(newModel.view).not.toBe(before.view) 
    })
  })
})