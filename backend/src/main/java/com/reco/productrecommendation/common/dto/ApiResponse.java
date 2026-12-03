package com.reco.productrecommendation.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Réponse standard de l'API")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private boolean success;
    private String message;
    private T data;
    private int status;
    private String errorCode;
    private String path;
    private String timestamp;
    private String requestId;

    public ApiResponse() {}

    public ApiResponse(boolean success, String message, T data, int status) {
        this(success, message, data, status, null, null, null, null);
    }

    public ApiResponse(boolean success, String message, T data, int status, String errorCode, String path, String timestamp) {
        this(success, message, data, status, errorCode, path, timestamp, null);
    }

    public ApiResponse(boolean success, String message, T data, int status, String errorCode, String path, String timestamp, String requestId) {
        this.success = success;
        this.message = message;
        this.data = data;
        this.status = status;
        this.errorCode = errorCode;
        this.path = path;
        this.timestamp = timestamp;
        this.requestId = requestId;
    }

    public static <T> ApiResponse<T> success(T data, String message) {
        return new ApiResponse<>(true, message, data, 200);
    }

    public static <T> ApiResponse<T> created(T data, String message) {
        return new ApiResponse<>(true, message, data, 201);
    }

    public static <T> ApiResponse<T> error(String message, int status) {
        return new ApiResponse<>(false, message, null, status);
    }

    public static <T> ApiResponse<T> error(String message, int status, T data) {
        return new ApiResponse<>(false, message, data, status);
    }

    public static <T> ApiResponse<T> error(String message, int status, T data, String errorCode) {
        return new ApiResponse<>(false, message, data, status, errorCode, null, null);
    }

    public static <T> ApiResponse<T> error(String message, int status, T data, String errorCode, String path, String timestamp) {
        return new ApiResponse<>(false, message, data, status, errorCode, path, timestamp, null);
    }

    public static <T> ApiResponse<T> error(String message, int status, T data, String errorCode, String path, String timestamp, String requestId) {
        return new ApiResponse<>(false, message, data, status, errorCode, path, timestamp, requestId);
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public T getData() { return data; }
    public void setData(T data) { this.data = data; }
    public int getStatus() { return status; }
    public void setStatus(int status) { this.status = status; }
    public String getErrorCode() { return errorCode; }
    public void setErrorCode(String errorCode) { this.errorCode = errorCode; }
    public String getPath() { return path; }
    public void setPath(String path) { this.path = path; }
    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
    public String getRequestId() { return requestId; }
    public void setRequestId(String requestId) { this.requestId = requestId; }
}