
from django.db import models
from django.contrib.auth.models import User


# ==========================================
# 1. CATEGORY
# ==========================================

class Category(models.Model):

    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    image = models.ImageField(
        upload_to='categories/',
        blank=True,
        null=True
    )
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name


# ==========================================
# 2. SUBCATEGORY
# ==========================================

class Subcategory(models.Model):

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='subcategories'
    )

    name = models.CharField(max_length=150)

    class Meta:
        unique_together = ('category', 'name')

    def __str__(self):
        return f"{self.category.name} - {self.name}"


# ==========================================
# 3. PRODUCT
# ==========================================

class Product(models.Model):

    STATUS_CHOICES = [
    ('draft', 'Draft'),
    ('pending', 'Pending Approval'),
    ('approved', 'Approved'),
    ('rejected', 'Rejected'),
]

    seller = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='products'
    )

    subcategory = models.ForeignKey(
        Subcategory,
        on_delete=models.PROTECT,
        related_name='products'
    )

    name = models.CharField(max_length=100)
    description = models.TextField(max_length=1500)

    selling_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    original_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        blank=True,
        null=True
    )

    stock_quantity = models.PositiveIntegerField(default=0)

    sku = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        unique=True
    )

    material = models.CharField(max_length=150, blank=True)
    weight = models.CharField(max_length=100, blank=True)
    dimensions = models.CharField(max_length=150, blank=True)
    tags = models.CharField(max_length=300, blank=True)

    MAKING_STATUS_CHOICES = [
        ('not_started', 'Not Started'),
        ('in_production', 'In Production'),
        ('ready', 'Ready'),
    ]

    making_status = models.CharField(
        max_length=20,
        choices=MAKING_STATUS_CHOICES,
        default='not_started'
    )

    is_active = models.BooleanField(default=True)





    status = models.CharField(
    max_length=20,
    choices=STATUS_CHOICES,
    default='draft'
)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


# ==========================================
# 4. PRODUCT IMAGES
# ==========================================

class ProductImage(models.Model):

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='images'
    )

    image = models.ImageField(upload_to='products/')

    def __str__(self):
        return f"Image - {self.product.name}"

# ==========================================
# 5. SELLER PROFILE — PUBLIC IDENTITY
# ==========================================

class SellerProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='seller_profile'
    )

    full_name = models.CharField(max_length=150)

    public_email = models.EmailField()

    public_phone = models.CharField(max_length=15)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.full_name
    
# ==========================================
# 6. BUSINESS PROFILE — MY STORE
# ==========================================

class BusinessProfile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='business_profile'
    )

    # Store Information
    business_name = models.CharField(max_length=150)
    business_category = models.CharField(max_length=100, blank=True)
    business_phone = models.CharField(max_length=15, blank=True)
    business_email = models.EmailField(blank=True)
    business_description = models.TextField(max_length=1000, blank=True)

    # Business Address
    business_address = models.TextField(blank=True)
    business_city = models.CharField(max_length=100, blank=True)
    business_state = models.CharField(max_length=100, blank=True)
    business_pincode = models.CharField(max_length=6, blank=True)
    business_country = models.CharField(max_length=100, default='India')

    # Store Branding
    business_logo = models.ImageField(
        upload_to='business_logos/',
        blank=True,
        null=True
    )

    business_cover = models.ImageField(
        upload_to='business_covers/',
        blank=True,
        null=True
    )

    # Social Media
    instagram_link = models.URLField(blank=True)
    facebook_link = models.URLField(blank=True)
    website_link = models.URLField(blank=True)
    youtube_link = models.URLField(blank=True)

    # Store Policies
    shipping_policy = models.TextField(blank=True)
    return_policy = models.TextField(blank=True)
    cancellation_policy = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.business_name


# ==========================================
# 7. SELLER COMPLIANCE
# ==========================================

class SellerCompliance(models.Model):

    GST_CHOICES = [
        ('yes', 'Yes'),
        ('no', 'No'),
    ]

    FSSAI_CHOICES = [
        ('yes', 'Yes'),
        ('no', 'No'),
        ('na', 'Not Applicable'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('submitted', 'Submitted'),
        ('verified', 'Verified'),
        ('rejected', 'Rejected'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='seller_compliance'
    )

    gst_status = models.CharField(
        max_length=10,
        choices=GST_CHOICES,
        default='no'
    )

    gst_document = models.FileField(
        upload_to='compliance/gst/',
        blank=True,
        null=True
    )

    fssai_status = models.CharField(
        max_length=10,
        choices=FSSAI_CHOICES,
        default='na'
    )

    fssai_document = models.FileField(
        upload_to='compliance/fssai/',
        blank=True,
        null=True
    )

    compliance_status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Compliance - {self.user.username}"


# ==========================================
# 8. ORDER
# ==========================================

class Order(models.Model):

    STATUS_CHOICES = [
        ('New', 'New'),
        ('Accepted', 'Accepted'),
        ('Processing', 'Processing'),
        ('Ready to Ship', 'Ready to Ship'),
        ('Shipped', 'Shipped'),
        ('Delivered', 'Delivered'),
        ('Cancelled', 'Cancelled'),
    ]

    PAYMENT_CHOICES = [
        ('COD', 'Cash on Delivery'),
        ('UPI', 'UPI'),
    ]

    customer = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='customer_orders'
    )

    order_number = models.CharField(
        max_length=30,
        unique=True
    )

    shipping_address = models.TextField()

    payment_method = models.CharField(
        max_length=10,
        choices=PAYMENT_CHOICES
    )


    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    ]

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default='pending'
    )

    transaction_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    paid_at = models.DateTimeField(
        blank=True,
        null=True
    )

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='New'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.order_number


