import pyxel
from project_types import BossEggnemy, UpdateHandler, DrawHandler, EggHero, Eggnemy
from collections.abc import Sequence

"""
This assumes that PyxelInputHandler and PyxelOutputHandler are the only 
input and output models therefore no supertype class is defined anymore 
for OCP compliance
"""


class PyxelInputHandler():
    def was_key_1_pressed(self):
        return pyxel.btnp(pyxel.KEY_1)

    def was_key_2_pressed(self):
        return pyxel.btnp(pyxel.KEY_2)

    def was_key_3_pressed(self):
        return pyxel.btnp(pyxel.KEY_3)

    def was_kp_1_pressed(self):
        return pyxel.btnp(pyxel.KEY_KP_1)

    def was_kp_2_pressed(self):
        return pyxel.btnp(pyxel.KEY_KP_2)

    def was_kp_3_pressed(self):
        return pyxel.btnp(pyxel.KEY_KP_3)

    def was_key_r_pressed(self):
        return pyxel.btnp(pyxel.KEY_R)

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


class PyxelOutputHandler():
    def __init__(self, width: int, height: int, display_info: list[dict[str, int]]) -> None:
        self._width = width
        self._height = height
        [self._world_border, 
         self._world, 
         self._hud, 
         self._enhancement_window, 
         self._gameplay] = display_info

    def start(self, update_handler: UpdateHandler, draw_handler: DrawHandler, fps: int):
        pyxel.init(self._width, self._height, fps=fps)
        pyxel.load("pyxel_resource_file.pyxres")
        pyxel.run(update_handler.update, draw_handler.draw)

    def clear_screen(self):
        pyxel.cls(self._world["color"])

    def draw_border(self):
        pyxel.rectb(self._world_border["x"],
                    self._world_border["y"],
                    self._world_border["width"],
                    self._world_border["height"],
                    self._world_border["color"])

    def move_camera(self, egg_hero: EggHero):
        pyxel.camera(egg_hero.mid_x - self._world["XOffset"],
                     egg_hero.mid_y - self._world["YOffset"])

    def draw_score_counter(self, egg_hero: EggHero, score_counter: str):
        pyxel.text(egg_hero.mid_x - self._hud["XScoreCounterOffset"],
                   egg_hero.top - self._hud["YScoreCounterOffset"],
                   score_counter,
                   self._hud["textColor"])

    def draw_timer(self, egg_hero: EggHero, minutes_passed: int, seconds_passed: int):
        pyxel.text(egg_hero.mid_x + self._hud["XTimerOffset"],
                   egg_hero.top - self._hud["YTimerOffset"],
                   f"{minutes_passed:02}:{seconds_passed:02}",
                   self._hud["textColor"])

    def draw_restart_screen(self, egg_hero: EggHero):
        pyxel.text(egg_hero.left - self._hud["XRestartOffset"],
                   egg_hero.bottom + self._hud["YRestartOffset"],
                   "Restart? [R]",
                   self._hud["textColor"])

    def draw_egg_hero(self, egg_hero: EggHero):
        pyxel.blt(egg_hero.x,
                  egg_hero.y,
                  0,
                  0,
                  0,
                  egg_hero.width,
                  egg_hero.height,
                  1)
        pyxel.text(egg_hero.x,
                   egg_hero.bottom + self._hud["YHPOffset"],
                   f"{egg_hero.cur_hp} / {egg_hero.max_hp}",
                   self._hud["eggHPColor"])

    def draw_eggnemies(self, eggnemies: Sequence[Eggnemy]):
        for eggnemy in eggnemies:
            pyxel.blt(eggnemy.x,
                      eggnemy.y,
                      0,
                      16,
                      0,
                      eggnemy.width,
                      eggnemy.height,
                      1)
            pyxel.text(eggnemy.x,
                       eggnemy.bottom + self._hud["YHPOffset"],
                       f"{eggnemy.cur_hp} / {eggnemy.max_hp}",
                       self._hud["eggnemyHPColor"])

    def draw_boss_eggnemies(self, boss_eggnemies: Sequence[BossEggnemy]):
        for boss_eggnemy in boss_eggnemies:
            pyxel.blt(boss_eggnemy.x,
                      boss_eggnemy.y,
                      0,
                      32,
                      0,
                      boss_eggnemy.width,
                      boss_eggnemy.height,
                      1)
            pyxel.text(boss_eggnemy.x,
                       boss_eggnemy.bottom + self._hud["YHPOffset"],
                       f"{boss_eggnemy.cur_hp} / {boss_eggnemy.max_hp}",
                       self._hud["eggnemyHPColor"])

    def draw_leaderboard(self, leaderboards: list[str], egg_hero: EggHero):
        # 'Top'
        pyxel.text(egg_hero.mid_x - self._hud["XLeaderboardOffset"],
                   egg_hero.bottom +
                   self._hud["YLeaderboardOffset"],
                   "Top",
                   self._hud["textColor"])
        # --:-- 20px offset from top and 10 px offset per entry
        for i, entry in enumerate(leaderboards):
            pyxel.text(egg_hero.mid_x - (self._hud["XLeaderboardOffset"] - 20),
                       egg_hero.bottom +
                       (self._hud["YLeaderboardOffset"] + 10*i),
                       f"{i+1}:  {entry}",
                       self._hud["textColor"])

    def draw_egg_hero_stats(self, egg_hero: EggHero):
        # Each stat y offset 10 px
        pyxel.text(egg_hero.mid_x + (self._hud["XLoadStatOffset"]),
                   egg_hero.bottom +
                   (self._hud["YLoadStatOffset"]),
                   f"Atk  {egg_hero.attack}",
                   self._hud["textColor"])
        pyxel.text(egg_hero.mid_x + (self._hud["XLoadStatOffset"]),
                   egg_hero.bottom +
                   (self._hud["YLoadStatOffset"] + 10),
                   f"Spd  {egg_hero.speed}",
                   self._hud["textColor"])
        pyxel.text(egg_hero.mid_x + (self._hud["XLoadStatOffset"]),
                   egg_hero.bottom +
                   (self._hud["YLoadStatOffset"] + 20),
                   f"Exp  {egg_hero.eggxperience}",
                   self._hud["textColor"])

    def draw_enhancement_window(self, egg_hero: EggHero):
        pyxel.rectb(egg_hero.mid_x - self._enhancement_window["XOffset"],
                    egg_hero.mid_y - self._enhancement_window["YOffset"],
                    self._enhancement_window["width"],
                    self._enhancement_window["height"],
                    self._enhancement_window["rectColor"])
        pyxel.rectb(egg_hero.mid_x - self._enhancement_window["XOffset"],
                    egg_hero.mid_y - self._enhancement_window["YOffset"],
                    self._enhancement_window["width"],
                    self._enhancement_window["height"],
                    self._enhancement_window["borderColor"])
        pyxel.text(egg_hero.mid_x - self._enhancement_window["XOffset"] + self._enhancement_window["XTextOffset"],
                   egg_hero.mid_y - self._enhancement_window["YOffset"] +
                   (self._enhancement_window["YTextOffset"]*1),
                   f"[1] Increase max HP by {self._gameplay["HPEnhancement"]}.",
                   self._enhancement_window["textColor"])
        pyxel.text(egg_hero.mid_x - self._enhancement_window["XOffset"] + self._enhancement_window["XTextOffset"],
                   egg_hero.mid_y - self._enhancement_window["YOffset"] +
                   (self._enhancement_window["YTextOffset"]*2),
                   f"[2] Increase attack by {self._gameplay["atkEnhancement"]}.",
                   self._enhancement_window["textColor"])
        pyxel.text(egg_hero.mid_x - self._enhancement_window["XOffset"] + self._enhancement_window["XTextOffset"],
                   egg_hero.mid_y - self._enhancement_window["YOffset"] +
                   (self._enhancement_window["YTextOffset"]*3),
                   f"[3] Increase speed by {self._gameplay["spdEnhancement"]}.",
                   self._enhancement_window["textColor"])

    def play_level_up_sfx(self):
        pyxel.playm(0)

    def play_defeated_boss_eggnemy_sfx(self):
        pyxel.playm(1)

    def play_game_over_sfx(self):
        pyxel.playm(2)

    def stop_play_game_over_sfx(self):
        pyxel.stop(2)
        pyxel.stop(3)