package com.reco.productrecommendation.modules.admin.dto;

import com.reco.productrecommendation.modules.user.enums.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(description = "DTO pour les utilisateurs récents")
public record RecentUserDTO(
    @Schema(description = "ID de l'utilisateur")
    Long id,
    @Schema(description = "Nom de l'utilisateur")
    String name,
    @Schema(description = "Email de l'utilisateur")
    String email,
    @Schema(description = "Rôle de l'utilisateur")
    UserRole role,
    @Schema(description = "Date de création")
    LocalDateTime createdAt
) {}
