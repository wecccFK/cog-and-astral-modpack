package com.cogastral.core.client;

import com.cogastral.core.CogAstralCoreMod;
import com.cogastral.core.registry.ModItems;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.resources.ResourceLocation;
import net.neoforged.neoforge.client.event.RegisterGuiLayersEvent;
import net.neoforged.neoforge.client.gui.VanillaGuiLayers;

public class AstralHudOverlay {
    public static final ResourceLocation HUD_ID =
            ResourceLocation.fromNamespaceAndPath(CogAstralCoreMod.MOD_ID, "astral_hud");

    public static void registerGuiLayers(RegisterGuiLayersEvent event) {
        event.registerAbove(VanillaGuiLayers.HOTBAR, HUD_ID, (guiGraphics, deltaTracker) -> {
            Minecraft mc = Minecraft.getInstance();
            if (mc.player == null || mc.options.hideGui) return;
            boolean holding = mc.player.getMainHandItem().is(ModItems.ASTRAL_ASTROLABE.get())
                    || mc.player.getOffhandItem().is(ModItems.ASTRAL_ASTROLABE.get());
            if (!holding) return;

            renderPhaseBadge(guiGraphics, mc);
        });
    }

    private static void renderPhaseBadge(GuiGraphics graphics, Minecraft mc) {
        long day = mc.level != null ? (mc.level.getDayTime() / 24000L) % 4 : 0;
        String label = switch ((int) day) {
            case 0 -> "星象：齿轮新月";
            case 1 -> "星象：苍穹弦月";
            case 2 -> "星象：星穹满月";
            default -> "星象：深空晦夜";
        };
        int x = mc.getWindow().getGuiScaledWidth() - mc.font.width(label) - 12;
        graphics.fill(x - 6, 8, x + mc.font.width(label) + 6, 22, 0x99111827);
        graphics.drawString(mc.font, label, x, 11, 0xFBBF24, true);
    }
}
