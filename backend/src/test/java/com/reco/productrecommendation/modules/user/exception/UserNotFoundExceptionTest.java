package com.reco.productrecommendation.modules.user.exception;

import com.reco.productrecommendation.exceptions.ResourceNotFoundException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class UserNotFoundExceptionTest {

    @Test
    void shouldExtendResourceNotFoundException() {
        UserNotFoundException exception = new UserNotFoundException(42L);

        assertThat(exception).isInstanceOf(ResourceNotFoundException.class);
    }
}
