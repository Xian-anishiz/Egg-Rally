import * as Canvas from "cs12242-mvu/src/canvas"
import { Array, HashMap, pipe } from "effect"
import { Model, ShapeUtils } from './model';
 
const InvisibleObject = Canvas.SolidCircle.make({
  x: 0,
  y: 0,
  radius: 0,
  color: "black",
})

const prerenderImgs = (
  hiddenX: number,
  hiddenY: number,
  imgs: readonly string[],
) => 
  Array.map(imgs, (img) => 
      Canvas.CanvasImage.make({
        x: hiddenX,
        y: hiddenY,
        src: img,
      })
  )

const viewLvlUpPrompt = (
  screenWidth: number,
  screenHeight: number,
  width: number,
  height: number,
  bgColor: string,
  lineColor: string,
  lineWidth: number,
  offset: number,
  lineSpacing: number,
  fontColor: string,
  fontSize: number,
  HPIncPerLvl: number,
  atkIncPerLvl: number,
  spdIncPerLvl: number,
) => {
  const leftCenterX = (screenWidth / 2) - (width / 2)
  const topCenterY = (screenHeight / 2)  - (height / 2)
  return [
    Canvas.SolidRectangle.make({
      x: leftCenterX,
      y: topCenterY,
      width: width,
      height: height,
      color: bgColor,
    }),
    Canvas.OutlinedRectangle.make({
      x: leftCenterX,
      y: topCenterY,
      width: width,
      height: height,
      color: lineColor,
      lineWidth: lineWidth,
    }),
    Canvas.Text.make({
      x: leftCenterX + offset,
      y: topCenterY + offset, 
      text: "You leveled up!",
      color: fontColor,
      fontSize: fontSize,
      textAlign: "left"
    }),
    Canvas.Text.make({
      x: leftCenterX + offset,
      y: topCenterY + offset + (lineSpacing), 
      text: "Please select an egghancement.",
      color: fontColor,
      fontSize: fontSize,
      textAlign: "left"
    }),
    Canvas.Text.make({
      x: leftCenterX + offset,
      y: topCenterY + offset + (lineSpacing * 2), 
      text: `[1] Increase HP by ${HPIncPerLvl}.`,
      color: fontColor,
      fontSize: fontSize,
      textAlign: "left"
    }),
    Canvas.Text.make({
      x: leftCenterX + offset,
      y: topCenterY + offset + (lineSpacing * 3), 
      text: `[2] Increase attack by ${atkIncPerLvl}.`,
      color: fontColor,
      fontSize: fontSize,
      textAlign: "left"
    }),
    Canvas.Text.make({
      x: leftCenterX + offset,
      y: topCenterY + offset + (lineSpacing * 4), 
      text: `[3] Increase speed by ${spdIncPerLvl}.`,
      color: fontColor,
      fontSize: fontSize,
      textAlign: "left"
    }),
  ]
}



