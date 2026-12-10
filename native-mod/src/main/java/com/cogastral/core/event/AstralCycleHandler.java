package com.cogastral.core.event;

import com.cogastral.core.astral.AstralPhase;
import com.cogastral.core.registry.ModItems;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.neoforge.event.tick.PlayerTickEvent;

public class AstralCycleHandler {
    private static final int CHECK_INTERVAL = 100;
    private static final int EFFECT_DURATION = 140;

    @SubscribeEvent
    public void onPlayerTick(PlayerTickEvent.Post event) {
        Player player = event.getEntity();
        if (player.level().isClientSide()) return;
        if (player.tickCount % CHECK_INTERVAL != 0) return;
        if (!hasAstrolabe(player)) return;

        // 与客户端 HUD、星象罗盘共用同一套相位判定
        AstralPhase phase = AstralPhase.current(player.level().getDayTime());
        player.addEffect(new MobEffectInstance(
                phase.getEffect(), EFFECT_DURATION, phase.getAmplifier(), true, false, true));
    }

    private static boolean hasAstrolabe(Player player) {
        for (ItemStack stack : player.getInventory().items) {
            if (stack.is(ModItems.ASTRAL_ASTROLABE.get())) return true;
        }
        return player.getOffhandItem().is(ModItems.ASTRAL_ASTROLABE.get());
    }
}
