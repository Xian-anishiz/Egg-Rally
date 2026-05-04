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

    def was_key_r_pressed(self):
        return pyxel.btn(pyxel.KEY_R)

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

    def draw_border(self):
        pyxel.rectb(self._settings["border"]["x"],
                    self._settings["border"]["y"],
                    self._settings["border"]["width"],
                    self._settings["border"]["height"],
                    self._settings["border"]["color"])

    def move_camera(self, egg_hero: EggHero):
        pyxel.camera(egg_hero.mid_x - self._settings["world"]["XOffset"],
                     egg_hero.mid_y - self._settings["world"]["YOffset"])

    def draw_score_counter(self, egg_hero: EggHero, score_counter: str):
        pyxel.text(egg_hero.mid_x - self._settings["hud"]["XScoreCounterOffset"],
                   egg_hero.top - self._settings["hud"]["YScoreCounterOffset"],
                   score_counter,
                   self._settings["hud"]["TextColor"])

    def draw_timer(self, egg_hero: EggHero, minutes_passed: int, seconds_passed: int):
        pyxel.text(egg_hero.mid_x + self._settings["hud"]["XTimerOffset"],
                   egg_hero.mid_y - self._settings["hud"]["YTimerOffset"],
                   f"{minutes_passed:02}:{seconds_passed:02}",
                   self._settings["hud"]["TextColor"])

    def draw_victory_screen(self, egg_hero: EggHero):
        pyxel.text(egg_hero.left - self._settings["hud"]["XVictoryOffset"],
                   egg_hero.top - self._settings["hud"]["YVictoryOffset"],
                   "You Win!",
                   self._settings["hud"]["TextColor"])
        
    def draw_restart_screen(self, egg_hero: EggHero):
        pyxel.text(egg_hero.left - self._settings["hud"]["XRestartOffset"],
                   egg_hero.top + self._settings["hud"]["YRestartOffset"],
                   "Restart? [R]",
                   self._settings["hud"]["TextColor"])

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
            pyxel.text(eggnemy.x,
                       eggnemy.bottom + self._settings["hud"]["YHPOffset"],
                       f"{eggnemy.cur_hp} / {eggnemy.max_hp}",
                       self._settings["hud"]["EggnemyHPColor"])

    def draw_leaderboard(self, leaderboards: list[str], egg_hero:EggHero):
        # 'Top'
        pyxel.text(egg_hero.mid_x - self._settings["hud"]["XLeaderboardOffset"],
                   egg_hero.bottom + self._settings["hud"]["YLeaderboardOffset"],
                   "Top",
                   self._settings["hud"]["TextColor"])
        # # --:-- 10px offset from top and 10 px offset per entry
        for i, entry in enumerate(leaderboards):
            pyxel.text(egg_hero.mid_x - (self._settings["hud"]["XLeaderboardOffset"] - 20),
                   egg_hero.bottom + (self._settings["hud"]["YLeaderboardOffset"] + 10*i),
                   f"{i+1}:  {entry}",
                   self._settings["hud"]["TextColor"])