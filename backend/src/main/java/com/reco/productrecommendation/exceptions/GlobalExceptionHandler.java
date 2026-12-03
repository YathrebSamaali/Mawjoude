package com.reco.productrecommendation.exceptions;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.auth.exception.InvalidCredentialsException;
import com.reco.productrecommendation.modules.auth.exception.TokenExpiredException;
import com.reco.productrecommendation.modules.category.exception.CategoryNotFoundException;
import com.reco.productrecommendation.modules.category.exception.DuplicateCategoryException;
import com.reco.productrecommendation.modules.category.exception.InvalidCategoryException;
import com.reco.productrecommendation.modules.order.exception.InsufficientStockException;
import com.reco.productrecommendation.modules.order.exception.InvalidOrderException;
import com.reco.productrecommendation.modules.product.exception.ProductCategoryException;
import com.reco.productrecommendation.modules.product.exception.ProductNotFoundException;
import com.reco.productrecommendation.modules.user.exception.UserAlreadyExistsException;
import com.reco.productrecommendation.modules.user.exception.UserNotFoundException;
import com.reco.productrecommendation.modules.vendor.exception.VendorNotFoundException;
import com.reco.productrecommendation.modules.vendor.exception.VendorAlreadyExistsException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // 401 - Identifiants invalides
    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidCredentials(InvalidCredentialsException ex, HttpServletRequest request) {
        logger.warn("Invalid credentials attempt - Path: {}", request.getRequestURI());
        return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.UNAUTHORIZED, null, "INVALID_CREDENTIALS", request));
    }

    // 401 - Échec de l'authentification Spring Security
    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthenticationException(AuthenticationException ex, HttpServletRequest request) {
        logger.warn("Authentication failed - Path: {} - Reason: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(buildErrorResponse("Email ou mot de passe incorrect", HttpStatus.UNAUTHORIZED, null, "AUTHENTICATION_FAILED", request));
    }

    // 401 - Token expiré
    @ExceptionHandler(TokenExpiredException.class)
    public ResponseEntity<ApiResponse<Void>> handleTokenExpired(TokenExpiredException ex, HttpServletRequest request) {
        logger.warn("Token expired - Path: {}", request.getRequestURI());
        return ResponseEntity
            .status(HttpStatus.UNAUTHORIZED)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.UNAUTHORIZED, null, "TOKEN_EXPIRED", request));
    }

    // 403 - Authorization denied (insufficient permissions)
    @ExceptionHandler(AuthorizationDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAuthorizationDenied(AuthorizationDeniedException ex, HttpServletRequest request) {
        logger.warn("Authorization denied - Path: {}", request.getRequestURI());
        return ResponseEntity
            .status(HttpStatus.FORBIDDEN)
            .body(buildErrorResponse("Accès refusé - Permissions insuffisantes", HttpStatus.FORBIDDEN, null, "AUTHORIZATION_DENIED", request));
    }

    // 404 - Utilisateur non trouvé
    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleUserNotFound(UserNotFoundException ex, HttpServletRequest request) {
        logger.info("User not found - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND, null, "USER_NOT_FOUND", request));
    }

    // 404 - Produit non trouvé
    @ExceptionHandler(ProductNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleProductNotFound(ProductNotFoundException ex, HttpServletRequest request) {
        logger.info("Product not found - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND, null, "PRODUCT_NOT_FOUND", request));
    }

    // 404 - Catégorie non trouvée
    @ExceptionHandler(CategoryNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleCategoryNotFound(CategoryNotFoundException ex, HttpServletRequest request) {
        logger.info("Category not found - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND, null, "CATEGORY_NOT_FOUND", request));
    }

    // 400 - Catégorie invalide pour produit
    @ExceptionHandler(ProductCategoryException.class)
    public ResponseEntity<ApiResponse<Void>> handleProductCategoryException(ProductCategoryException ex, HttpServletRequest request) {
        logger.warn("Product category exception - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.BAD_REQUEST, null, "PRODUCT_CATEGORY_ERROR", request));
    }

    // 400 - Catégorie invalide
    @ExceptionHandler(InvalidCategoryException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidCategory(InvalidCategoryException ex, HttpServletRequest request) {
        logger.warn("Invalid category - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.BAD_REQUEST, null, "INVALID_CATEGORY", request));
    }

    // 409 - Catégorie dupliquée
    @ExceptionHandler(DuplicateCategoryException.class)
    public ResponseEntity<ApiResponse<Void>> handleDuplicateCategory(DuplicateCategoryException ex, HttpServletRequest request) {
        logger.warn("Duplicate category - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.CONFLICT, null, "DUPLICATE_CATEGORY", request));
    }

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ApiResponse<Void>> handleDuplicateResource(DuplicateResourceException ex, HttpServletRequest request) {
        logger.warn("Duplicate resource - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.CONFLICT, null, ex.getErrorCode(), request));
    }

    // 409 - Email déjà existant
    @ExceptionHandler(UserAlreadyExistsException.class)
    public ResponseEntity<ApiResponse<Void>> handleUserAlreadyExists(UserAlreadyExistsException ex, HttpServletRequest request) {
        logger.warn("User already exists - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.CONFLICT, null, "USER_ALREADY_EXISTS", request));
    }

    // 404 - Vendor non trouvé
    @ExceptionHandler(VendorNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleVendorNotFound(VendorNotFoundException ex, HttpServletRequest request) {
        logger.info("Vendor not found - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.NOT_FOUND, null, "VENDOR_NOT_FOUND", request));
    }

    // 409 - Vendor déjà existant
    @ExceptionHandler(VendorAlreadyExistsException.class)
    public ResponseEntity<ApiResponse<Void>> handleVendorAlreadyExists(VendorAlreadyExistsException ex, HttpServletRequest request) {
        logger.warn("Vendor already exists - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.CONFLICT, null, "VENDOR_ALREADY_EXISTS", request));
    }

    // 400 - Validation des champs
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidationExceptions(
            MethodArgumentNotValidException ex, HttpServletRequest request) {
        
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });
        
        logger.warn("Validation error - Path: {} - Errors: {}", request.getRequestURI(), errors);
        
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(buildErrorResponse("Erreur de validation", HttpStatus.BAD_REQUEST, errors, "VALIDATION_ERROR", request));
    }

    // 400 - Invalid order (business rule)
    @ExceptionHandler(InvalidOrderException.class)
    public ResponseEntity<ApiResponse<Void>> handleInvalidOrder(InvalidOrderException ex, HttpServletRequest request) {
        logger.warn("Invalid order - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.BAD_REQUEST, null, "INVALID_ORDER", request));
    }

    // 409 - Insufficient stock for order
    @ExceptionHandler(InsufficientStockException.class)
    public ResponseEntity<ApiResponse<Void>> handleInsufficientStock(InsufficientStockException ex, HttpServletRequest request) {
        logger.warn("Insufficient stock - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.CONFLICT, null, "INSUFFICIENT_STOCK", request));
    }

    // 400 - Illegal argument generally indicates a bad request from client
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> handleIllegalArgument(IllegalArgumentException ex, HttpServletRequest request) {
        logger.warn("Illegal argument - Path: {} - Message: {}", request.getRequestURI(), ex.getMessage());
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.BAD_REQUEST, null, "ILLEGAL_ARGUMENT", request));
    }

    // 400 - Contraintes JPA / validation de requête
   // 400 - Contraintes JPA / validation de requête
@ExceptionHandler({DataIntegrityViolationException.class, ConstraintViolationException.class})
public ResponseEntity<ApiResponse<Object>> handleDataIntegrity(Exception ex, HttpServletRequest request) {
    logger.error("Data integrity violation - Path: {}", request.getRequestURI(), ex);
    
    String detailedMessage = ex.getMessage();
    String userMessage = "Données invalides ou contraintes de base non respectées";
    
    if (detailedMessage != null) {
        if (detailedMessage.contains("email") && detailedMessage.contains("Duplicate")) {
            userMessage = "Cet email est déjà utilisé";
        } else if (detailedMessage.contains("slug") && detailedMessage.contains("Duplicate")) {
            userMessage = "Ce slug existe déjà. Veuillez modifier le nom du produit.";
        } else if (detailedMessage.contains("sku") && detailedMessage.contains("Duplicate")) {
            userMessage = "Cette référence SKU existe déjà. Veuillez utiliser une référence unique.";
        } else if (detailedMessage.contains("password")) {
            userMessage = "Le mot de passe ne respecte pas les règles de sécurité";
        } else if (detailedMessage.contains("phone_number")) {
            userMessage = "Le numéro de téléphone est invalide";
        } else if (detailedMessage.contains("foreign key constraint") || detailedMessage.contains("constraint violation")) {
            if (detailedMessage.contains("category") || detailedMessage.contains("categories")) {
                userMessage = "Impossible de supprimer cette catégorie car elle est liée à des produits ou d'autres données";
            } else if (detailedMessage.contains("product") || detailedMessage.contains("products")) {
                userMessage = "Impossible de supprimer ce produit car il est utilisé dans des commandes, paniers ou autres données";
            } else if (detailedMessage.contains("user") || detailedMessage.contains("users")) {
                userMessage = "Impossible de supprimer cet utilisateur car il est lié à des commandes ou autres données";
            } else {
                userMessage = "Impossible de supprimer cet élément car il est lié à d'autres données dans le système";
            }
        }
    }
    
    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(buildErrorResponse(userMessage, HttpStatus.BAD_REQUEST, Map.of("detail", detailedMessage), "DATA_INTEGRITY_VIOLATION", request));
}

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiResponse<Void>> handleResponseStatusException(ResponseStatusException ex, HttpServletRequest request) {
        logger.warn("Response status exception - Path: {} - Status: {} - Message: {}", 
            request.getRequestURI(), ex.getStatusCode(), ex.getReason());
        java.net.http.HttpHeaders.class.getName(); // noop to keep imports stable
        org.springframework.http.HttpStatusCode statusCode = ex.getStatusCode();
        String message = ex.getReason() != null ? ex.getReason() : ex.getMessage();
        return ResponseEntity
            .status(statusCode)
            .body(buildErrorResponse(message, HttpStatus.valueOf(statusCode.value()), null, "RESPONSE_STATUS_ERROR", request));
    }

    @ExceptionHandler(org.apache.catalina.connector.ClientAbortException.class)
    public ResponseEntity<Void> handleClientAbortException(org.apache.catalina.connector.ClientAbortException ex, HttpServletRequest request) {
        logger.debug("Client aborted connection - Path: {}", request.getRequestURI());
        return ResponseEntity.ok().build();
    }

    @ExceptionHandler(IOException.class)
    public ResponseEntity<ApiResponse<Void>> handleIOException(IOException ex, HttpServletRequest request) {
        logger.error("I/O exception - Path: {}", request.getRequestURI(), ex);
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(buildErrorResponse(ex.getMessage(), HttpStatus.BAD_REQUEST, null, "IO_ERROR", request));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResponse<Void>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex, HttpServletRequest request) {
        logger.warn("Max upload size exceeded - Path: {}", request.getRequestURI());
        return ResponseEntity
            .status(HttpStatus.PAYLOAD_TOO_LARGE)
            .body(buildErrorResponse("La taille du fichier dépasse la limite autorisée", HttpStatus.PAYLOAD_TOO_LARGE, null, "MAX_UPLOAD_SIZE_EXCEEDED", request));
    }

    // 500 - Erreur générique
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericException(Exception ex, HttpServletRequest request) {
        logger.error("Unhandled exception occurred: {} - {}", ex.getClass().getSimpleName(), ex.getMessage(), ex);
        
        String requestId = request.getHeader("X-Request-ID");
        logger.error("Request ID: {} - Path: {}", requestId, request.getRequestURI());
        
        return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(buildErrorResponse("Une erreur interne est survenue", HttpStatus.INTERNAL_SERVER_ERROR, null, "INTERNAL_SERVER_ERROR", request, requestId));
    }

    // BaseException handler for all custom exceptions that extend BaseException
    @ExceptionHandler(BaseException.class)
    public ResponseEntity<ApiResponse<Void>> handleBaseException(BaseException ex, HttpServletRequest request) {
        logger.warn("BaseException: {} - Path: {} - Status: {}", ex.getMessage(), request.getRequestURI(), ex.getStatusCode());
        
        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode());
        return ResponseEntity
            .status(status)
            .body(buildErrorResponse(ex.getMessage(), status, null, ex.getErrorCode(), request));
    }

    private <T> ApiResponse<T> buildErrorResponse(String message, HttpStatus status, T data, String errorCode, HttpServletRequest request) {
        return buildErrorResponse(message, status, data, errorCode, request, null);
    }

    private <T> ApiResponse<T> buildErrorResponse(String message, HttpStatus status, T data, String errorCode, HttpServletRequest request, String requestId) {
        String path = request != null ? request.getRequestURI() : null;
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        if (requestId == null && request != null) {
            requestId = request.getHeader("X-Request-ID");
        }
        return ApiResponse.error(message, status.value(), data, errorCode, path, timestamp, requestId);
    }
}
