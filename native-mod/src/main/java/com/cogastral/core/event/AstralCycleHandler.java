package com.cogastral.core.event;

import com.cogastral.core.registry.ModItems;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.player.Player;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.neoforge.event.tick.PlayerTickEvent;

public class AstralCycleHandler {
    @SubscribeEvent
    public void onPlayerTick(PlayerTickEvent.Post event) {
        Player player = event.getEntity();
        if (player.level().isClientSide()) return;
        if (player.tickCount % 100 != 0) return;

        boolean hasAstrolabe = player.getInventory().contains(
                ModItems.ASTRAL_ASTROLABE.get().getDefaultInstance());
        if (!hasAstrolabe) return;

        long timeOfDay = player.level().getDayTime() % 24000L;
        if (timeOfDay >= 13000L && timeOfDay <= 23000L) {
            player.addEffect(new MobEffectInstance(MobEffects.MOVEMENT_SPEED, 140, 0, true, false));
        }
    }
}
