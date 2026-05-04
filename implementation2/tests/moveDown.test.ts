import { describe, it, expect } from "vitest"
import { moveDown } from "../update"
import { initModel, Model } from "../model"

describe("moveDown", () => {
  it("moves world and enemies up to simulate egg moving down", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: 200, height: 50 },
          state: { ...initModel.gameObjects.egg.state, speed: 10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, y: 100, height: 1000 }
        }
      }
    }

    const res = moveDown(model)
    expect(res.gameObjects.egg.view.y).toBe(model.gameObjects.egg.view.y)
    expect(res.gameObjects.world.view.y).toBe(model.gameObjects.world.view.y - 10)
    model.gameObjects.eggnemies.forEach((before, i) => {
      const after = res.gameObjects.eggnemies[i]
      expect(after.view.y).toBe(before.view.y - 10)
    })
  })

  it("does not move if egg bottom + speed > world bottom", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: 980, height: 50 },
          state: { ...initModel.gameObjects.egg.state, speed: 10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, y: 0, height: 1000 }
        }
      }
    }

    const res = moveDown(model)
    expect(res).toEqual(model)
  })

  it("moves objects vertically by egg speed", () => {
    const speed = 6
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: 150 },
          state: { ...initModel.gameObjects.egg.state, speed }
        }
      }
    }

    const res = moveDown(model)
    expect(res.gameObjects.world.view.y).toBe(model.gameObjects.world.view.y - speed)
    expect(res.gameObjects.eggnemies[0].view.y).toBe(model.gameObjects.eggnemies[0].view.y - speed)
  })

  it("returns new model object", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: 300 },
          state: { ...initModel.gameObjects.egg.state, speed: 9 }
        }
      }
    }

    const res = moveDown(model)
    expect(res).not.toBe(model)
  })

  it("doesn't move if egg bottom edge == world bottom edge", () => {
    const eggY = 900
    const eggHeight = 100
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, y: eggY, height: eggHeight },
          state: { ...initModel.gameObjects.egg.state, speed: 10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, y: 0, height: eggY + eggHeight }
        }
      }
    }

    const res = moveDown(model)
    expect(res).toEqual(model)
  })
})