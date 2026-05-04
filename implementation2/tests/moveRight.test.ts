import { describe, it, expect } from "vitest"
import { moveRight } from "../update"
import { initModel, Model } from "../model"

describe("moveRight", () => {
  it("moves right with egg speed if possible", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 200, width: 50 },
          state: { ...initModel.gameObjects.egg.state, speed: 10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 100, width: 1000 }
        }
      }
    }

    const res = moveRight(model)
    expect(res.gameObjects.egg.view.x).toBe(model.gameObjects.egg.view.x)
    expect(res.gameObjects.world.view.x).toBe(model.gameObjects.world.view.x - 10)
    model.gameObjects.eggnemies.forEach((before, i) => {
      const after = res.gameObjects.eggnemies[i]
      expect(after.view.x).toBe(before.view.x - 10)
    })
  })

  it("does not move if new y > world y", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 980, width: 50 },
          state: { ...initModel.gameObjects.egg.state, speed: 10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 0, width: 1000 }
        }
      }
    }

    const res = moveRight(model)
    expect(res).toEqual(model)
  })

  it("objects move with the same distance as egg speed", () => {
    const speed = 5
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 300 },
          state: { ...initModel.gameObjects.egg.state, speed }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 100 }
        }
      }
    }

    const res = moveRight(model)
    expect(res.gameObjects.egg.view.x).toBe(model.gameObjects.egg.view.x)
    expect(res.gameObjects.world.view.x).toBe(model.gameObjects.world.view.x - speed)
    expect(res.gameObjects.eggnemies[0].view.x).toBe(model.gameObjects.eggnemies[0].view.x - speed)
  })

  it("has new updated model", () => {
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: 300 },
          state: { ...initModel.gameObjects.egg.state, speed: 8 }
        }
      }
    }

    const res = moveRight(model)
    expect(res).not.toBe(model)
  })

  it("doesnt move if world right === egg newX", () => {
    const eggX = 900
    const eggWidth = 100
    const model: Model = {
      ...initModel,
      gameObjects: {
        ...initModel.gameObjects,
        egg: {
          ...initModel.gameObjects.egg,
          view: { ...initModel.gameObjects.egg.view, x: eggX, width: eggWidth },
          state: { ...initModel.gameObjects.egg.state, speed: 10 }
        },
        world: {
          ...initModel.gameObjects.world,
          view: { ...initModel.gameObjects.world.view, x: 0, width: eggX + eggWidth }
        }
      }
    }

    const res = moveRight(model)
    expect(res).toEqual(model)
  })
})