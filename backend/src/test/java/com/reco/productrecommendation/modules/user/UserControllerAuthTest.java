package com.reco.productrecommendation.modules.user;

import com.reco.productrecommendation.modules.user.controller.UserController;
import com.reco.productrecommendation.modules.user.service.UserService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;

@DisplayName("User controller auth guard tests")
class UserControllerAuthTest {

    @Test
    @DisplayName("❌ getCurrentUser should reject anonymous access with 401")
    void getCurrentUserRejectsAnonymousAccess() {
        UserService userService = mock(UserService.class);
        UserController controller = new UserController(userService);

        assertThrows(ResponseStatusException.class, () -> controller.getCurrentUser(null));
    }
}
