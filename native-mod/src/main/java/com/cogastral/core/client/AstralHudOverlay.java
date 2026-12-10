package com.cogastral.core.client;

import com.cogastral.core.CogAstralCoreMod;
import com.cogastral.core.astral.AstralPhase;
import com.cogastral.core.registry.ModItems;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.neoforged.neoforge.client.event.RegisterGuiLayersEvent;
import net.neoforged.neoforge.client.gui.VanillaGuiLayers;

public class AstralHudOverlay {
    public static final ResourceLocation HUD_ID =
            ResourceLocation.fromNamespaceAndPath(CogAstralCoreMod.MOD_ID, "astral_hud");

    public static void registerGuiLayers(RegisterGuiLayersEvent event) {
        event.registerAbove(VanillaGuiLayers.HOTBAR, HUD_ID, (guiGraphics, deltaTracker) -> {
            Minecraft mc = Minecraft.getInstance();
            if (mc.player == null || mc.level == null || mc.options.hideGui) return;
            boolean holding = mc.player.getMainHandItem().is(ModItems.ASTRAL_ASTROLABE.get())
                    || mc.player.getOffhandItem().is(ModItems.ASTRAL_ASTROLABE.get());
            if (!holding) return;

            renderPhaseBadge(guiGraphics, mc);
        });
    }

    private static void renderPhaseBadge(GuiGraphics graphics, Minecraft mc) {
        AstralPhase phase = AstralPhase.current(mc.level.getDayTime());
        Component label = phase.getDisplayName();
        int width = mc.font.width(label);
        int x = mc.getWindow().getGuiScaledWidth() - width - 12;
        graphics.fill(x - 6, 8, x + width + 6, 22, 0x99111827);
        graphics.drawString(mc.font, label, x, 11, 0xFBBF24, true);
    }
}
