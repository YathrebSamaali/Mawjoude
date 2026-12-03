package com.reco.productrecommendation.modules.order.repository;

import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.lang.reflect.Method;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

class OrderRepositoryEntityGraphTest {

    @Test
    void entityGraphOnOrderRepositoryFindAllShouldOnlyFetchUser() throws Exception {
        Method method = OrderRepository.class.getMethod("findAll", Pageable.class);
        EntityGraph entityGraph = method.getAnnotation(EntityGraph.class);

        assertThat(entityGraph).isNotNull();
        assertThat(entityGraph.attributePaths()).containsExactly("user");
    }

    @Test
    void entityGraphOnOrderRepositoryFindByStatusShouldOnlyFetchUser() throws Exception {
        Method method = OrderRepository.class.getMethod("findByStatus", com.reco.productrecommendation.common.enums.OrderStatus.class, Pageable.class);
        EntityGraph entityGraph = method.getAnnotation(EntityGraph.class);

        assertThat(entityGraph).isNotNull();
        assertThat(entityGraph.attributePaths()).containsExactly("user");
    }

    @Test
    void entityGraphOnOrderRepositoryFindByIdShouldOnlyFetchUser() throws Exception {
        Method method = OrderRepository.class.getMethod("findById", Long.class);
        EntityGraph entityGraph = method.getAnnotation(EntityGraph.class);

        assertThat(entityGraph).isNotNull();
        assertThat(entityGraph.attributePaths()).containsExactly("user");
    }
}
