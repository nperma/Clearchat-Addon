export const CONFIG = {
  /** Clears the chat of the player who runs it. */
  CLEAR_COMMAND: "nperma:clearchat",

  /** Toggles automatic clearing on join for the player who runs it. */
  AUTO_COMMAND: "nperma:autoclear",

  /** Function in BP/functions that floods the chat of the nearest player. */
  FUNCTION: "nperma-clearchat",

  /** Dynamic property that stores each player's auto clear choice. */
  AUTO_PROPERTY: "nperma:autoclear",

  /** Cooldown of the clear command. 20 ticks = 1 second. */
  COOLDOWN_TICKS: 60,

  /** Delay between joining and the automatic clear. */
  JOIN_DELAY_TICKS: 60,

  /** Confirmation sound. Set to "" to disable. */
  SOUND_ID: "random.orb",
};
