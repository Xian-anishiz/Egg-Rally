from model import Model
from view import View
from controller import Controller
import json


def main() -> None:
    with open("settings.json", "r") as f:
        settings = json.load(f)

    FPS = settings["general"]["fps"]
    SCREEN_WIDTH = settings["general"]["screenWidth"]
    SCREEN_HEIGHT = settings["general"]["screenHeight"]
    WORLD_WIDTH = settings["world"]["width"]
    WORLD_HEIGHT = settings["world"]["height"]

    model = Model(WORLD_WIDTH, WORLD_HEIGHT, FPS, settings)
    view = View(SCREEN_WIDTH, SCREEN_HEIGHT, settings)
    controller = Controller(model, view)

    controller.start()


if __name__ == '__main__':
    main()
