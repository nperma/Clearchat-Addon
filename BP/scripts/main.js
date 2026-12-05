import { CommandPermissionLevel, CustomCommandStatus, Player, system, world } from "@minecraft/server";
import { CONFIG } from "./config.js";

/** Player ID -> tick at which the cooldown ends. */
const cooldowns = new Map();

/** Shared by the command and auto clear. The confirmation uses the action bar, so the chat stays empty. */
function clearChat(player) {
  if (!player.isValid) return;

  player.runCommand(`function ${CONFIG.FUNCTION}`);
  player.onScreenDisplay.setActionBar({ translate: "clearchat.success" });
  if (CONFIG.SOUND_ID) player.playSound(CONFIG.SOUND_ID);
}

// Commands have no parameters on purpose: each one only affects the player who runs it.
// Callbacks run in restricted-execution mode, so world changes go through system.run.
system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerCommand(
    {
      name: CONFIG.CLEAR_COMMAND,
      description: "Clear your own chat",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.initiator ?? origin.sourceEntity;
      if (!(player instanceof Player)) return { status: CustomCommandStatus.Failure, message: "Players only." };

      const ticksLeft = (cooldowns.get(player.id) ?? 0) - system.currentTick;
      if (ticksLeft > 0) {
        const message = { translate: "clearchat.cooldown", with: [`${Math.ceil(ticksLeft / 20)}`] };
        system.run(() => player.onScreenDisplay.setActionBar(message));
        return { status: CustomCommandStatus.Failure };
      }

      cooldowns.set(player.id, system.currentTick + CONFIG.COOLDOWN_TICKS);
      system.run(() => clearChat(player));
      return { status: CustomCommandStatus.Success };
    },
  );

  customCommandRegistry.registerCommand(
    {
      name: CONFIG.AUTO_COMMAND,
      description: "Toggle clearing your chat when you join",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.initiator ?? origin.sourceEntity;
      if (!(player instanceof Player)) return { status: CustomCommandStatus.Failure, message: "Players only." };

      system.run(() => {
        const enabled = !player.getDynamicProperty(CONFIG.AUTO_PROPERTY);
        player.setDynamicProperty(CONFIG.AUTO_PROPERTY, enabled);
        player.onScreenDisplay.setActionBar({ translate: enabled ? "clearchat.auto.on" : "clearchat.auto.off" });
      });
      return { status: CustomCommandStatus.Success };
    },
  );
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn && player.getDynamicProperty(CONFIG.AUTO_PROPERTY)) {
    system.runTimeout(() => clearChat(player), CONFIG.JOIN_DELAY_TICKS);
  }
});

world.afterEvents.playerLeave.subscribe(({ playerId }) => cooldowns.delete(playerId));
