import { startModelCmd } from "cs12242-mvu/src"
import { canvasView } from "cs12242-mvu/src/canvas"
import { initModel } from "./model"
import { view } from "./view"
import { update } from "./update"
 
const root = document.getElementById("app")!
const { config } = initModel
 
startModelCmd(
  root, 
  initModel, 
  update, 
  canvasView(
    config.screenWidth,
    config.screenHeight,
    config.fps,
    config.canvasId,
    view,
  ),
)