export const view = (model: Model) =>
  pipe(
    model,
    ({ config, gameObjects, gameState, gameSettings, HUDSettings }) => [
      
      // outside border bg
      Canvas.Clear.make({
        color: gameObjects.world.bgColor
      }),

      // prerender imgs
      ...prerenderImgs(
        config.screenWidth,
        config.screenHeight,
        [
          ...HashMap.unsafeGet(
            gameState.eggnemyTemplates, "NormalEggnemy"
          ).settings.imgs,
          ...HashMap.unsafeGet(
            gameState.eggnemyTemplates, "BossEggnemy"
          ).settings.imgs,
        ]
      ),

      // world bg
      Canvas.CanvasImage.make({
        x: gameObjects.world.view.x,
        y: gameObjects.world.view.y,
        src: gameObjects.world.bgImg,
      }),
      
      // Makes Egg range visible
      // Canvas.SolidCircle.make({
      // 	x: RectUtils.centerX(egg.view),
      // 	y: RectUtils.centerY(egg.view),
      // 	radius: egg.range,
      // 	color: "white",
      // }),
      
      // eggnemies 
      ...pipe(
        Array.map(model.gameObjects.eggnemies, (eggnemy) => [
          Canvas.CanvasImage.make({
            x: eggnemy.view.x,
            y: eggnemy.view.y,
            src: eggnemy.view.img,
          }),
          Canvas.Text.make({
            x: ShapeUtils.centerX(eggnemy.view),
             y: eggnemy.view.y 
              + eggnemy.view.height 
             + HUDSettings.HPOffset,
            text: `${eggnemy.state.currentHP}/${eggnemy.state.maxHP}`,
            color: HUDSettings.eggnemyHPColor,
            fontSize: HUDSettings.eggnemyHPFontSize,
            textAlign: "center"
          }),
        ]),
        Array.flatten
      ),

      // egg
      gameObjects.egg.state.isDead ? InvisibleObject :
      Canvas.CanvasImage.make({
        x: gameObjects.egg.view.x,
        y: gameObjects.egg.view.y,
        src: gameObjects.egg.view.img,
      }),

      // egg hp
      gameObjects.egg.state.isDead ? InvisibleObject :
      Canvas.Text.make({
        x: ShapeUtils.centerX(gameObjects.egg.view),
        y: gameObjects.egg.view.y 
         + gameObjects.egg.view.height 
         + HUDSettings.HPOffset,
        text: `${gameObjects.egg.state.currentHP}/${gameObjects.egg.state.maxHP}`,
        color: HUDSettings.eggHPColor,
        fontSize: HUDSettings.eggHPFontSize,
        textAlign: "center"
      }),

      // world borders
      Canvas.OutlinedRectangle.make({
        ...gameObjects.world.view
      }), 

      // egg stats
      Canvas.Text.make({
        x: config.screenWidth - HUDSettings.HUDOffset * 3,
        y: config.screenWidth - (HUDSettings.HUDLineSpacing * 3),
        text: `Atk ${gameObjects.egg.state.attack}`,
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "left"
      }),
      Canvas.Text.make({
        x: config.screenWidth - HUDSettings.HUDOffset * 3,
        y: config.screenWidth - (HUDSettings.HUDLineSpacing * 2),
        text: `Spd ${gameObjects.egg.state.speed}`,
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "left"
      }),Canvas.Text.make({
        x: config.screenWidth - HUDSettings.HUDOffset * 3,
        y: config.screenWidth - (HUDSettings.HUDLineSpacing * 1),
        text: `Exp ${gameState.exp}`,
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "left"
      }),

      // total enemies defeated counter
      Canvas.Text.make({
        x: HUDSettings.HUDOffset,
        y: HUDSettings.HUDOffset,
        text: `${gameState.totalDefeated}`,
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "left"
      }),

      // time
      Canvas.Text.make({
        x: config.screenWidth - HUDSettings.HUDOffset,
        y: HUDSettings.HUDOffset,
        text: gameState.time,
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "right"
      }),

      // leaderboard
      Canvas.Text.make({
        x: HUDSettings.HUDOffset,
        y: config.screenWidth - (HUDSettings.HUDLineSpacing * 3),
        text: gameState.leaderboardEntries[0],
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "left"
      }),
      Canvas.Text.make({
        x: HUDSettings.HUDOffset,
        y: config.screenWidth - (HUDSettings.HUDLineSpacing * 2),
        text: gameState.leaderboardEntries[1],
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "left"
      }),
      Canvas.Text.make({
        x: HUDSettings.HUDOffset,
        y: config.screenWidth - (HUDSettings.HUDLineSpacing * 1),
        text: gameState.leaderboardEntries[2],
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "left"
      }),

      // level-up prompt
      ...(
        model.gameState.exp / model.gameSettings.expPerLevel 
        >= model.gameState.level 
        ? viewLvlUpPrompt(
          config.screenWidth,
          config.screenHeight,
          HUDSettings.lvlUpPromptWidth,
          HUDSettings.lvlUpPromptHeight,
          HUDSettings.lvlUpPromptBGColor,
          HUDSettings.lvlUpPromptLineColor,
          HUDSettings.lvlUpPromptLineWidth,
          HUDSettings.HUDOffset,
          HUDSettings.HUDLineSpacing,
          HUDSettings.HUDColor,
          HUDSettings.HUDFontSize,
          gameObjects.egg.settings.HPIncPerLevel,
          gameObjects.egg.settings.atkIncPerLevel,
          gameObjects.egg.settings.spdIncPerLevel,
        ) : [InvisibleObject]
      ),

      // defeat message
      gameObjects.egg.state.isDead ? Canvas.Text.make({
        x: config.screenWidth / 2,
        y: config.screenWidth - HUDSettings.HUDOffset,
        text: "Good run!",
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.gameOverFontSize,
        textAlign: "center"
      }) : InvisibleObject,

      // restart prompt
      gameObjects.egg.state.isDead ? Canvas.Text.make({
        x: config.screenWidth / 2,
        y: HUDSettings.HUDOffset,
        text: "Press R to restart.",
        color: HUDSettings.HUDColor,
        fontSize: HUDSettings.HUDFontSize,
        textAlign: "center"
      }) : InvisibleObject,
    ]
  )

