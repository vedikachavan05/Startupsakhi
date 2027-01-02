
from django.urls import path
from . import views
#from store import views as store_views

urlpatterns = [
    path('admin/products/', views.admin_products, name='admin_products'),
    path(
        'admin/products/<int:product_id>/status/',
        views.update_product_status,
        name='update_product_status'
    ),
    path(
        'admin/products/<int:product_id>/delete/',
        views.delete_product,
        name='delete_product'
    ),
    path(
    'seller/products/add/',
    views.seller_add_product,
    name='seller_add_product'
),
path(
    'seller/products/csrf/',
    views.seller_product_csrf,
    name='seller_product_csrf'
),
path(
    'seller/profile/save/',
    views.save_seller_profile,
    name='save_seller_profile'
),
path(
    'seller/business-profile/save/',
    views.save_business_profile,
    name='save_business_profile'
),
path(
    'seller/business-profile/get/',
    views.get_business_profile,
    name='get_business_profile'
),
path(
    'seller/compliance/save/',
    views.save_seller_compliance,
    name='save_seller_compliance'
),

path(
    'seller/compliance/get/',
    views.get_seller_compliance,
    name='get_seller_compliance'
),
path(
    'seller/products/get/',
    views.get_seller_products,
    name='get_seller_products'
),
path(
    'seller/products/<int:product_id>/edit/',
    views.edit_seller_product,
    name='edit_seller_product'
),
path(
    'seller/products/get/',
    views.get_seller_products,
    name='get_seller_products'
),

path(
    'seller/products/<int:product_id>/edit/',
    views.edit_seller_product,
    name='edit_seller_product'
),

path(
    'seller/products/<int:product_id>/delete/',
    views.delete_seller_product,
    name='delete_seller_product'
),

path(
    'seller/products/<int:product_id>/stock/',
    views.update_seller_product_stock,
    name='update_seller_product_stock'
),

path(
    'seller/products/<int:product_id>/making-status/',
    views.update_seller_product_making_status,
    name='update_seller_product_making_status'
),

path(
    'seller/products/<int:product_id>/toggle-status/',
    views.toggle_seller_product_status,
    name='toggle_seller_product_status'
),

path(
    'seller/orders/get/',
    views.get_seller_orders,
    name='get_seller_orders'
),

path(
    'seller/orders/<int:item_id>/update/',
    views.update_seller_order_status,
    name='update_seller_order_status'
),
path(
    'seller/orders/<int:item_id>/get/',
    views.get_seller_order_detail,
    name='get_seller_order_detail'
),

path(
    'seller/earnings/get/',
    views.get_seller_earnings,
    name='get_seller_earnings'
),
path(
    'seller/analytics/get/',
    views.get_seller_analytics,
    name='get_seller_analytics'
),
path(
    'seller/settings/get/',
    views.get_seller_settings,
    name='get_seller_settings'
),

path(
    'seller/settings/save/',
    views.save_seller_settings,
    name='save_seller_settings'
),
path(
    'seller/notifications/get/',
    views.get_seller_notifications,
    name='get_seller_notifications'
),

path(
    'seller/notifications/<int:notification_id>/read/',
    views.mark_seller_notification_read,
    name='mark_seller_notification_read'
),

path(
    'seller/notifications/mark-all-read/',
    views.mark_all_seller_notifications_read,
    name='mark_all_seller_notifications_read'
),

path(
    'seller/notifications/clear/',
    views.clear_seller_notifications,
    name='clear_seller_notifications'
),

# Customer APIs
path(
    'customer/categories/',
    views.get_customer_categories,
    name='get_customer_categories'
),

path(
    'customer/products/',
    views.get_customer_products,
    name='get_customer_products'
),

path(
    'customer/products/<int:product_id>/',
    views.get_customer_product_detail,
    name='get_customer_product_detail'
),
# CUSTOMER WISHLIST
path(
    'customer/wishlist/get/',
    views.get_customer_wishlist,
    name='get_customer_wishlist'
),
path(
    'customer/wishlist/add/<int:product_id>/',
    views.add_customer_wishlist,
    name='add_customer_wishlist'
),
path(
    'customer/wishlist/remove/<int:product_id>/',
    views.remove_customer_wishlist,
    name='remove_customer_wishlist'
),
path(
    'customer/wishlist/clear/',
    views.clear_customer_wishlist,
    name='clear_customer_wishlist'
),
# CUSTOMER CART

path(
    'customer/cart/get/',
    views.get_customer_cart,
    name='get_customer_cart'
),
path(
    'customer/cart/add/<int:product_id>/',
    views.add_customer_cart,
    name='add_customer_cart'
),
path(
    'customer/cart/update/<int:product_id>/',
    views.update_customer_cart,
    name='update_customer_cart'
),
path(
    'customer/cart/remove/<int:product_id>/',
    views.remove_customer_cart,
    name='remove_customer_cart'
),
path(
    'customer/cart/clear/',
    views.clear_customer_cart,
    name='clear_customer_cart'
),
path(
    'customer/orders/place/',
    views.place_customer_order,
    name='place_customer_order'
),
path(
    'customer/orders/get/',
    views.get_customer_orders,
    name='get_customer_orders'
),
path(
    'customer/account/get/',
    views.get_customer_account,
    name='get_customer_account'
),

path(
    'customer/account/save/',
    views.save_customer_account,
    name='save_customer_account'
),
path(
    'admin/dashboard/stats/',
    views.get_admin_dashboard_stats,
    name='get_admin_dashboard_stats'
),
path(
    'admin/sellers/<int:seller_id>/status/',
    views.update_seller_application_status,
    name='update_seller_application_status'
),
# =====================================
# ADMIN — MANAGE SELLERS
# =====================================

path(
    'admin/sellers/',
    views.get_admin_sellers,
    name='get_admin_sellers'
),

path(
    'admin/sellers/<int:seller_id>/status/',
    views.update_seller_application_status,
    name='update_seller_application_status'
),
path('admin/customers/', views.get_admin_customers, name='get_admin_customers'),
path('admin/customers/<int:customer_id>/status/', views.update_admin_customer_status, name='update_admin_customer_status'),
# =====================================
# ADMIN — MANAGE ORDERS
# =====================================

path(
    'admin/orders/',
    views.get_admin_orders,
    name='get_admin_orders'
),

path(
    'admin/orders/<int:order_id>/status/',
    views.update_admin_order_status,
    name='update_admin_order_status'
),
path(
    'admin/businesses/',
    views.get_admin_businesses,
    name='get_admin_businesses'
),
path(
    'admin/businesses/<int:business_id>/status/',
    views.update_admin_business_status,
    name='update_admin_business_status'
),

path(
    'admin/categories/',
    views.get_admin_categories,
    name='get_admin_categories'
),

path(
    'admin/categories/<int:category_id>/status/',
    views.update_admin_category_status,
    name='update_admin_category_status'
),
path(
    'admin/reviews/',
    views.get_admin_reviews,
    name='get_admin_reviews'
),
path(
    'admin/reviews/<int:review_id>/status/',
    views.update_admin_review_status,
    name='update_admin_review_status'
),
path(
    'admin/complaints/',
    views.get_admin_complaints,
    name='get_admin_complaints'
),
path(
    'admin/complaints/<int:complaint_id>/status/',
    views.update_admin_complaint,
    name='update_admin_complaint'
),
path(
    'admin/analytics/',
    views.get_admin_analytics,
    name='get_admin_analytics'
),
path('admin/settings/', views.get_admin_settings, name='get_admin_settings'),

path('admin/settings/save/', views.save_admin_settings, name='save_admin_settings'),

path('admin/settings/password/', views.change_admin_password, name='change_admin_password'),
]

