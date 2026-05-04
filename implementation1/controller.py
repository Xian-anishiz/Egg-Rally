from model import Model
from view import PyxelOutputHandler, PyxelInputHandler


class Controller:
    def __init__(self, model: Model, view_output: PyxelOutputHandler, view_input: PyxelInputHandler) -> None:
        self._model = model
        self._view_output = view_output
        self._view_input = view_input

    def start(self) -> None:
        model = self._model
        self._view_output.start(self, self, model.fps)

    def update(self):
        self._model.update()

    def draw(self):
        self._view_output.clear_screen()
        self._view_output.draw_border()
        self._view_output.move_camera(self._model.egg_hero)

        if not self._model.is_egg_dead:
            self._view_output.draw_egg_hero(self._model.egg_hero)
            self._view_output.stop_play_game_over_sfx()

        self._view_output.draw_eggnemies(self._model.eggnemies)
        self._view_output.draw_boss_eggnemies(self._model.boss_eggnemies)
        self._view_output.draw_score_counter(self._model.egg_hero, 
                                      self._model.score_counter)
        self._view_output.draw_timer(self._model.egg_hero, 
                              self._model.minutes_passed, 
                              self._model.seconds_passed)
        self._view_output.draw_egg_hero_stats(self._model.egg_hero)
        self._view_output.draw_leaderboard(self._model.leaderboards,
                                           self._model.egg_hero)

        if self._model.has_game_ended != self._model.is_game_over:
            self._view_output.play_game_over_sfx()
        
        if self._model.is_game_over:
            self._view_output.draw_restart_screen(self._model.egg_hero)

        if self._model.has_leveled_up:
            self._view_output.play_level_up_sfx()

        if self._model.is_new_boss_killed:
            self._view_output.play_defeated_boss_eggnemy_sfx()

        if self._model.is_paused:
            self._view_output.draw_enhancement_window(self._model.egg_hero)
    
        if self._view_input.was_key_r_pressed() and self._model.is_game_over:
            self._model.reset()