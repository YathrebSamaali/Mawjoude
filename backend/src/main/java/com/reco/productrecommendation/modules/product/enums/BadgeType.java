package com.reco.productrecommendation.modules.product.enums;

public enum BadgeType {
    NOUVEAU("Nouveau", "#2196F3"),
    POPULAIRE("Populaire", "#F59E0B"),
    MEILLEURE_VENTE("Meilleure vente", "#2EAD62"),
    EDITION_LIMITEE("Edition limitee", "#00897B"),
    EXCLUSIVITE("Exclusivité", "#1A2B4C"),
    NOUVELLE_COLLECTION("Nouvelle collection", "#7C3AED"),
    PROMOTION("Promotion / Remise", "#E53935"),
    NONE("Aucun", "#64748B");

    private final String displayName;
    private final String colorHex;

    BadgeType(String displayName, String colorHex) {
        this.displayName = displayName;
        this.colorHex = colorHex;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getColorHex() {
        return colorHex;
    }

    public static BadgeType fromDisplayName(String displayName) {
        if (displayName == null) return NONE;
        for (BadgeType type : values()) {
            if (type.displayName.equalsIgnoreCase(displayName)) {
                return type;
            }
        }
        return NONE;
    }

    public static BadgeType fromString(String value) {
        if (value == null) return NONE;
        try {
            return BadgeType.valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            return fromDisplayName(value);
        }
    }
}
