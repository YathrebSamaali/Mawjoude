package com.reco.productrecommendation.common.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * Énumération des types d'événements utilisateur.
 * Source unique de vérité pour les événements stockés et exposés par l'API.
 */
public enum EventType {
    VIEW("Vue produit"),
    CLICK("Clic produit"),
    SEARCH("Recherche"),
    ADD_TO_CART("Ajout au panier"),
    REMOVE_FROM_CART("Suppression du panier"),
    CLEAR_CART("Vidage du panier"),
    WISHLIST("Ajout aux favoris"),
    PURCHASE("Achat"),
    REVIEW("Avis soumis"),
    SHARE("Partage"),
    BROWSE("Navigation"),
    PRODUCT_VIEW("Vue produit"),
    PRODUCT_CLICK("Clic produit"),
    ADD_TO_WISHLIST("Ajout aux favoris"),
    REMOVE_FROM_WISHLIST("Suppression des favoris"),
    REVIEW_SUBMITTED("Avis soumis");

    private final String description;

    EventType(String description) {
        this.description = description;
    }

    @JsonValue
    public String getValue() {
        return name();
    }

    public String getDescription() {
        return description;
    }

    @JsonCreator
    public static EventType fromValue(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Event type cannot be null or blank");
        }

        String normalized = value.trim();
        for (EventType type : values()) {
            if (type.name().equalsIgnoreCase(normalized)
                    || type.description.equalsIgnoreCase(normalized)
                    || type.getLegacyAliases().stream().anyMatch(alias -> alias.equalsIgnoreCase(normalized))) {
                return type;
            }
        }

        throw new IllegalArgumentException("Unknown event type: " + value);
    }

    private java.util.List<String> getLegacyAliases() {
        return switch (this) {
            case VIEW -> java.util.List.of("View", "Viewed", "PRODUCT_VIEW");
            case CLICK -> java.util.List.of("Click", "Clicked", "PRODUCT_CLICK");
            case SEARCH -> java.util.List.of("Search");
            case ADD_TO_CART -> java.util.List.of("Add to cart", "Add_To_Cart");
            case REMOVE_FROM_CART -> java.util.List.of("Remove from cart", "Remove_From_Cart");
            case CLEAR_CART -> java.util.List.of("Clear cart", "Clear_Cart");
            case WISHLIST -> java.util.List.of("Wishlist", "Add to wishlist");
            case PURCHASE -> java.util.List.of("Purchase");
            case REVIEW -> java.util.List.of("Review", "Review submitted");
            case SHARE -> java.util.List.of("Share");
            case BROWSE -> java.util.List.of("Browse");
            case PRODUCT_VIEW -> java.util.List.of("View", "Viewed");
            case PRODUCT_CLICK -> java.util.List.of("Click", "Clicked");
            case ADD_TO_WISHLIST -> java.util.List.of("Wishlist", "Add to wishlist");
            case REMOVE_FROM_WISHLIST -> java.util.List.of("Remove from wishlist", "Remove_From_Wishlist");
            case REVIEW_SUBMITTED -> java.util.List.of("Review", "Review submitted");
        };
    }

    @Override
    public String toString() {
        return name();
    }
}
