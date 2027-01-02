
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.generic import TemplateView
from accounts import views
from store import views as store_views


urlpatterns = [

    # =====================================
    # MAIN LANDING PAGE
    # =====================================

    path('', views.landing_page, name='landing_page'),

    # =====================================
    # ACCOUNT REGISTRATION AND LOGIN
    # =====================================

    path('accounts/', include('accounts.urls')),

    # =====================================
    # CUSTOMER PAGES
    # =====================================

    path(
        'customer/pages/login.html',
        views.customer_login_page,
        name='customer_login_page'
    ),

    path(
        'customer/pages/index.html',
        views.customer_home,
        name='customer_home'
    ),

    path(
        'customer/pages/customer_register.html',
        TemplateView.as_view(
            template_name='customer/pages/customer_register.html'
        ),
        name='customer_register'
    ),

    # =====================================
    # SELLER LANDING PAGE
    # =====================================

    path(
        'seller/pages/index.html',
        views.landing_page,
        name='seller_landing_page'
    ),

    # =====================================
    # SELLER REGISTRATION AND PROFILE
    # =====================================

    path(
        'seller/pages/categoryselection.html',
        views.seller_category_selection,
        name='seller_category_selection'
    ),

    path(
        'seller/pages/selleraccount.html',
        TemplateView.as_view(
            template_name='seller/pages/selleraccount.html'
        ),
        name='seller_account'
    ),

    path(
        'seller/pages/business_info.html',
        TemplateView.as_view(
            template_name='seller/pages/business_info.html'
        ),
        name='seller_business_info'
    ),

    path(
        'seller/pages/compilance.html',
        TemplateView.as_view(
            template_name='seller/pages/compilance.html'
        ),
        name='seller_compilance'
    ),

    path(
        'seller/pages/viewguide.html',
        TemplateView.as_view(
            template_name='seller/pages/viewguide.html'
        ),
        name='seller_viewguide'
    ),

    # =====================================
    # SELLER DASHBOARD
    # =====================================

    path(
        'seller/pages/sellerdashboard.html',
        TemplateView.as_view(
            template_name='seller/pages/sellerdashboard.html'
        ),
        name='seller_dashboard'
    ),

    # =====================================
    # SELLER ORDERS
    # =====================================

    path(
        'seller/pages/sellerorders.html',
        TemplateView.as_view(
            template_name='seller/pages/sellerorders.html'
        ),
        name='seller_orders'
    ),

    path(
        'seller/pages/view_order.html',
        TemplateView.as_view(
            template_name='seller/pages/view_order.html'
        ),
        name='seller_view_order'
    ),

    # =====================================
    # SELLER PRODUCT MANAGEMENT
    # =====================================

    path(
        'seller/pages/my_products.html',
        TemplateView.as_view(
            template_name='seller/pages/my_products.html'
        ),
        name='seller_my_products'
    ),

    path(
        'seller/pages/add_product.html',
        TemplateView.as_view(
            template_name='seller/pages/add_product.html'
        ),
        name='seller_add_product'
    ),

    path(
        'seller/pages/edit_product.html',
        TemplateView.as_view(
            template_name='seller/pages/edit_product.html'
        ),
        name='seller_edit_product'
    ),

    # =====================================
    # SELLER EARNINGS
    # =====================================

    path(
        'seller/pages/earnings.html',
        TemplateView.as_view(
            template_name='seller/pages/earnings.html'
        ),
        name='seller_earnings'
    ),

    # =====================================
    # SELLER ANALYTICS
    # =====================================

    path(
        'seller/pages/analytics.html',
        TemplateView.as_view(
            template_name='seller/pages/analytics.html'
        ),
        name='seller_analytics'
    ),

    # =====================================
    # SELLER MY STORE
    # =====================================

    path(
    'seller/pages/mystore.html',
    TemplateView.as_view(
        template_name='seller/pages/mystore.html'
    ),
    name='seller_my_store'
),

    #======================================
    #SELLER SETTING PAGE
    #======================================
    path(
    'seller/pages/settings.html',
    TemplateView.as_view(template_name='seller/pages/settings.html'),
    name='seller_settings'
),

    path(
    'seller/pages/notifications.html',
    TemplateView.as_view(
        template_name='seller/pages/notifications.html'
    ),
    name='seller_notifications'
),
    # =====================================
    # STORE API ROUTES
    # =====================================

    path('store/', include('store.urls')),

    
        # =====================================
    # ADMIN PAGES
    # =====================================

    path(
        'admin/pages/admin_dashboard.html',
        views.admin_dashboard,
        name='admin_dashboard'
    ),

    path(
        'admin/pages/manage_products.html',
        views.admin_manage_products,
        name='admin_manage_products'
    ),

    path(
        'admin/pages/manage_sellers.html',
        TemplateView.as_view(
            template_name='admin/pages/manage_sellers.html'
        ),
        name='manage_sellers'
    ),
    path(
    'admin/pages/manage_customer.html',
    TemplateView.as_view(template_name='admin/pages/manage_customer.html'),
    name='manage_customer'
),
    path(
    'admin/pages/manage_businesses.html',
    TemplateView.as_view(
        template_name='admin/pages/manage_businesses.html'
    ),
    name='manage_businesses'
),
    path(
    'admin/pages/manage_categories.html',
    TemplateView.as_view(
        template_name='admin/pages/manage_categories.html'
    ),
    name='manage_categories'
),
path(
    'admin/pages/manage_reviews.html',
    TemplateView.as_view(
        template_name='admin/pages/manage_reviews.html'
    ),
    name='manage_reviews'
),
path(
    'admin/pages/manage_complaints.html',
    TemplateView.as_view(
        template_name='admin/pages/manage_complaints.html'
    ),
    name='manage_complaints'
),
path(
    'admin/pages/adminanalytics.html',
    TemplateView.as_view(
        template_name='admin/pages/adminanalytics.html'
    ),
    name='admin_analytics'
),
path(
    'admin/pages/admin_settings.html',
    TemplateView.as_view(
        template_name='admin/pages/admin_settings.html'
    ),
    name='admin_settings'
),
        # =====================================
    # ADMIN ORDERS
    # =====================================

    path(
        'admin/pages/manage_orders.html',
        TemplateView.as_view(
            template_name='admin/pages/manage_orders.html'
        ),
        name='manage_orders'
    ),
    path('admin/', admin.site.urls),
    #cutomer side url

    path(
    'customer/pages/categories.html',
    TemplateView.as_view(
        template_name='customer/pages/categories.html'
    ),
    name='customer_categories'
),
path(
    'customer/pages/product_details.html',
    TemplateView.as_view(
        template_name='customer/pages/product_details.html'
    ),
    name='customer_product_details'
),
path(
    'customer/pages/product.html',
    TemplateView.as_view(
        template_name='customer/pages/product.html'
    ),
    name='customer_products'
),
path(
    'customer/pages/wishlist.html',
    TemplateView.as_view(
        template_name='customer/pages/wishlist.html'
    ),
    name='customer_wishlist'
),
path(
    'customer/pages/cart.html',
    TemplateView.as_view(template_name='customer/pages/cart.html'),
    name='customer_cart'
),
path(
    'customer/pages/checkout.html',
    TemplateView.as_view(template_name='customer/pages/checkout.html'),
    name='customer_checkout'
),
path(
    'customer/pages/order_confirmation.html',
    TemplateView.as_view(template_name='customer/pages/order_confirmation.html'),
    name='customer_order_confirmation'
),
path(
    'customer/pages/my_orders.html',
    TemplateView.as_view(template_name='customer/pages/my_orders.html'),
    name='customer_my_orders'
),
path(
    'customer/pages/order_tracking.html',
    TemplateView.as_view(template_name='customer/pages/order_tracking.html'),
    name='customer_order_tracking'
),
path(
    'customer/pages/customer_account.html',
    TemplateView.as_view(template_name='customer/pages/customer_account.html'),
    name='customer_account'
),
]

# =====================================
# STATIC FILES — DEVELOPMENT
# =====================================

urlpatterns += static(
    '/css/',
    document_root=settings.BASE_DIR / 'css'
)

urlpatterns += static(
    '/js/',
    document_root=settings.BASE_DIR / 'js'
)

urlpatterns += static(
    '/assets/',
    document_root=settings.BASE_DIR / 'assets'
)


# =====================================
# MEDIA FILES — DEVELOPMENT
# =====================================

if settings.DEBUG:

    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
