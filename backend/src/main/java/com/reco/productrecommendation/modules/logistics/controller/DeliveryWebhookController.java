package com.reco.productrecommendation.modules.logistics.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.reco.productrecommendation.common.dto.ApiResponse;
import com.reco.productrecommendation.modules.logistics.dto.DeliveryWebhookRequest;
import com.reco.productrecommendation.modules.logistics.dto.DeliveryResponse;
import com.reco.productrecommendation.modules.logistics.service.DeliveryService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@RestController
@RequestMapping("/api/webhooks/delivery")
public class DeliveryWebhookController {
    private final DeliveryService deliveryService;
    private final ObjectMapper objectMapper;

    @Value("${delivery.webhook.secret:}")
    private String webhookSecret;

    public DeliveryWebhookController(DeliveryService deliveryService, ObjectMapper objectMapper) {
        this.deliveryService = deliveryService;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/{provider}")
    public ResponseEntity<ApiResponse<DeliveryResponse>> receive(
            @PathVariable String provider,
            @RequestHeader(value = "X-Delivery-Signature", required = false) String signature,
            @RequestBody String rawPayload) throws Exception {
        if (!isValidSignature(rawPayload, signature)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Signature webhook invalide", 401));
        }
        DeliveryWebhookRequest request = objectMapper.readValue(rawPayload, DeliveryWebhookRequest.class);
        DeliveryResponse response = DeliveryResponse.from(
                deliveryService.processWebhook(provider, request, rawPayload));
        return ResponseEntity.ok(ApiResponse.success(response, "Webhook traité"));
    }

    private boolean isValidSignature(String payload, String providedSignature) throws Exception {
        if (webhookSecret == null || webhookSecret.isBlank() || providedSignature == null) return false;
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        byte[] digest = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
        String expected = java.util.HexFormat.of().formatHex(digest);
        String normalized = providedSignature.startsWith("sha256=")
                ? providedSignature.substring("sha256=".length()) : providedSignature;
        return MessageDigest.isEqual(expected.getBytes(StandardCharsets.UTF_8), normalized.getBytes(StandardCharsets.UTF_8));
    }
}