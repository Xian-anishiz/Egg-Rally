import pyxel
from project_types import UpdateHandler, DrawHandler, EggHero, Eggnemy
from collections.abc import Sequence


class View:
    def __init__(self, width: int, height: int, settings: dict[str, dict[str, int]]) -> None:
        self._width = width
        self._height = height
        self._settings = settings

    def start(self, update_handler: UpdateHandler, draw_handler: DrawHandler, fps: int):
        pyxel.init(self._width, self._height, fps=fps)
        pyxel.run(update_handler.update, draw_handler.draw)

    def is_key_l_pressed(self):
        return pyxel.btn(pyxel.KEY_L)

    def was_key_l_pressed(self):
        return pyxel.btnp(pyxel.KEY_L)

    def is_key_w_pressed(self):
        return pyxel.btn(pyxel.KEY_W)

    def is_key_a_pressed(self):
        return pyxel.btn(pyxel.KEY_A)

    def is_key_s_pressed(self):
        return pyxel.btn(pyxel.KEY_S)

    def is_key_d_pressed(self):
        return pyxel.btn(pyxel.KEY_D)

    def is_up_arrow_pressed(self):
        return pyxel.btn(pyxel.KEY_UP)

    def is_right_arrow_pressed(self):
        return pyxel.btn(pyxel.KEY_RIGHT)

    def is_down_arrow_pressed(self):
        return pyxel.btn(pyxel.KEY_DOWN)

    def is_left_arrow_pressed(self):
        return pyxel.btn(pyxel.KEY_LEFT)

    def clear_screen(self):
        pyxel.cls(0)

    def draw_egg_hero(self, egg_hero: EggHero):
        pyxel.rect(egg_hero.x,
                   egg_hero.y,
                   egg_hero.width,
                   egg_hero.height,
                   egg_hero.color)
        pyxel.text(egg_hero.x,
                   egg_hero.bottom + self._settings["hud"]["YHPOffset"],
                   f"{egg_hero.cur_hp} / {egg_hero.max_hp}",
                   self._settings["hud"]["EggHPColor"])

    def draw_eggnemies(self, eggnemies: Sequence[Eggnemy]):
        for eggnemy in eggnemies:
            pyxel.rect(eggnemy.x,
                       eggnemy.y,
                       eggnemy.width,
                       eggnemy.height,
                       eggnemy.color)
