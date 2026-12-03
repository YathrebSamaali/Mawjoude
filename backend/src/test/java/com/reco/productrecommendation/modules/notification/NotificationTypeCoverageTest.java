package com.reco.productrecommendation.modules.notification;

import com.reco.productrecommendation.modules.notification.enums.NotificationType;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertNotNull;

class NotificationTypeCoverageTest {

    @Test
    void shouldExposeAdminNotificationTypesForImportantOperationalEvents() {
        assertNotNull(NotificationType.LOGISTICS);
        assertNotNull(NotificationType.DISPUTE);
        assertNotNull(NotificationType.RETURN);
        assertNotNull(NotificationType.PAYMENT);
    }
}
