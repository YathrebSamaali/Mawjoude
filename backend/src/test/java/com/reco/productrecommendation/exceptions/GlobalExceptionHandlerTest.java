package com.reco.productrecommendation.exceptions;

import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.product.exception.ProductNotFoundException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.lang.reflect.Method;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void shouldExposeStructuredErrorPayloadForNotFoundException() {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/test/not-found");

        ResponseEntity<ApiResponse<Void>> response = handler.handleProductNotFound(
                new ProductNotFoundException(42L), request);

        assertEquals(404, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("Produit non trouvé avec l'ID: 42", response.getBody().getMessage());
        assertEquals(404, response.getBody().getStatus());
        assertEquals("/test/not-found", response.getBody().getPath());
        assertNotNull(response.getBody().getTimestamp());
    }

    @Test
    void shouldExposeStructuredErrorPayloadForDuplicateException() {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/test/duplicate");

        ResponseEntity<ApiResponse<Void>> response = handler.handleDuplicateResource(
                new DuplicateResourceException("Produit déjà existant"), request);

        assertEquals(409, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("Produit déjà existant", response.getBody().getMessage());
        assertEquals(409, response.getBody().getStatus());
        assertEquals("DUPLICATE_RESOURCE", response.getBody().getErrorCode());
        assertEquals("/test/duplicate", response.getBody().getPath());
        assertNotNull(response.getBody().getTimestamp());
    }

    @Test
    void shouldExposeValidationErrorsWithFieldInformation() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/test/validation");
        ValidationRequest validationRequest = new ValidationRequest();
        BindingResult bindingResult = new BeanPropertyBindingResult(validationRequest, "validationRequest");
        bindingResult.addError(new FieldError("validationRequest", "name", "Le nom est obligatoire"));
        Method method = TestController.class.getMethod("validation", ValidationRequest.class);
        MethodArgumentNotValidException exception = new MethodArgumentNotValidException(
                new org.springframework.core.MethodParameter(method, 0), bindingResult);

        ResponseEntity<ApiResponse<java.util.Map<String, String>>> response = handler.handleValidationExceptions(exception, request);

        assertEquals(400, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("Erreur de validation", response.getBody().getMessage());
        assertEquals(400, response.getBody().getStatus());
        assertEquals("VALIDATION_ERROR", response.getBody().getErrorCode());
        assertEquals("Le nom est obligatoire", response.getBody().getData().get("name"));
        assertEquals("/test/validation", response.getBody().getPath());
        assertNotNull(response.getBody().getTimestamp());
    }

    static class TestController {
        public String validation(@Valid ValidationRequest request) {
            return "ok";
        }
    }

    static class ValidationRequest {
        @NotBlank(message = "Le nom est obligatoire")
        private String name;

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }
    }
}
