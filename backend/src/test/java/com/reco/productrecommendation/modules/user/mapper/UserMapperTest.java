package com.reco.productrecommendation.modules.user.mapper;

import com.reco.productrecommendation.modules.user.dto.UserResponseDTO;
import com.reco.productrecommendation.modules.user.entity.User;
import com.reco.productrecommendation.security.EncryptionService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserMapperTest {

    @Mock
    private EncryptionService encryptionService;

    private UserMapper userMapper;

    @Test
    void shouldExposePhoneAddressAndActiveStatusInResponseDto() {
        userMapper = new UserMapper(encryptionService);
        
        when(encryptionService.decrypt("+33 6 12 34 56 78")).thenReturn("+33 6 12 34 56 78");
        when(encryptionService.decrypt("12 rue de Paris")).thenReturn("12 rue de Paris");
        
        User user = new User("Jane Doe", "jane@example.com", "secret123");
        user.setPhoneNumber("+33 6 12 34 56 78");
        user.setAddress("12 rue de Paris");
        user.setCity("Paris");
        user.setZipCode("75001");
        user.setIsActive(false);

        UserResponseDTO dto = userMapper.toResponseDTO(user);

        assertNotNull(dto);
        assertEquals("+33 6 12 34 56 78", dto.phoneNumber());
        assertEquals("12 rue de Paris", dto.address());
        assertEquals("Paris", dto.city());
        assertEquals("75001", dto.zipCode());
        assertEquals(false, dto.active());
    }
}