# ==========================================
# 9. ORDER ITEM
# ==========================================

class OrderItem(models.Model):

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )

    seller = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name='seller_order_items'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.PROTECT,
        related_name='order_items'
    )

    quantity = models.PositiveIntegerField()

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    subtotal = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    STATUS_CHOICES = [
    ('New', 'New'),
    ('Accepted', 'Accepted'),
    ('Processing', 'Processing'),
    ('Ready to Ship', 'Ready to Ship'),
    ('Shipped', 'Shipped'),
    ('Delivered', 'Delivered'),
    ('Cancelled', 'Cancelled'),
    ]

    status = models.CharField(
    max_length=20,
    choices=STATUS_CHOICES,
    default='New'
    )

    def __str__(self):
        return f"{self.order.order_number} - {self.product.name}"
    # ==========================================
# SELLER SETTINGS
# ==========================================

class SellerSettings(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='seller_settings'
    )

    # Appearance
    theme = models.CharField(
        max_length=20,
        default='light',
        choices=[
            ('light', 'Light'),
            ('dark', 'Dark'),
            ('system', 'System')
        ]
    )

    # Notifications
    new_order_notification = models.BooleanField(default=True)
    payment_notification = models.BooleanField(default=True)
    product_notification = models.BooleanField(default=True)
    promotion_notification = models.BooleanField(default=False)

    # Privacy
    public_store_visibility = models.BooleanField(default=True)
    show_contact_information = models.BooleanField(default=True)

    # Store Preferences
    store_availability = models.BooleanField(default=True)
    store_notice = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - Settings"
class SellerNotification(models.Model):

    CATEGORY_CHOICES = [
        ('orders', 'Orders'),
        ('products', 'Products'),
        ('account', 'Account'),
    ]

    seller = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='seller_notifications'
    )

    title = models.CharField(max_length=200)

    message = models.TextField()

    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES
    )

    is_read = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.seller.username} - {self.title}"

    class Meta:
        ordering = ['-created_at']
# ==========================================
# CUSTOMER ADDRESS
# ==========================================

class CustomerAddress(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='customer_addresses'
    )

    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)
    address_line = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)
    country = models.CharField(max_length=100, default='India')

    is_default = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.full_name} - {self.city}"


# ==========================================
# CUSTOMER CART
# ==========================================

class CartItem(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='cart_items'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='customer_cart_items'
    )

    quantity = models.PositiveIntegerField(default=1)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'product'],
                name='unique_customer_cart_product'
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.product.name}"


# ==========================================
# CUSTOMER WISHLIST
# ==========================================

class WishlistItem(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='wishlist_items'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='customer_wishlist_items'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'product'],
                name='unique_customer_wishlist_product'
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.product.name}"
# ==========================================
# CUSTOMER PRODUCT REVIEWS
# ==========================================

class Review(models.Model):

    customer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='product_reviews'
    )

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='reviews'
    )

    rating = models.PositiveSmallIntegerField()

    comment = models.TextField(max_length=1000)

    is_visible = models.BooleanField(default=True)

    is_flagged = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.CheckConstraint(
                condition=models.Q(rating__gte=1, rating__lte=5),
                name='review_rating_between_1_and_5'
            ),
            models.UniqueConstraint(
                fields=['customer', 'product'],
                name='unique_customer_product_review'
            )
        ]

    def __str__(self):
        return f"{self.customer.username} - {self.product.name} ({self.rating})"

# ==========================================
# CUSTOMER AND SELLER COMPLAINTS
# ==========================================

class Complaint(models.Model):

    TYPE_CHOICES = [
        ('Order Issue', 'Order Issue'),
        ('Payment Issue', 'Payment Issue'),
        ('Product Quality', 'Product Quality'),
        ('Seller Behaviour', 'Seller Behaviour'),
        ('Delivery Issue', 'Delivery Issue'),
    ]

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Under Review', 'Under Review'),
        ('Resolved', 'Resolved'),
    ]

    reported_by = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='complaints'
    )

    order = models.ForeignKey(
        Order,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='complaints'
    )

    subject = models.CharField(max_length=200)

    complaint_type = models.CharField(
        max_length=50,
        choices=TYPE_CHOICES
    )

    description = models.TextField(max_length=2000)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    admin_notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Complaint #{self.id} - {self.subject}"
class AdminSettings(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='admin_settings'
    )

    # Notification preferences
    seller_notifications = models.BooleanField(default=True)
    customer_notifications = models.BooleanField(default=True)
    order_notifications = models.BooleanField(default=True)
    complaint_notifications = models.BooleanField(default=True)
    platform_notifications = models.BooleanField(default=True)

    # Platform information
    platform_name = models.CharField(max_length=150, default='StartupSakhi')
    support_email = models.EmailField(default='hello@startupsakhi.com')
    platform_description = models.TextField(
        default='A little support for big dreams.'
    )

    # General preferences
    language = models.CharField(max_length=30, default='English')
    timezone = models.CharField(max_length=50, default='Asia/Kolkata')
    compact_view = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Admin Settings - {self.user.username}"