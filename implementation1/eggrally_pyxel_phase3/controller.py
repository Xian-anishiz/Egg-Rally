from model import Model
from view import View


class Controller:
    def __init__(self, model: Model, view: View) -> None:
        self._model = model
        self._view = view

    def start(self) -> None:
        model = self._model
        self._view.start(self, self, model.fps)

    def update(self):
        self._model.update(self._view)

    def draw(self):
        self._view.clear_screen()
        self._view.draw_border()
        self._view.move_camera(self._model.egg_hero)

        if not self._model.is_egg_dead:
            self._view.draw_egg_hero(self._model.egg_hero)

        self._view.draw_eggnemies(self._model.all_eggnemies)
        self._view.draw_score_counter(
            self._model.egg_hero, self._model.score_counter)
        self._view.draw_timer(
            self._model.egg_hero, self._model.minutes_passed, self._model.seconds_passed)
        self._view.draw_leaderboard(self._model.leaderboards,self._model.egg_hero)
        

        if self._model.is_boss_dead:
            self._view.draw_victory_screen(self._model.egg_hero)

        if self._model.is_game_over:
            self._view.draw_restart_screen(self._model.egg_hero)

        if self._view.was_key_r_pressed():
            self._model.reset()