package com.reco.productrecommendation.modules.logistics.provider;

import java.math.BigDecimal;

public record CreateShipmentRequest(Long orderId, String customerName, String phone, String address,
                                    BigDecimal codAmount) {}