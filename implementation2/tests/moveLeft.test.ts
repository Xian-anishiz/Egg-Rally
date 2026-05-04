import { describe, it, expect } from "vitest"
import { moveLeft } from "../update"
import { initModel, Model } from "../model"

describe("moveLeft", () => {
  it("moves left with egg speed if possible", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 200 },
          state: { ...initModel.gameObjects.egg.state, speed: -10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 100 }
        }
      }
    }
    const res = moveLeft(model)
    expect(res.gameObjects.egg.view.x).toBe(model.gameObjects.egg.view.x)
    expect(res.gameObjects.world.view.x).toBe(model.gameObjects.world.view.x - 10)
    model.gameObjects.eggnemies.forEach((before, i) => {
      const newPos = res.gameObjects.eggnemies[i]
      expect(newPos.view.x).toBe(before.view.x - 10)
    })
  })

  it("does not move if new x <= world x", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 90 },
          state: { ...initModel.gameObjects.egg.state, speed: -10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 100 }
        }
      }
    }
    const res = moveLeft(model)
    expect(res.gameObjects.world.view.x).toBe(model.gameObjects.world.view.x)
    expect(res.gameObjects.egg.view.x).toBe(model.gameObjects.egg.view.x)
  })

  it("objects move with the same distance as egg speed", () => {
    const speed = -7
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 150 },
          state: { ...initModel.gameObjects.egg.state, speed }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 100 }
        }
      }
    }
    const res = moveLeft(model)
    expect(res.gameObjects.egg.view.x).toBe(model.gameObjects.egg.view.x)
    expect(res.gameObjects.world.view.x).toBe(model.gameObjects.world.view.x + speed)
    expect(res.gameObjects.eggnemies[0].view.x).toBe(model.gameObjects.eggnemies[0].view.x + speed)
  })

  it("has new updated model", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 300 },
          state: { ...initModel.gameObjects.egg.state, speed: -8 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 100 }
        }
      }
    }
    const res = moveLeft(model)
    expect(res).not.toBe(model)
  })

  it("doesnt move if world left === egg newX", () => {
    const alignedX = 100
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: alignedX },
          state: { ...initModel.gameObjects.egg.state, speed: -10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: alignedX }
        }
      }
    }
    const res = moveLeft(model)
    expect(res).toEqual(model)
  })
})