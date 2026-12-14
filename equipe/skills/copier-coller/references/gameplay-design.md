# Gameplay design — convert the brief into working rules

Use this guide when the user describes mechanics in ordinary language, supplies only a rough idea, or gives screenshots that show only part of the game.

## 1. Define the game loop

Write the main loop in one sentence:

**Player action → game response → feedback/reward or consequence → next decision.**

Identify only what the brief requires:
- player role, abilities, and controls;
- objective and how progress is measured;
- obstacles, enemies, puzzles, or constraints;
- resources, score, collectibles, and progression;
- win, loss, timeout, and restart conditions;
- what changes between levels or attempts, if applicable.

Do not add crafting, skill trees, shops, online accounts, multiplayer, or other large systems unless requested or essential to the stated concept.

## 2. Turn vague words into observable behaviour

| User wording | Define before or during implementation |
|---|---|
| "The character is fast" | Movement speed, acceleration, deceleration, and whether these can be tuned. |
| "Make it challenging" | A fair increase in obstacle density, puzzle complexity, opponent behaviour, or time pressure. |
| "The player can interact" | Activation range, input, preconditions, state change, success feedback, and failure feedback. |
| "Add levels" | Level structure, unlock condition, transition, and progress persistence. |
| "Make it like the screenshot" | Reproduce visible composition and controls; do not infer hidden rules from pixels. |

When values are missing, choose conservative defaults, keep important tuning values together, and state key assumptions briefly.

## 3. Specify controls

For each control define:
- key, pointer, touch, or controller input;
- the state/context where it is accepted;
- the resulting game-state change;
- visual/audio feedback;
- behaviour if repeated, unavailable, or interrupted.

Prevent controls from firing twice unintentionally. Handle held keys, key-up events, focus loss, and pause state. Add remapping/settings only when requested or proportionate to the project.

## 4. Model game states explicitly

Use a simple state machine when modes differ. Typical states:
- loading/boot;
- title/menu;
- playing;
- paused;
- dialogue/tutorial;
- level transition;
- victory/completion;
- defeat/game over.

Define valid transitions. Restart must restore the full initial state, including timers, score, player/enemy positions, collected items, temporary effects, input latches, and level-specific state.

## 5. Implement mechanics as testable rules

For each important mechanic define:
1. preconditions;
2. input or world trigger;
3. state update;
4. player feedback;
5. edge cases;
6. at least one test scenario.

Examples:
- **Collision:** define hitboxes separately from decorative sprite dimensions where needed.
- **Collectible:** collect once only; update the actual inventory or score.
- **Enemy:** define detection, movement, attack conditions, collision response, and recovery.
- **Puzzle:** validate the rule model independently from the visual interface where practical.
- **Timer:** use elapsed simulation time; pause must stop the timer and resume must not create a jump.
- **Save:** version stored data and handle missing, malformed, or outdated save files gracefully.

## 6. Difficulty and fairness

Difficulty should come from understandable rules. Give the player readable feedback and a fair chance to learn. Avoid unavoidable damage, invisible rules, or inconsistent controls. Offer difficulty settings only when requested or appropriate for the game's scope.

## 7. Acceptance-test template

For each core mechanic, describe at least one concrete scenario:

- **Given** a known initial game state,
- **When** the player performs a named action,
- **Then** the expected state change and feedback occur.

Add a negative/edge case for important mechanics. Example: a collectible already recorded as collected must not increase the score again when the player revisits it.

## 8. Do not invent intent

Implement the requested genre and mechanics first. Keep optional ideas separate from required work. If the prompt is incomplete but actionable, state reasonable assumptions and continue instead of returning a long questionnaire.
