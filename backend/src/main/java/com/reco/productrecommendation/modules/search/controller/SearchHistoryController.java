package com.reco.productrecommendation.modules.search.controller;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.search.dto.SearchHistoryDTO;
import com.reco.productrecommendation.modules.search.service.SearchHistoryService;
import com.reco.productrecommendation.modules.user.entity.User;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

/**
 * SearchHistoryController - Gestion de l'historique de recherche
 * Sécurité : Utilise l'utilisateur authentifié, jamais de userId depuis le frontend
 */
@RestController
@RequestMapping("/api/search-history")
@Tag(name = "Search History", description = "Gestion de l'historique de recherche")
@Validated
@PreAuthorize("isAuthenticated()")
public class SearchHistoryController {

    @Autowired
    private SearchHistoryService searchHistoryService;

    @GetMapping
    @Operation(summary = "Récupérer l'historique de recherche de l'utilisateur connecté")
    public ResponseEntity<ApiResponse<Page<SearchHistoryDTO>>> getUserSearchHistory(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        Pageable pageable = PageRequest.of(page, size);
        Page<SearchHistoryDTO> history = searchHistoryService.getUserSearchHistoryPageable(currentUser.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(history, "Historique récupéré"));
    }

    @GetMapping("/full")
    @Operation(summary = "Récupérer l'historique complet (sans pagination)")
    public ResponseEntity<ApiResponse<List<SearchHistoryDTO>>> getFullSearchHistory(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        List<SearchHistoryDTO> history = searchHistoryService.getUserSearchHistory(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(history, "Historique récupéré"));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer une recherche par ID")
    public ResponseEntity<ApiResponse<SearchHistoryDTO>> getSearchById(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la recherche") @PathVariable Long id) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SearchHistoryDTO search = searchHistoryService.getSearchById(id);
        if (!search.userId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette recherche ne vous appartient pas");
        }
        return ResponseEntity.ok(ApiResponse.success(search, "Recherche récupérée"));
    }

    @GetMapping("/term")
    @Operation(summary = "Rechercher par terme spécifique")
    public ResponseEntity<ApiResponse<List<SearchHistoryDTO>>> searchByTerm(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Terme de recherche") @RequestParam @NotBlank String searchTerm) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        List<SearchHistoryDTO> results = searchHistoryService.searchByTerm(currentUser.getId(), searchTerm);
        return ResponseEntity.ok(ApiResponse.success(results, "Résultats de recherche"));
    }

    @GetMapping("/count")
    @Operation(summary = "Récupérer le nombre de recherches")
    public ResponseEntity<ApiResponse<Long>> getSearchCount(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        long count = searchHistoryService.getSearchCount(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(count, "Comptage effectué"));
    }

    @GetMapping("/popular")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Récupérer les recherches les plus populaires (Admin only)")
    public ResponseEntity<ApiResponse<List<SearchHistoryDTO>>> getPopularSearches(
            @Parameter(description = "Numéro de page") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Taille de la page") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        List<SearchHistoryDTO> popular = searchHistoryService.getPopularSearches(pageable);
        return ResponseEntity.ok(ApiResponse.success(popular, "Recherches populaires récupérées"));
    }

    @PostMapping
    @Operation(summary = "Enregistrer une recherche")
    public ResponseEntity<ApiResponse<SearchHistoryDTO>> recordSearch(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "Terme de recherche") @RequestParam @NotBlank String searchTerm) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SearchHistoryDTO search = searchHistoryService.recordSearch(currentUser.getId(), searchTerm);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(search, "Recherche enregistrée"));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour une recherche")
    public ResponseEntity<ApiResponse<SearchHistoryDTO>> updateSearch(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la recherche") @PathVariable Long id,
            @Parameter(description = "Nouveau terme de recherche") @RequestParam @NotBlank String searchTerm) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SearchHistoryDTO existing = searchHistoryService.getSearchById(id);
        if (!existing.userId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette recherche ne vous appartient pas");
        }
        SearchHistoryDTO search = searchHistoryService.updateSearch(id, searchTerm);
        return ResponseEntity.ok(ApiResponse.success(search, "Recherche mise à jour"));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une recherche")
    public ResponseEntity<ApiResponse<String>> deleteSearch(
            @AuthenticationPrincipal User currentUser,
            @Parameter(description = "ID de la recherche") @PathVariable Long id) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        SearchHistoryDTO existing = searchHistoryService.getSearchById(id);
        if (!existing.userId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette recherche ne vous appartient pas");
        }
        searchHistoryService.deleteSearch(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Recherche supprimée"));
    }

    @PatchMapping("/clear")
    @Operation(summary = "Vider l'historique de recherche")
    public ResponseEntity<ApiResponse<String>> clearSearchHistory(
            @AuthenticationPrincipal User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentification requise");
        }
        searchHistoryService.clearUserSearchHistory(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Historique vidé"));
    }
}
