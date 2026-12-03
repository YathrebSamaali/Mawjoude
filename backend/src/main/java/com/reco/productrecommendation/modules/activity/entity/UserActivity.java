package com.reco.productrecommendation.modules.activity.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.product.entity.Product;
import com.reco.productrecommendation.modules.user.entity.User;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "user_activity", indexes = {
        @Index(name = "idx_user_activity_user_occurred", columnList = "user_id, occurred_at DESC"),
        @Index(name = "idx_user_activity_product_occurred", columnList = "product_id, occurred_at DESC"),
        @Index(name = "idx_user_activity_type_occurred", columnList = "activity_type, occurred_at DESC"),
        @Index(name = "idx_user_activity_category_occurred", columnList = "category_id, occurred_at DESC")
})
public class UserActivity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    @JsonIgnore
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @JsonIgnore
    private Category category;

    @Column(name = "activity_type", nullable = false, length = 50)
    private String activityType;

    @Column(name = "occurred_at", nullable = false, updatable = false)
    private LocalDateTime occurredAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "metadata", columnDefinition = "JSONB")
    private String metadata;

    @PrePersist
    protected void onCreate() {
        this.occurredAt = LocalDateTime.now();
    }

    public UserActivity() {}

    public UserActivity(User user, Product product, Category category, String activityType, String metadata) {
        this.user = user;
        this.product = product;
        this.category = category;
        this.activityType = activityType;
        this.metadata = metadata;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    @JsonIgnore
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Long getUserId() { return user != null ? user.getId() : null; }

    @JsonIgnore
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public Long getProductId() { return product != null ? product.getId() : null; }

    @JsonIgnore
    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public Long getCategoryId() { return category != null ? category.getId() : null; }

    public String getActivityType() { return activityType; }
    public void setActivityType(String activityType) { this.activityType = activityType; }

    public LocalDateTime getOccurredAt() { return occurredAt; }
    public void setOccurredAt(LocalDateTime occurredAt) { this.occurredAt = occurredAt; }

    public String getMetadata() { return metadata; }
    public void setMetadata(String metadata) { this.metadata = metadata; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        UserActivity that = (UserActivity) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "UserActivity{" +
                "id=" + id +
                ", userId=" + getUserId() +
                ", productId=" + getProductId() +
                ", categoryId=" + getCategoryId() +
                ", activityType='" + activityType + '\'' +
                ", occurredAt=" + occurredAt +
                '}';
    }
}
