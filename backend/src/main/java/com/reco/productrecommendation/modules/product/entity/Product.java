package com.reco.productrecommendation.modules.product.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.reco.productrecommendation.modules.category.entity.Category;
import com.reco.productrecommendation.modules.vendor.entity.Vendor;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Entity
@Table(name = "products")
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String name;

    @Column(columnDefinition = "TEXT")
    private String brand;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(length = 2000)
    private String description;

    @ElementCollection
    @CollectionTable(
            name = "product_spec_values",
            joinColumns = @JoinColumn(name = "product_id")
    )
    @Column(name = "spec_value", nullable = false)
    private List<String> specifications = new ArrayList<>();

    @ElementCollection
    @CollectionTable(
            name = "product_image_urls",
            joinColumns = @JoinColumn(name = "product_id")
    )
    @Column(name = "image_url", nullable = false)
    private List<String> images = new ArrayList<>();

    @ElementCollection
    @CollectionTable(
            name = "product_tags",
            joinColumns = @JoinColumn(name = "product_id")
    )
    @Column(name = "tag", nullable = false)
    private List<String> tags = new ArrayList<>();

    @Column(columnDefinition = "TEXT")
    private String category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category categoryEntity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id")
    private Vendor vendor;

    @OneToMany(mappedBy = "product", fetch = FetchType.LAZY)
    private List<com.reco.productrecommendation.modules.order.entity.OrderItem> orderItems = new ArrayList<>();















    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false, unique = true)
    private String sku;

    @Column(name = "short_description", columnDefinition = "TEXT")
    private String shortDescription;

    @Column(name = "detailed_description", columnDefinition = "TEXT")
    private String detailedDescription;

    @Column(name = "badge", length = 50)
    private String badge;

    @Column(name = "badge_color", length = 100)
    private String badgeColor;

    @Column(nullable = false)
    private Integer stock = 0;

    @Column(name = "reserved_stock", nullable = false)
    private Integer reservedStock = 0;

    @Column(name = "min_stock")
    private Integer minStock = 5;

    @Column(name = "max_stock")
    private Integer maxStock = 100;

    @Column(name = "thumbnail_url", columnDefinition = "TEXT")
    private String thumbnailUrl;

    @Column(name = "rating_avg")
    private Float ratingAvg = 0.0f;

    @Column(name = "rating_count")
    private Integer ratingCount = 0;

    @Column(name = "popularity_score")
    private Float popularityScore = 0.0f;

    @Column(name = "is_available", nullable = false)
    private Boolean isAvailable = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private java.time.LocalDateTime createdAt;

    @Column(name = "updated_at")
    private java.time.LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = java.time.LocalDateTime.now();
        this.updatedAt = java.time.LocalDateTime.now();
        this.isAvailable = true;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = java.time.LocalDateTime.now();
    }

    public Product() {}

    public Product(String name, String sku, String slug, String brand, BigDecimal price, 
                   String description, String shortDescription, Integer stock, Boolean isAvailable) {
        this.name = name;
        this.sku = sku;
        this.slug = slug;
        this.brand = brand;
        this.price = price.setScale(2, RoundingMode.HALF_UP);
        this.description = description;
        this.shortDescription = shortDescription;
        this.stock = stock;
        this.isAvailable = isAvailable;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { 
        this.price = price != null ? price.setScale(2, RoundingMode.HALF_UP) : null;
    }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getShortDescription() { return shortDescription; }
    public void setShortDescription(String shortDescription) { this.shortDescription = shortDescription; }

    public String getDetailedDescription() { return detailedDescription; }
    public void setDetailedDescription(String detailedDescription) { this.detailedDescription = detailedDescription; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public String getBadgeColor() { return badgeColor; }
    public void setBadgeColor(String badgeColor) { this.badgeColor = badgeColor; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public Integer getReservedStock() { return reservedStock; }
    public void setReservedStock(Integer reservedStock) { this.reservedStock = reservedStock; }

    /**
     * Calculates available stock: real stock - reserved stock
     * This is the actual stock available for new purchases
     */
    public Integer getAvailableStock() {
        return stock - reservedStock;
    }

    public Integer getMinStock() { return minStock; }
    public void setMinStock(Integer minStock) { this.minStock = minStock; }

    public Integer getMaxStock() { return maxStock; }
    public void setMaxStock(Integer maxStock) { this.maxStock = maxStock; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Category getCategoryEntity() { return categoryEntity; }
    public void setCategoryEntity(Category categoryEntity) { this.categoryEntity = categoryEntity; }

    public Vendor getVendor() { return vendor; }
    public void setVendor(Vendor vendor) { this.vendor = vendor; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }

    public Float getRatingAvg() { return ratingAvg; }
    public void setRatingAvg(Float ratingAvg) { this.ratingAvg = ratingAvg; }

    public Integer getRatingCount() { return ratingCount; }
    public void setRatingCount(Integer ratingCount) { this.ratingCount = ratingCount; }

    public Float getPopularityScore() { return popularityScore; }
    public void setPopularityScore(Float popularityScore) { this.popularityScore = popularityScore; }

    public Boolean getIsAvailable() { return isAvailable; }
    public void setIsAvailable(Boolean isAvailable) { this.isAvailable = isAvailable; }

    public boolean isAvailable() { return Boolean.TRUE.equals(isAvailable); }
    public void setAvailable(Boolean available) { this.isAvailable = available; }

    public java.time.LocalDateTime getCreatedAt() { return createdAt; }

    public java.time.LocalDateTime getUpdatedAt() { return updatedAt; }

    public boolean hasStock() { return stock != null && stock > 0; }

    /**
     * Checks if there is available stock considering reservations
     */
    public boolean hasAvailableStock() {
        return getAvailableStock() > 0;
    }

    public String getStockStatus() {
        int available = getAvailableStock();
        if (available <= 0) {
            return "Rupture de stock";
        } else if (available <= 5) {
            return "Stock faible";
        } else {
            return "En stock";
        }
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Product product = (Product) o;
        return Objects.equals(id, product.id) && Objects.equals(sku, product.sku);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, sku);
    }

    @Override
    public String toString() {
        return "Product{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", sku='" + sku + '\'' +
                ", price=" + price +
                ", stock=" + stock +
                ", isAvailable=" + isAvailable +
                ", ratingAvg=" + ratingAvg +
                '}';
    }

    public List<String> getSpecifications() {
        return specifications;
    }

    public List<String> getImages() {
        return images;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setSpecifications(List<String> specifications2) {
        this.specifications = specifications2 != null ? new java.util.ArrayList<>(specifications2) : new java.util.ArrayList<>();
    }

    public void setImages(List<String> images2) {
        this.images = images2 != null ? new java.util.ArrayList<>(images2) : new java.util.ArrayList<>();
    }

    public void setTags(List<String> tags2) {
        this.tags = tags2 != null ? new java.util.ArrayList<>(tags2) : new java.util.ArrayList<>();
    }

    public void setCreatedAt(LocalDateTime createdAt2) {
        this.createdAt = createdAt2;
    }
}