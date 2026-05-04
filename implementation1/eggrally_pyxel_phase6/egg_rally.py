from model import Model
from view import PyxelOutputHandler, PyxelInputHandler
from controller import Controller
import json


def main() -> None:
    with open("settings.json", "r") as f:
        settings = json.load(f)

    # Extract Information
    FPS = settings["general"]["fps"]
    SCREEN_WIDTH = settings["general"]["screenWidth"]
    SCREEN_HEIGHT = settings["general"]["screenHeight"]
    WORLD_WIDTH = settings["world"]["width"]
    WORLD_HEIGHT = settings["world"]["height"]
    BORDER_X = settings["border"]["x"] + 1
    BORDER_Y = settings["border"]["y"] + 1

    # Egg Hero attrs
    egg_hero_init_attrs: dict[str, int] = {
            "width": settings["egg"]["width"],
            "height": settings["egg"]["height"],
            "cur_hp": settings["egg"]["maxHP"],
            "max_hp": settings["egg"]["maxHP"],
            "color": settings["egg"]["color"],
            "speed": settings["egg"]["speed"],
            "attack": settings["egg"]["attack"],
            "range": settings["egg"]["range"],
            "invinsibilityTime": 0,
            "eggxperience": 0
        }
    
    # Eggnemy attrs
    eggnemy_init_attrs: dict[str, int] = {
            "width": settings["eggnemy"]["width"],
            "height": settings["eggnemy"]["height"],
            "cur_hp": settings["eggnemy"]["maxHP"],
            "max_hp": settings["eggnemy"]["maxHP"],
            "color": settings["eggnemy"]["color"],
            "speed": settings["eggnemy"]["speed"],
            "attack": settings["eggnemy"]["attack"],
        }

    # Boss eggnemy attrs
    boss_eggnemy_init_attrs: dict[str, int] = {
            "width": settings["boss"]["width"],
            "height": settings["boss"]["height"],
            "cur_hp": settings["boss"]["maxHP"],
            "max_hp": settings["boss"]["maxHP"],
            "color": settings["boss"]["color"],
            "speed": settings["boss"]["speed"],
            "attack": settings["boss"]["attack"],
        }
    
    # Gameplay Variables
    gameplay: dict[str, int] = {
            "HPEnhancement": settings["gameplay"]["HPEnhancement"],
		    "spdEnhancement": settings["gameplay"]["spdEnhancement"],
		    "atkEnhancement": settings["gameplay"]["atkEnhancement"],
            "lvlUpTrigger": settings["gameplay"]["levelUpTrigger"],
            "safeSpawnRadius": settings["gameplay"]["safeSpawnRadius"],
            "bossEggnemyTrigger": settings["gameplay"]["trigger"],
            "initialEggnemyNumber": settings["gameplay"]["initialEnemyNumber"],
            "maxEggnemyNumber": settings["gameplay"]["maxEnemyNumber"],
            "eggnemySpawnChance": settings["gameplay"]["eggnemySpawnChance"],
            "HPIncreaseScale": settings["gameplay"]["HPIncreaseScale"],
            "atkIncreaseScale": settings["gameplay"]["atkIncreaseScale"],
            "spdIncreaseScale": settings["gameplay"]["spdIncreaseScale"],
        }

    # View Variables
    world_border: dict[str, int] = {
        "x": settings["border"]["x"],
        "y": settings["border"]["y"],
        "width": settings["border"]["width"],
        "height": settings["border"]["height"],
        "color": settings["border"]["color"]
    }
    world: dict[str, int] = {
        "XOffset": settings["world"]["XOffset"],
        "YOffset": settings["world"]["YOffset"],
        "color": settings["world"]["color"],
    }
    hud: dict[str, int] = {
        "XHPOffset": settings["hud"]["XHPOffset"],
		"YHPOffset": settings["hud"]["YHPOffset"],
		"XVictoryOffset": settings["hud"]["XVictoryOffset"],
		"YVictoryOffset": settings["hud"]["YVictoryOffset"],
		"XScoreCounterOffset": settings["hud"]["XScoreCounterOffset"],
		"YScoreCounterOffset": settings["hud"]["YScoreCounterOffset"],
		"XRestartOffset": settings["hud"]["XRestartOffset"],
		"YRestartOffset": settings["hud"]["YRestartOffset"],
		"XTimerOffset": settings["hud"]["XTimerOffset"],
		"YTimerOffset": settings["hud"]["YTimerOffset"],
		"XLeaderboardOffset": settings["hud"]["XLeaderboardOffset"],
		"YLeaderboardOffset": settings["hud"]["YLeaderboardOffset"],
		"XLoadStatOffset": settings["hud"]["XLoadStatOffset"],
		"YLoadStatOffset": settings["hud"]["YLoadStatOffset"],
		"textColor": settings["hud"]["textColor"],
		"eggHPColor": settings["hud"]["eggHPColor"],
		"eggnemyHPColor": settings["hud"]["eggnemyHPColor"],
    }
    enhancement_window: dict[str, int] = {
		"XOffset": settings["enhancementWindow"]["XOffset"],
		"YOffset": settings["enhancementWindow"]["YOffset"],
		"XTextOffset": settings["enhancementWindow"]["XTextOffset"],
		"YTextOffset": settings["enhancementWindow"]["YTextOffset"],
		"textColor": settings["enhancementWindow"]["textColor"],
		"width": settings["enhancementWindow"]["width"],
		"height": settings["enhancementWindow"]["height"],
		"rectColor": settings["enhancementWindow"]["rectColor"],
		"borderColor": settings["enhancementWindow"]["borderColor"],
	}

    game_info: list[dict[str, int]] = [
        egg_hero_init_attrs,
        eggnemy_init_attrs,
        boss_eggnemy_init_attrs,
        gameplay
    ]

    display_info: list[dict[str, int]] = [
        world_border,
        world,
        hud,
        enhancement_window,
        gameplay
    ]

    world_info: list[int] = [
        WORLD_WIDTH,
        WORLD_HEIGHT,
        FPS,
        BORDER_X,
        BORDER_Y
    ]

    view_input_handler = PyxelInputHandler()
    view_output_handler = PyxelOutputHandler(SCREEN_WIDTH, SCREEN_HEIGHT, display_info)
    model = Model(world_info, game_info, view_input_handler)

    controller = Controller(model, view_output_handler, view_input_handler)

    controller.start()


if __name__ == '__main__':
    main()
