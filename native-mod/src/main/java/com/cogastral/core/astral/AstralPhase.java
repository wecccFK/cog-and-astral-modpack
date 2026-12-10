package com.cogastral.core.astral;

import net.minecraft.core.Holder;
import net.minecraft.network.chat.Component;
import net.minecraft.world.effect.MobEffect;
import net.minecraft.world.effect.MobEffects;

/**
 * 星象周期：按「第几天」循环四相，每相有实际生效的增益。
 * 服务端事件、客户端 HUD 与星象罗盘右键共用 {@link #current(long)}，
 * 保证三处判定完全一致。
 */
public enum AstralPhase {
    COG_CRESCENT("cog_crescent", MobEffects.DIG_SPEED, 0),
    SKY_QUARTER("sky_quarter", MobEffects.REGENERATION, 0),
    ASTRAL_FULL("astral_full", MobEffects.LUCK, 0),
    DEEP_DARK("deep_dark", MobEffects.DAMAGE_BOOST, 0);

    private static final long DAY_TICKS = 24000L;

    private final String id;
    private final Holder<MobEffect> effect;
    private final int amplifier;

    AstralPhase(String id, Holder<MobEffect> effect, int amplifier) {
        this.id = id;
        this.effect = effect;
        this.amplifier = amplifier;
    }

    public String getId() {
        return id;
    }

    public Holder<MobEffect> getEffect() {
        return effect;
    }

    public int getAmplifier() {
        return amplifier;
    }

    public Component getDisplayName() {
        return Component.translatable("phase.cogastral." + id);
    }

    public Component getEffectDescription() {
        return Component.translatable("phase.cogastral." + id + ".effect");
    }

    public static AstralPhase current(long dayTime) {
        int index = (int) ((dayTime / DAY_TICKS) % values().length);
        return values()[index];
    }
}
