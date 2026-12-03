package com.reco.productrecommendation.exceptions;

public abstract class BaseException extends RuntimeException {

    private final String errorCode;
    private final int statusCode;

    protected BaseException(String message, String errorCode, int statusCode) {
        super(message);
        this.errorCode = errorCode;
        this.statusCode = statusCode;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
